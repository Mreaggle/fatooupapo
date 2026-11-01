// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { reportSchema } from '../../src/lib/report-schema.ts'
import { applyPresidentialReview } from './presidential-review.ts'

const load = (id: string) => reportSchema.parse(JSON.parse(readFileSync(`snapshots/${id}.md`, 'utf8').match(/fato-ou-papo:json\n([\s\S]*?)\n-->/)![1]))

describe('integridade editorial das importações', () => {
  it('atribui as checagens aos veículos citados, sem prefixo ou menção ao agregador nos relatórios', () => {
    for (const id of ['RugVB17uRVM', '6BBZWwq2juE']) {
      const report = load(id)
      expect(JSON.stringify(report)).not.toMatch(/quem\s*mentiu|quemmentiu/i)
      expect(report.claims.some((claim) => claim.evidence.some((source) => source.publisher === 'Lupa'))).toBe(true)
    }
  })
  it.each([['RugVB17uRVM', 74, 3172], ['6BBZWwq2juE', 175, 3285]] as const)('preserva %s integral e declara o recorte sem inventar checagem exaustiva', (id, count, cueCount) => {
    const report = load(id)
    expect(report.claims).toHaveLength(count)
    expect(report.coverage).toMatchObject({ kind: 'selected-claims', cueCount })
    expect(readFileSync(`transcripts/${id}.md`, 'utf8')).toContain(`bloco ${cueCount}`)
    expect(new Set(report.claims.map((claim) => claim.id)).size).toBe(count)
    const imported = JSON.parse(readFileSync(`imports/quemmentiu/${id}.json`, 'utf8'))
    for (const group of imported.duplicateGroups as string[][]) expect(report.claims.filter((claim) => group.includes(claim.id.replace('import-', '')))).toHaveLength(1)
  })
  it('exige decisão documental própria para reclassificar itens antes apoiados apenas em IA', () => {
    const report = load('6BBZWwq2juE')
    const automated = report.claims.filter((claim) => claim.importedChecks?.length && claim.importedChecks.every((check) => check.automated))
    expect(automated.length).toBeGreaterThan(20)
    const review = JSON.parse(readFileSync('reviews/presidential-2026-11-01/6BBZWwq2juE.json', 'utf8'))
    for (const claim of automated.filter((item) => item.verdict !== 'Inconclusivo')) {
      expect(review.claims.some((item: { id: string }) => item.id === claim.id)).toBe(true)
      expect(claim.evidence.length).toBeGreaterThan(0)
      expect(claim.speakerOrigin).toBeUndefined()
    }
  })
  it('preserva inconclusivos os trechos com números corrompidos na legenda', () => {
    const report = load('RugVB17uRVM')
    expect(report.claims.find((claim) => claim.id === 'import-e312cecc3a10900b1f41')?.verdict).toBe('Inconclusivo')
    const globo = load('6BBZWwq2juE')
    expect(globo.claims.find((claim) => claim.id === 'import-50bd2e50edbd8713e363')?.verdict).toBe('Inconclusivo')
  })

  it.each(['RugVB17uRVM', '6BBZWwq2juE'])('não deixa pendência genérica em %s e preserva o histórico', (id) => {
    const report = load(id)
    const review = JSON.parse(readFileSync(`reviews/presidential-2026-11-01/${id}.json`, 'utf8'))
    expect(JSON.stringify(report)).not.toContain('Não há neste registro')
    for (const decision of review.claims) {
      const claim = report.claims.find((item) => item.id === decision.id)!
      expect(claim.explanation).toBe(decision.explanation)
      expect(claim.importedChecks?.length).toBeGreaterThan(0)
      expect(claim.limitations).toContain('Pesquisa na web')
    }
  })

  it('impede reutilizar a revisão com transcrição ou citação alterada', () => {
    const id = '6BBZWwq2juE'
    const report = load(id)
    const review = JSON.parse(readFileSync(`reviews/presidential-2026-11-01/${id}.json`, 'utf8'))
    const srt = readFileSync(`requests/${id}.srt`, 'utf8')
    const sources = {
      ...JSON.parse(readFileSync('reviews/sources-2026-11-01.json', 'utf8')),
      ...JSON.parse(readFileSync('reviews/sources-presidential-2026-11-01.json', 'utf8')),
    }
    expect(() => applyPresidentialReview(id, `${srt}\n`, report.claims, review, sources)).toThrow('incompatível')
    const changed = report.claims.map((claim) => claim.id === review.claims[0].id ? { ...claim, quote: `${claim.quote} alterada` } : claim)
    expect(() => applyPresidentialReview(id, srt, changed, review, sources)).toThrow('Citação alterada')
    expect(() => applyPresidentialReview(id, srt, report.claims, { ...review, claims: [...review.claims, review.claims[0]] }, sources)).toThrow('Decisão duplicada')
  })

  it('confronta ferrovias, saneamento e o denominador do Pé-de-Meia com documentação própria', () => {
    const report = load('6BBZWwq2juE')
    const railway = report.claims.find((claim) => claim.title === 'Transnordestina, FIOL e FICO estão em obras')!
    expect(railway.verdict).toBe('Verdadeiro')
    expect(railway.evidence.some((item) => item.publisher === 'Infra S.A.')).toBe(true)
    expect(report.claims.find((claim) => claim.title?.includes('adiada para 2050'))?.verdict).toBe('Falso')
    expect(report.claims.find((claim) => claim.title?.includes('abandono em 66%'))?.explanation).toContain('denominadores diferentes')
  })
})
