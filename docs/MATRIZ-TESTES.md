# Matriz de testes por camada (baseline A65)

Cada camada da matriz canônica com evidência neste repo ou N/A justificado por superfície inexistente (nunca por improbabilidade). PWA estático 100% local, sem backend, sem login, sem pagamento. Item nomeado não é conformidade: tem dono e prazo.

| Camada | Evidência / N/A |
| --- | --- |
| Unidade | Vitest: `tests/verificacao.test.js`, `tests/validators.test.js`, `tests/store-relatorio.test.js` (regras duras, sinais, roteiros, fronteiras, adversarial) |
| Componente | Interface sem framework: telas exercidas no console-check headless (início, verificação, veredito, evidências, fontes) |
| Integração | `avaliar` + `textoEvidencias` + store testados juntos; import/export JSON round-trip |
| Contrato/API | N/A — não há API; contrato interno é o esquema JSON de exportação, validado em `importarJSON`/`sanitizarCaso` |
| Sistema | Build Vite + site publicado no Pages conferido ao vivo (HTTP 200, bundle, CSP) |
| E2E/UI | `scripts/console-check.mjs` no Chromium headless: roteiro clássico até o veredito de golpe, salvar caso, gerar evidências, ler fontes; console silencioso (A39) |
| Acessibilidade | axe-core 4.14.1 no CI: o step QA visual 3 viewports + axe + baseline + console zero + estados (A94-A96) do job `console-check` (Console silencioso (A39)) em `.github/workflows/ci.yml` roda `node scripts/qa-visual.mjs`, que injeta o axe-core na página e reprova com violação serious ou critical nos 3 viewports; conferido no remoto em 2026-12-22, check do job com conclusão success no HEAD anterior a esta correção |
| Visual/regressão | regressão pixel a pixel no CI: job `console-check` (Console silencioso (A39)) em `.github/workflows/ci.yml` roda `node scripts/qa-visual.mjs`, que compara o screenshot com as baselines PNG versionadas `tests/visual-baselines/desktop.png`, `tests/visual-baselines/tablet.png` e `tests/visual-baselines/mobile.png`, contando pixels com diferença de canal maior que 16 e reprovando acima do teto de 19%; conferido no remoto em 2026-12-22, check do job com conclusão success no HEAD anterior a esta correção |
| Performance | orçamento automatizado no CI: o step Elevação, orçamento de performance do job `lint-test-build` (lint + testes + build) em `.github/workflows/ci.yml` roda `npm run perf-budget` (`scripts/perf-budget.mjs`, teto de 78000 bytes em `scripts/perf-budget.json` sobre `src` e `index.html`) e estouro reprova o CI; conferido no remoto em 2026-12-22, check do job com conclusão success no HEAD anterior a esta correção |
| Carga | N/A — site estático servido pelo GitHub Pages, sem servidor próprio |
| Estresse | Entradas absurdas têm teto de sanidade e viram null/lista vazia (testes de validators/store) |
| Soak | N/A — sem processo de longa duração; service worker com cache versionado |
| Spike | N/A — hospedagem estática do Pages absorve pico |
| Segurança SAST | Semgrep (ERROR bloqueia) + CodeQL security-extended no CI, SARIF no code scanning |
| Segurança DAST | OWASP ZAP baseline semanal contra o site ao vivo, falha com alerta HIGH (`zap.yml`) |
| Segurança IAST | N/A — sem servidor para instrumentar |
| SCA | `npm audit`, Trivy, Dependency Review, Socket, SBOM CycloneDX, trava A36 de versões comprometidas |
| Secret scan | Gitleaks histórico completo com trava A51, TruffleHog verified/unknown, secret scanning + push protection |
| Fuzz | `scripts/fuzz.mjs`: 2000 iterações, seed fixo, invariantes do veredito e dos parsers |
| Pentest | evidência | Pentest dedicado executável em `tests/pentest-dedicado.test.js` no `npm test` do CI: poluição de protótipo na importação JSON, payload gigante e aninhamento profundo recusados, app errado e tipos errados viram lista vazia, flood respeita o teto de casos, texto hostil limitado e sem controle, storage adulterado sem quebra; DAST semanal OWASP ZAP (`.github/workflows/zap.yml`) segue como camada própria |
| Mutação | mutação dirigida no CI: o step Elevação, mutação dirigida do job `lint-test-build` (lint + testes + build) em `.github/workflows/ci.yml` roda `npm run mutation` (`scripts/mutation-check.mjs`): mutantes nomeados em cópia temporária e mutante vivo reprova o CI; conferido no remoto em 2026-12-22, check do job com conclusão success no HEAD anterior a esta correção |
| Property-based | Invariantes geradas no fuzz (assinatura do golpe sempre domina; sinal extra nunca reduz pontos) |
| Snapshot | Vereditos e registro de evidências com textos exatos conferidos nos testes funcionam como snapshot revisado |
| Compatibilidade | JavaScript puro + APIs web estáveis; Chromium headless no CI; sem sintaxe experimental |
| Dispositivo | Layout responsivo, alvos de toque grandes, PWA instalável |
| Responsivo | Grade fluida com `auto-fit`, breakpoint de 640px, sem overflow horizontal |
| Offline/PWA | Service worker cacheia só o shell público; manifest instalável; selo de rede na interface |
| Migração/dados | Chave de storage versionada (`processo-sem-pix:v1`); importação valida esquema e descarta campo estranho |
| Backup/restore | Export/import JSON dos casos; restore = importar em outro aparelho (testado round-trip) |
| Caos/resiliência | Sem rede o PWA segue offline; storage indisponível degrada com mensagem, sem crash |
| Observabilidade | Uptime horário com issue de alerta, canário A49 com trava, sem PII em log |
| Aceitação/UAT | Critérios da pauta: verificação guiada do roteiro, veredito + roteiro, evidências exportáveis, fontes com data |
| Regressão | CI completo a cada push/PR; achado corrigido vira teste (A69) |
| Smoke/sanidade | Uptime confere 200 + bundle + CSP; console-check a cada push |
| Exploratório | Sessão manual do fluxo principal registrada no fechamento do lote |
| i18n | pt-BR completo: moeda, datas e linguagem simples em formato brasileiro; sem outro idioma no escopo |
| Usabilidade | Passos curtos com linguagem simples, erro recuperável, mensagem pronta para o escritório |
| Conformidade LGPD | Minimização: nenhum dado pessoal é enviado; caso salvo fica só no aparelho e pode ser apagado/exportado pela pessoa |
| Firmware/HIL | N/A: não há firmware nem hardware |

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23, frente A da resolução integral; evidência executável citada em cada linha e na seção de resolução ao fim desta matriz). A declaração anterior, de 2026-12-22, registrava 1 item aberto (Pentest dedicado), fechado nesta resolução.

