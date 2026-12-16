# Arquitetura — Processo Sem Pix

PWA estático sem framework: `index.html` + `src/main.js` (interface e rotas por hash) sobre módulos puros e testáveis em `src/lib/`. Nenhuma chamada de rede do app além do próprio shell; o service worker cacheia só arquivos públicos versionados.

## Módulos (`src/lib/`)

- `regras.js` — o roteiro do golpe e as fontes com data (OAB-SP, OAB-PR, DPU 11/12/2026), rótulos de canais/pedidos/sinais, roteiros de ação e a regra de ouro. Fato de fonte nunca se mistura com orientação.
- `verificacao.js` — motor do veredito: regras duras que nenhum sinal tranquilizador apaga, soma de sinais, conferências que reduzem pontos, roteiro conforme já pagou/já passou senha. Funções puras.
- `validators.js` — parsers estritos dos campos de evidência (telefone BR, valor em reais, OAB, tipo de chave Pix, data/hora) e sanitização de texto.
- `store.js` — casos salvos só no aparelho (localStorage, chave versionada), sanitização única para digitação e importação, export/import JSON validado.
- `relatorio.js` — registro de evidências em texto puro para banco/boletim, com veredito, razões, regra de ouro e fontes.

## Decisões

- **Sem “seguro”:** o piso do veredito é “sem sinais neste roteiro” — falsa tranquilidade é a ameaça central (THREAT-MODEL 2.1).
- **Determinístico, sem IA:** cada veredito é explicável linha a linha a partir das respostas; nada de modelo opaco decidindo sobre o dinheiro de alguém.
- **Local por desenho:** dado de vítima de golpe não sai do aparelho; sem conta, sem telemetria, sem cookie.
- **Identidade própria:** verde-tinta de cartório, papel pautado e carimbo vermelho “não pague” — distinta de qualquer outro projeto do programa.

## CI/CD

CI a cada push/PR (lint, testes, build, fuzz, audit, Gitleaks, Trivy, Semgrep, CodeQL, SBOM, actions.lock, zizmor, Socket, console silencioso), TruffleHog, Scorecard, ZAP semanal contra o site, uptime horário e trava do canário A49. Deploy do Pages via workflow a partir da `main` protegida.
