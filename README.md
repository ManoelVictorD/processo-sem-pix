# Processo Sem Pix — o “advogado” pediu Pix para liberar seu processo? Confira antes de pagar

Verificação guiada em linguagem simples contra o **golpe do falso advogado** e a **falsa audiência** da Defensoria: a pessoa descreve o contato que recebeu e o app devolve um veredito explicado, o roteiro do que fazer e um registro de evidências exportável para banco e boletim de ocorrência. **PWA 100% local e offline, em pt-BR, sem cadastro** — nada do que você digita sai do seu aparelho.

**Site:** https://manoelvictord.github.io/processo-sem-pix/

> **A regra de ouro:** a Justiça e a Defensoria Pública não liberam dinheiro de processo com Pix de custas, taxa ou qualquer pagamento antecipado. Se pediram Pix para “liberar” o valor, pare: é o roteiro do golpe.

## Como usar

1. **Verificar** — quatro passos curtos: como chegou (número novo × número conhecido, ligação, videochamada), o que pediram (Pix de custas, senha, biometria, código, instalar app…), os sinais percebidos (pressa, sigilo, voz igual, dados corretos do processo) e as conferências já feitas (ligar no número antigo, conferir a OAB, audiência só no canal oficial).
2. **Veredito** — de “golpe quase certo” a “sem sinais neste roteiro”, sempre com o porquê em linguagem simples e o roteiro do que fazer nesta ordem, incluindo a variante para quem já pagou (contestação via MED no banco, imediatamente) e para quem já passou senha. Vem com mensagem pronta para confirmar com o escritório **no número antigo**.
3. **Evidências** — registro estruturado (quando, número que chamou, nome usado, OAB informada, valor e chave Pix pedidos, resumo, checklist de prints/áudios/comprovante) exportável em texto para o boletim e o banco. Casos ficam salvos só no aparelho, com export/import JSON.

## Fontes (com data)

- **OAB-SP:** 4.388 denúncias do golpe do falso advogado até o começo de 2026.
- **OAB-PR:** 2.677 denúncias do mesmo golpe até junho de 2026.
- **Defensoria Pública da União (DPU), 11/12/2026:** alerta da falsa audiência — videochamada pedindo Pix, senha ou biometria; audiência de verdade só pelo canal oficial informado no processo.
- Conferência da OAB: Cadastro Nacional dos Advogados (cna.oab.org.br) — compare também o telefone do cadastro, porque o golpista cita o número verdadeiro do advogado.

## Limites honestos

Ferramenta **educativa** de conferência: organiza os sinais do roteiro conhecido e não substitui a confirmação com o seu advogado pelo número conhecido, com a Defensoria ou com o tribunal. O nível mais baixo nunca diz “é seguro” — diz “sem sinais neste roteiro” e manda confirmar mesmo assim. Foto, logo, dados corretos do processo e voz igual não provam identidade (foto e logo são públicos, dados vazam, voz é clonada); o app explica cada sinal em vez de só pontuar. Sem vínculo com OAB, Defensoria, tribunal ou escritório.

## Desenvolvimento

```bash
npm ci
npm test          # Vitest — motor do veredito, validadores, store, relatório
npm run fuzz      # 2000 iterações com seed fixo e invariantes do veredito
npm run lint
npm run build     # Vite → dist/
npm run console-check -- http://127.0.0.1:4173/   # console silencioso (A39)
```

Stack: Vite + JavaScript puro (sem framework), Vitest, PWA com service worker que cacheia só o shell público. Arquitetura em [`docs/architecture.md`](docs/architecture.md); matriz de testes por camada (baseline A65) em [`docs/MATRIZ-TESTES.md`](docs/MATRIZ-TESTES.md).

## Segurança

CSP via meta, frame-buster, escape de toda entrada do usuário, sanitização estrita de importação, Actions pinadas por SHA com `actions.lock`, Gitleaks/TruffleHog/CodeQL/Semgrep/Trivy/ZAP/Scorecard no CI, Dependabot com cooldown de 7 dias. Modelo de ameaças em [`THREAT-MODEL.md`](THREAT-MODEL.md); reporte em [`SECURITY.md`](SECURITY.md); resposta a incidentes em [`docs/INCIDENT-RESPONSE.md`](docs/INCIDENT-RESPONSE.md).

- **Canary token (A49) plantado em 16/12/2026:** https://meejrcj8qiuf8sb2tc1060tmk.canarytokens.com/ — tripwire de detecção (web bug, memo conforme o repositório); se alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava` confere a presença aqui e no THREAT-MODEL sem acessar a URL.

## Licença

MIT — ver [`LICENSE`](LICENSE).

## Canário A49

Canary token (web bug) A49 plantado em 16/12/2026 — tripwire de detecção: https://canarytokens.com/feedback/832sdboxw5tujo2j2w0x5tv5j/submit.aspx (URL nunca acessada pela manutenção; o workflow `canary-trava.yml` confere a presença nos dois arquivos e falha se ela sumir em silêncio).
