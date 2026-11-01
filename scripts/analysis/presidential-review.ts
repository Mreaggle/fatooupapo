import { createHash } from 'node:crypto'
import { z } from 'zod'
import { reportSchema, type ValidatedReport } from '../../src/lib/report-schema.ts'

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
const digest = z.string().regex(/^[a-f0-9]{64}$/)
const reviewSchema = z.object({
  videoId: z.string().regex(/^[\w-]{11}$/),
  referenceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reviewedAt: z.string().datetime(),
  transcriptSha256: digest,
  baselineClaimCount: z.number().int().positive(),
  reviewMethod: z.literal('web-and-document-review'),
  claims: z.array(z.object({
    id: z.string().min(1),
    quoteSha256: digest,
    speaker: z.string().min(1),
    title: z.string().min(1).optional(),
    verdict: reportSchema.shape.claims.element.shape.verdict,
    explanation: z.string().min(50),
    sources: z.array(z.string().min(1)),
  })).min(1),
})

type Claim = ValidatedReport['claims'][number]
type Source = Omit<Claim['evidence'][number], 'position'>

/** Explicit decisions are bound to both the input transcript and the literal quote. */
export function applyPresidentialReview(
  videoId: string,
  transcript: string,
  claims: Claim[],
  input: unknown,
  sources: Record<string, Source>,
) {
  const review = reviewSchema.parse(input)
  if (review.videoId !== videoId || review.transcriptSha256 !== sha256(transcript)
    || review.baselineClaimCount !== claims.length || review.referenceDate > review.reviewedAt.slice(0, 10)) {
    throw new Error('Revisão presidencial incompatível com vídeo, transcrição, contagem ou data.')
  }
  const seen = new Set<string>()
  const decisions = new Map(review.claims.map((decision) => {
    if (seen.has(decision.id)) throw new Error(`Decisão duplicada: ${decision.id}`)
    seen.add(decision.id)
    const original = claims.find((claim) => claim.id === decision.id)
    if (!original || sha256(original.quote) !== decision.quoteSha256) {
      throw new Error(`Citação alterada ou afirmação desconhecida: ${decision.id}`)
    }
    if (!['Lula', 'Flávio Bolsonaro'].includes(decision.speaker)) throw new Error('Locutor fora dos participantes.')
    const evidence = decision.sources.map((key) => {
      if (!sources[key]) throw new Error(`Fonte desconhecida: ${key}`)
      return { ...sources[key], position: 'context' as const }
    })
    if (decision.verdict !== 'Inconclusivo' && !evidence.length) throw new Error('Conclusão documental sem fonte.')
    return [decision.id, { ...decision, evidence }] as const
  }))
  const updated = claims.map((original) => {
    const decision = decisions.get(original.id)
    if (!decision) {
      if (original.explanation.startsWith('Não há neste registro')) throw new Error(`Pendência sem apuração: ${original.id}`)
      return original
    }
    const claim = { ...original }
    delete claim.speakerOrigin
    return {
      ...claim,
      ...(decision.title ? { title: decision.title } : {}),
      speaker: decision.speaker,
      verdict: decision.verdict,
      explanation: decision.explanation,
      evidence: decision.evidence,
      limitations: `Pesquisa na web e revisão documental em ${review.reviewedAt.slice(0, 10)}, com referência ao debate de ${review.referenceDate}. Locutor atribuído pelo contexto textual, sem conferência acústica. A citação mantém a legenda fornecida. As classificações importadas permanecem como histórico e não determinam esta conclusão.`,
    }
  })
  return { claims: updated, reviewedAt: review.reviewedAt, referenceDate: review.referenceDate, reviewedCount: decisions.size }
}
