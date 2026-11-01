# Reapuração dos debates presidenciais

Foram revistas individualmente as 133 afirmações da Globo que exibiam a pendência genérica de ausência de checagem específica, além de dez outros pontos desse debate e 42 da Band. São 185 decisões novas por pesquisa na web e confronto documental, dentro do recorte existente de 249 afirmações. As 64 restantes conservam a conclusão editorial identificada do veículo; não são apresentadas como nova apuração própria.

Os JSONs vinculam cada decisão ao ID estável importado, ao hash da citação literal e ao hash do SRT integral. O gerador recusa transcrição divergente, citação alterada, decisão duplicada, fonte desconhecida ou pendência genérica sem decisão. O histórico importado em `imports/` e `importedChecks` foi mantido; rótulos automatizados não determinam as novas classificações. O catálogo consultado é `../sources-presidential-2026-11-01.json`, complementado por `../sources-2026-11-01.json`.

Para reproduzir: `node scripts/import-quemmentiu.mjs --reviewed`, em Node 22.18+ com suporte a TypeScript ou Node 24. O comando aplica decisões já documentadas, não faz pesquisa nova. O resultado continua declarando cobertura de afirmações selecionadas, sem ampliar artificialmente a cobertura para todo o debate.

A pesquisa priorizou documentos de infraestrutura (Infra S.A., ANTT, TCU e governos executores), normas e tramitação legislativa, comunicados do Banco Central, estatísticas educacionais, diretrizes assistenciais e balanços de execução. Reportagens específicas complementam casos sem autos públicos acessíveis. São exemplos: obras da Transnordestina/FIOL/FICO, financiamento do túnel Santos–Guarujá, prazo legal de saneamento, abandono escolar e Pé-de-Meia, resultado fiscal, regras de custódia e cronologia de programas.

Nas alegações sobre patrimônio, ilha, relatórios policiais, emendas e episódios pessoais, a pesquisa distinguiu documento localizado, versão jornalística, investigação e decisão final. Sem documento bastante, a conclusão explica a lacuna concreta; não converte acusação em comprovação ou falta de comprovação em falsidade. Promessas e opiniões identificadas no recorte antigo continuam explicitamente inconclusivas, sem receber selo factual de cumprimento futuro.

Locutores dos itens reapurados foram revistos pelo contexto textual; não há reconhecimento de voz. Erros de números ou nomes na legenda continuam na citação e são explicados. Títulos herdados que não representavam o trecho foram corrigidos, sem reescrever o SRT. A data de referência do evento permanece separada da data desta revisão. Publicações posteriores só são usadas para documentar fatos anteriores; não antecipam acontecimentos futuros no veredito histórico.

As fontes não são contadas como votos. Uma notícia sobre uma acusação prova a existência da notícia, não necessariamente o fato acusado. Sites gerais e anúncios não substituem comprovantes de entrega, e redução de uma taxa não equivale à mesma proporção de toda a população.