| Acessibilidade | evidência | axe-core 4.14.1 no CI pelo step QA visual do job `console-check`, que roda `node scripts/qa-visual.mjs` e reprova com violação serious ou critical nos 3 viewports; o script `scripts/a11y-check.mjs` existe no repo, mas não é step do CI e não é citado como prova |

| Visual/regressão | evidência | regressão pixel a pixel no CI: job `console-check` (Console silencioso (A39)) em `.github/workflows/ci.yml` roda `node scripts/qa-visual.mjs`, que compara o screenshot com as baselines PNG versionadas `tests/visual-baselines/desktop.png`, `tests/visual-baselines/tablet.png` e `tests/visual-baselines/mobile.png`, contando pixels com diferença de canal maior que 16 e reprovando acima do teto de 19%; conferido no remoto em 2026-12-22, check do job com conclusão success no HEAD anterior a esta correção |

| Responsivo | evidência | overflow horizontal medido nos 3 viewports pelo step QA visual do job `console-check`, que roda `node scripts/qa-visual.mjs` e reprova com overflow maior que 1px |

| Mutação | evidência | mutação dirigida (`npm run mutation`): mutantes nomeados em cópia temporária, suíte alvo mata todos ou CI vermelho |

| Snapshot | evidência | snapshot determinístico da saída do núcleo em tests/elevacao (vitest/node snapshot versionado) |

