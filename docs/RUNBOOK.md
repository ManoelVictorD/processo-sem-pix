# Runbook: processo-sem-pix

## Serviço
PWA 100% local e offline em pt-BR contra o golpe do falso advogado e a
falsa audiência da Defensoria, publicado em
https://manoelvictord.github.io/processo-sem-pix/ . Sem cadastro e sem
servidor: a verificação guiada (`src/lib/verificacao.js`, regras em
`src/lib/regras.js`) roda no aparelho e o registro de evidências
(`src/lib/relatorio.js`) é exportado pela própria pessoa para banco e
boletim de ocorrência. Nada digitado sai do aparelho.

## Subida
1. Na raiz de `processo-sem-pix`: `npm ci && npm test && npm run typecheck && npm run lint`
2. `npm run build` e `npm run preview` (127.0.0.1:4173) para conferir o
   fluxo completo antes de publicar.
3. `npm run console-check`, `npm run a11y-check` e `npm run perf-budget`
   sobre o `dist` gerado.
4. Publicação de `processo-sem-pix` pelo workflow `pages.yml`; release pelo `release.yml`.
   Mudança em regra de veredito exige teste novo cobrindo o roteiro do golpe.

## Verificação de saúde
- `uptime.yml` verde, site abrindo offline após primeira visita (PWA) e
  console silencioso.
- Fluxo de fumaça: descrever pedido de Pix para liberar processo e
  confirmar veredito de golpe com a regra de ouro visível: Justiça e
  Defensoria não liberam dinheiro com Pix antecipado.
- `npm run check-frescor` verde: conteúdo de orientação dentro da validade.
- Limiar do SLO (`docs/SLO.md`) para PWA contra o falso advogado: orçamento de erro mensal de 1% das
  verificações de uptime de `processo-sem-pix`.

## Sintomas e diagnóstico
- Veredito errado para roteiro conhecido: reproduzir com `npm test`,
  inspecionar `src/lib/regras.js` e `src/lib/validators.js`; nunca ajustar
  regra sem caso de teste que prove o antes e o depois.
- Site abre mas não funciona offline: conferir service worker e cache no
  build (`npm run build` + preview), não no código-fonte solto.
- Exportação de evidências vazia ou quebrada: testar `src/lib/relatorio.js`
  via suíte e conferir `src/lib/store.js`; o registro não pode depender de
  rede.
- Conteúdo vencido apontado pelo `frescor-dados.yml`: revisar a orientação
  contra fonte oficial vigente antes de só trocar a data.

## Mitigação
- Orientação incorreta no ar é risco direto para vítima de golpe: corrigir
  ou retirar a página do ar na mesma passada, republicando a última versão
  boa pelo `pages.yml` enquanto a correção é preparada.
- Nunca pedir à pessoa que envie documento do processo, senha ou dado
  bancário para diagnosticar: reproduzir só com roteiro fictício.

## Rollback
Seguir `docs/ROLLBACK.md` de `processo-sem-pix`: redeploy do commit da última tag boa no Pages,
verificar site, console e suíte no commit restaurado, registrar causa no
`CHANGELOG.md`. Dado local do aparelho não é tocado.

## Escalação e contato
Responsável por `processo-sem-pix`: Manoel Victor Duarte. Segurança: relato privado conforme
`SECURITY.md` (GitHub Security Advisories ou
victorduarterabelo@gmail.com), nunca issue pública com detalhe explorável.
Uso: issue com template, sem dado pessoal nem relato de caso real
identificável.

## Pós-incidente
Causa, impacto, correção e trava nova na mesma passada; se a falha foi de
orientação, registrar qual roteiro de golpe escapou e o teste que o cobre.
