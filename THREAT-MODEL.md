# Modelo de ameaças — Processo Sem Pix

PWA estático 100% local (Vite + JavaScript puro + armazenamento local): não há servidor, login, pagamento nem telemetria. Baseline aplicada: seção 1 + seção 3 (site estático/PWA) de `seguranca-baseline-projetos.md` (v2.24). Este documento registra as ameaças reais desta superfície e as mitigações verificáveis no código e no CI.

## 1. Ativos

- **A confiança da pessoa em risco:** quem abre o app pode estar a minutos de pagar um Pix ao golpista. Um veredito errado para o lado tranquilizador custa o dinheiro da vítima.
- **Os dados do caso:** número que chamou, chave Pix pedida, resumo — ficam só no aparelho (localStorage), nunca são enviados.
- **A integridade do site publicado:** se o Pages servir código adulterado, o app anti-golpe vira vetor.
- **A cadeia de suprimentos:** dependências npm e Actions do CI.

## 2. Ameaças e mitigações

### 2.1 Falsa tranquilidade (a ameaça central)
Dizer “é seguro” para um golpe em andamento. Mitigação por desenho: regras duras (pediu Pix para liberar/custas, senha, biometria, código ou instalar app ⇒ “golpe quase certo”) que **nenhum** sinal tranquilizador apaga — nem confirmar no número antigo, nem OAB que confere, nem foto/voz/dados corretos. O nível mais baixo é “sem sinais neste roteiro”, com ressalva explícita de que não é garantia absoluta. Invariante coberta por testes e pelo fuzz de 2000 iterações (assinatura do golpe sempre domina qualquer contexto).

### 2.2 Orientação errada para quem já pagou
Atrasar a contestação custa a chance de bloqueio via MED. Mitigação: quem marca “já paguei” recebe como primeiro passo ligar ao banco e pedir a contestação pelo MED imediatamente, com o aviso de não pagar “valor adicional” para recuperar. Quem passou senha recebe roteiro de troca imediata pelos canais oficiais.

### 2.3 XSS por entrada do usuário
Resumo, nome usado e chave Pix são texto livre exibidos na tela e no registro. Mitigação: escape (`esc()`) em toda interpolação no HTML, CSP via meta (`script-src 'self'`), sanitização com teto de tamanho e remoção de caracteres de controle na entrada e na importação.

### 2.4 Importação maliciosa
Arquivo JSON importado é entrada não confiável. Mitigação: `importarJSON` valida o esquema (`app`/`versao`), cada caso passa pela mesma sanitização da digitação, ids fora do padrão são regenerados, limites de quantidade e de tamanho valem sempre; lixo vira lista vazia, nunca exceção nem execução.

### 2.5 Framing / clickjacking
GitHub Pages não permite header `X-Frame-Options`/`frame-ancestors` (a diretiva em meta CSP gera mensagem no console — baseline A39). Mitigação: frame-buster em JS (`public/frame-buster.js`) carregado antes do app.

### 2.6 Service worker envenenado ou cache de dado do usuário
Mitigação: o worker cacheia só o shell público versionado e assets com hash; caso salvo vive apenas no localStorage e nunca entra no Cache Storage; atualização com `skipWaiting` + `clients.claim` para o PWA não ficar preso em build velho.

### 2.7 Cadeia de suprimentos
Actions pinadas por SHA com `actions.lock` verificado no CI (inclui a trava do canário em `workflows:` e o checkout em `dependencies:`), Dependabot semanal com cooldown de 7 dias, `npm audit`, Trivy, Dependency Review, Socket, SBOM CycloneDX e trava de versões comprometidas conhecidas (A36). Permissões mínimas por job e `timeout-minutes` em todos os jobs.

### 2.8 Segredo vazado
Gitleaks no histórico completo com `[extend] useDefault = true` e trava que reprova o CI sem ele (A51), TruffleHog `--results=verified,unknown`, secret scanning + push protection no repo, pre-commit com Gitleaks. Nenhum placeholder com cara de credencial é versionado — nem no primeiro commit (exemplos são montados em pedaços nos testes).

### 2.9 Site no ar diferente do código
Deploy do Pages só via workflow a partir da `main` protegida (status checks obrigatórios, force-push e deleção bloqueados), uptime horário conferindo HTTP 200 + bundle + CSP e abrindo issue em falha, ZAP baseline semanal contra o site ao vivo.

### 2.10 Canário A49
- **Canary token (A49) plantado em 16/12/2026:** https://meejrcj8qiuf8sb2tc1060tmk.canarytokens.com/ — tripwire de detecção (web bug); se alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava` confere a presença aqui e no README sem acessar a URL.

## 3. Cobertura por catálogo (A57–A64)

- **A57 catálogo de ameaças:** superfície = PWA estático local sem backend, sem login, sem pagamento. Linhas aplicáveis tratadas nas seções 2.1–2.10; linhas de servidor/API/banco = N/A por superfície inexistente (não há servidor). Cobertura absoluta não é declarada; gap nomeado vira correção na mesma passada.
- **A58 ASVS:** nível L1 aplicável a site estático (sem autenticação nem dado sensível em trânsito). Sem L2/L3 por superfície inexistente (sem login, sem pagamento, sem dado de saúde).
- **A59 LLM/agente/MCP:** N/A — o app não tem IA, agente nem MCP; nenhum conteúdo externo é executado. O veredito é regra determinística auditável, não modelo.
- **A60 KEV ∩ inventário:** SBOM CycloneDX gerado no CI e Dependabot + Trivy + `npm audit` cobrem o inventário; cruzamento diário com o feed KEV é rotina da conta, não deste repo isolado.
- **A61 SLSA/proveniência:** sem release binária pública (site estático via Pages a partir do commit); SBOM publicado como artefato do CI. Proveniência de release = N/A registrado enquanto não houver release.
- **A62 superfícies cloud/K8s/IoT/mobile/desktop:** N/A — só web estática; PWA instalável não cria superfície nativa.
- **A63 humano:** o app orienta uma pessoa sob pressão de golpe — linguagem simples, roteiro ordenado, nenhum pedido de senha/dado bancário pelo app; contato de segurança no SECURITY.md e `security.txt`. Engenharia social contra o mantenedor é tratada no plano de incidentes.
- **A64 detecção/resposta exercitada:** plano em `docs/INCIDENT-RESPONSE.md`; uptime horário abre issue; canário A49 com trava; correção de veredito/orientação errada é o cenário exercitado número 1.

## 4. Verificação

Testes automatizados (regras duras, sinais, roteiros, validadores, store adversarial, relatório com fontes), fuzzing de 2000 iterações com seed fixo, console silencioso verificado headless sobre o build, CI completo a cada push. Matriz por camada em `docs/MATRIZ-TESTES.md`; ver também `docs/TESTE-ADVERSARIO.md` e `docs/architecture.md`.

- **Canary token (A49) plantado em 16/12/2026:** https://meejrcj8qiuf8sb2tc1060tmk.canarytokens.com/ — tripwire de detecção (web bug, memo conforme o repositório); se alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava` confere a presença aqui e no README sem acessar a URL.

## Canário A49

Canary token (web bug) A49 plantado em 16/12/2026 — tripwire de detecção: https://canarytokens.com/feedback/832sdboxw5tujo2j2w0x5tv5j/submit.aspx (URL nunca acessada pela manutenção; o workflow `canary-trava.yml` confere a presença nos dois arquivos e falha se ela sumir em silêncio).
