# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/processo-sem-pix/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: padrão repetido de IA, sem erro grosseiro na primeira tela
Correção: camada de personalidade onda 3 com motivo do domínio
Regressão: tests/design-personalidade.*

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `fc85d8c` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 06) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (autos do processo) na folha de contato 06; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 7 elementos interativos, foco de teclado em A:Verificar, overflow 0px, erros de console 0; tablet: HTTP 200, 7 elementos interativos, foco de teclado em A:Verificar, overflow 0px, erros de console 0; mobile: HTTP 200, 7 elementos interativos, foco de teclado em A:Verificar, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |


## Matriz de cobertura de estudo (A108) — fechamento 17/12/2026

| Contemplado | Inserido agora | Evidência |
|---|---|---|
| QA visual 3 viewports, axe, console zero, estados | `scripts/qa-visual.mjs` + baseline `tests/visual-baselines/` no CI | screenshots 1440/768/390 olhados; axe critical/serious = 0 |
| Identidade própria | verde-justiça/creme pautado, carimbo NÃO PAGUE | folha de contato do grupo 4 comparada entre irmãos |
| Arsenal 17/12 (345→374) | mocasus/unprompted: arquétipo nomeado (auto de conferência) + anti-slop medido no QA visual; style-dictionary: tokens próprios | decisão registrada; watchlist sem licença não usada |
| Testes antecipatórios (A109) | rollback do store + combinatorial de sanitização | suíte do repo, verde local e no CI |
| Código limpo (A107) | lint + type reais no CI, sem monolito >800, sem TODO órfão | job de CI do repo |

Cadeia referência→decisão→evidência: referência (arsenal 17/12 e
baseline A92–A110) → decisão (acima, por tipo de projeto) →
evidência (QA visual, axe, console zero, estados exercitados e CI
verde no HEAD resultante deste fechamento; HEAD base d05c238ff61c2740ba6282f6845b7abb3bf7925b).

## Auditoria especializada 2026-12-21 — Frente G (AUD-04/CLS)

Base auditada: HEAD `5912ad5` (relido ao vivo via API antes do commit).
Erro (AUD-04): CLS acima de 0,1 — placeholder "Carregando…" substituído pela tela inicial fazia o rodapé saltar; selo de rede trocava de largura.
CLS local antes (1440/768/390px): 0,085 / 0,932 / 0,258. Depois: 0,000 / 0,000 / 0,000.
Correção: tela inicial pré-renderizada no index.html com a mesma marcação de telaInicio(); selo nasce com o texto final online. Identidade preservada, nenhum conteúdo escondido.
Regressão: `tests/cls-aud04-2026-12-21.test.js`. Suíte: 63 testes verdes (vitest). Overflow horizontal 0 e console
limpo nos três tamanhos; screenshot pós-correção olhado como espectador
(evidência no workspace do programa, auditoria 2026-12-21-0530).

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade inalterada; só estado inicial/reserva de altura. |
| AUD-02 Layout visual | PASSA | Screenshot 1440/768/390 olhado; overflow 0, sem sobreposição/corte novo. |
| AUD-03 UX/responsivo | PASSA | Fluxo inicial idêntico nos três tamanhos, sem salto de layout. |
| AUD-04 Acessibilidade/performance | PASSA | CLS depois: 0,000 / 0,000 / 0,000 (limite 0,1), medido local com PerformanceObserver. |
| AUD-05 Front-end/console | PASSA | Console limpo nos três tamanhos na medição local. |
| AUD-06 Back-end/dados/segurança | PASSA | Sem mudança de contrato, dado ou superfície de segurança. |
| AUD-07 Full stack | PASSA | Fluxo principal exercitado na medição; suíte verde. |
| AUD-08 Arsenal aplicado | PASSA | Reserva de altura/pré-renderização do estado inicial (web.dev CLS) aplicada com medição antes/depois. |
| AUD-09 Cético | PASSA | Re-medição independente pós-correção nos três tamanhos refutando o CLS anterior: 0,000 / 0,000 / 0,000. |