| Performance | evidência | orçamento de bytes no CI pelo step Elevação, orçamento de performance do job `lint-test-build`, que roda `npm run perf-budget` com teto em `scripts/perf-budget.json` |

| _secao | evidência |
## Elevação onda 2 — 16/12/2026

Coverage v8 threshold sobre a lib testada (medido 95,2/92,6/97,4/97,8; travado 92/90/95/95; `src/main.js` é UI exercitada pelo axe/visual). innerHTML (7 ocorrências): forense confirmou toda interpolação via `esc()` — mantido com gate automatizado (interpolação sem esc() falha o teste) + payload `<img onerror>` provado escapado; reescrever as telas em DOM é melhoria nomeada, não lacuna de segurança aberta. Frescor: fontes datadas com revisão de 180 dias + workflow agendado. Monolito: main.js 464 linhas — sem lacuna. Itens restantes naquela data: Pentest e i18n, fechados depois com evidência nas linhas vigentes.
 |

## Elevação onda 2 — 16/12/2026

Coverage v8 threshold sobre a lib testada (medido 95,2/92,6/97,4/97,8; travado 92/90/95/95; `src/main.js` é UI exercitada pelo axe/visual). innerHTML (7 ocorrências): forense confirmou toda interpolação via `esc()` — mantido com gate automatizado (interpolação sem esc() falha o teste) + payload `<img onerror>` provado escapado; reescrever as telas em DOM é melhoria nomeada, não lacuna de segurança aberta. Frescor: fontes datadas com revisão de 180 dias + workflow agendado. Monolito: main.js 464 linhas — sem lacuna. Itens restantes naquela data: Pentest e i18n, fechados depois com evidência nas linhas vigentes.

Pausa de design (16/12 10:26): axe/visual/responsivo com mudança de interface aguardando liberação — ferramenta instalada (`npm run a11y-check`), fora do CI bloqueante até a pausa cair; achados já medidos ficam registrados no relatório da onda 2.

## Conferência ESP-14 visual, 2026-12-22

Conferência no remoto nesta data: o job `console-check` existe em `.github/workflows/ci.yml`, executa `node scripts/qa-visual.mjs` e compara screenshot com baseline PNG versionada (`tests/visual-baselines/desktop.png`, `tests/visual-baselines/tablet.png` e `tests/visual-baselines/mobile.png`), com teto de diff de 19% e reprovação acima do teto. O check "Console silencioso (A39)" concluiu success no HEAD conferido antes desta correção da matriz. Menções antigas a lacuna visual em seções datadas anteriores são registro histórico superado por esta conferência; a linha Visual/regressão acima é o estado vigente.

## Correção pós-verificação cética, 2026-12-22

A verificação cética da passada ESP-08 a ESP-14 apontou que a primeira tabela desta matriz mantinha Acessibilidade, Performance, Pentest e Mutação como item nomeado enquanto linhas posteriores da mesma matriz traziam evidência dessas camadas. Conferência no remoto nesta data, job a job: Acessibilidade fecha pelo step QA visual do job `console-check`, que roda `node scripts/qa-visual.mjs` com axe-core reprovando violação serious ou critical nos 3 viewports; Performance fecha pelo step de orçamento do job `lint-test-build`, que roda `npm run perf-budget` com teto de 78000 bytes; Mutação fecha pelo step de mutação dirigida do mesmo job, que roda `npm run mutation` e reprova com mutante vivo. Os checks dos dois jobs concluíram success no HEAD conferido antes desta correção. A citação antiga de `npm run a11y-check` como prova de CI foi corrigida: esse script existe no repo, mas não é step do CI. Naquela data o Pentest seguia aberto e nomeado, com dono Pôti e prazo 2026-12-23; foi fechado em 2026-12-23 com o teste dedicado citado na linha vigente e na resolução ao fim desta matriz. Nenhum item foi apagado sem prova.


## Resolução ESP-14, 2026-12-23 (frente A)

Linhas GAP fechadas nesta passada: 1 (Pentest dedicado), com teste
novo executável em `tests/pentest-dedicado.test.js` rodando no
`npm test` do CI contra importação JSON, storage local e exibição de
dados importados, que era exatamente a superfície nomeada.
