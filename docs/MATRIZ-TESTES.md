# Matriz de testes por camada (baseline A65)

Cada camada da matriz canônica com evidência neste repo ou N/A justificado por superfície inexistente (nunca por improbabilidade). PWA estático 100% local, sem backend, sem login, sem pagamento. GAP nomeado não é conformidade — tem dono e prazo.

| Camada | Evidência / N/A |
| --- | --- |
| Unidade | Vitest: `tests/verificacao.test.js`, `tests/validators.test.js`, `tests/store-relatorio.test.js` (regras duras, sinais, roteiros, fronteiras, adversarial) |
| Componente | Interface sem framework: telas exercidas no console-check headless (início, verificação, veredito, evidências, fontes) |
| Integração | `avaliar` + `textoEvidencias` + store testados juntos; import/export JSON round-trip |
| Contrato/API | N/A — não há API; contrato interno é o esquema JSON de exportação, validado em `importarJSON`/`sanitizarCaso` |
| Sistema | Build Vite + site publicado no Pages conferido ao vivo (HTTP 200, bundle, CSP) |
| E2E/UI | `scripts/console-check.mjs` no Chromium headless: roteiro clássico até o veredito de golpe, salvar caso, gerar evidências, ler fontes; console silencioso (A39) |
| Acessibilidade | GAP nomeado — evidência manual (rótulos, foco visível, `prefers-reduced-motion`) sem teste automatizado localizável; dono Pôti, prazo 2026-12-23 |
| Visual/regressão | GAP nomeado — identidade conferida no build local, sem screenshot diff automatizado; dono Pôti, prazo 2026-12-23 |
| Performance | GAP nomeado — bundle pequeno sem orçamento automatizado; dono Pôti, prazo 2026-12-23 |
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
| Pentest | GAP nomeado — sem pentest dedicado registrado; dono Pôti, prazo 2026-12-23 |
| Mutação | GAP nomeado — sem mutation testing automatizado; dono Pôti, prazo 2026-12-23 |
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
| Firmware/HIL | N/A — não há firmware nem hardware |
