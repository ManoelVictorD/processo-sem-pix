# Política de segurança — Processo Sem Pix

## Escopo

Este repositório e o site publicado em https://manoelvictord.github.io/processo-sem-pix/ — PWA estático 100% local, sem servidor, sem login e sem coleta de dados. Vulnerabilidade aqui inclui também **orientação errada que tranquilize uma vítima** (veredito ou roteiro incorreto): trate como falha de segurança e reporte do mesmo jeito.

## Como reportar

Use o **Private Vulnerability Reporting** deste repositório (aba Security → Report a vulnerability) ou escreva para victorduarterabelo@gmail.com. Não abra issue pública com detalhe explorável antes da correção. Inclua: o que encontrou, como reproduzir e o impacto que enxerga.

## Compromissos

- Primeira resposta em até 7 dias corridos.
- Correção priorizada sobre qualquer funcionalidade nova; achado corrigido vira teste de regressão.
- Crédito a quem reportou, se a pessoa quiser.
- Nenhuma retaliação nem exigência de sigilo além do tempo de correção.

## Versões suportadas

A versão publicada no GitHub Pages (branch `main`) é a única suportada.

## Análise de causa raiz de vulnerabilidade (SSDF RV.3), 2026-12-30

Registro vivo deste repositório. Toda vulnerabilidade confirmada entra
aqui com sintoma, causa raiz além do sintoma, correção, busca de
semelhante da mesma classe no restante do código e mudança de processo
quando a causa puder voltar. As causas são relidas em conjunto a cada
rotação de especialistas em busca de padrão, e padrão encontrado vira
trava mecânica ou item de checklist, nunca só recomendação.

Primeiro registro, confirmado em 2026-12-25 no commit
`9f35c85`: verificadores do repositório abriam URL sem restringir
o esquema, alerta dynamic-urllib. Causa raiz: o código de verificação
confiava na URL de entrada e não tinha lista de esquemas permitidos,
porque nasceu como ferramenta interna e a fronteira de confiança não foi
nomeada. Correção: abridor restrito a HTTP e HTTPS. Busca de semelhante
nesta passada: varredura de abridores de URL e chamadas de rede em
scripts e src, sem outro abridor irrestrito encontrado. Processo
atualizado: verificador novo que busca rede declara esquemas permitidos
antes da primeira requisição.
Segundo registro, confirmado nesta passada em 2026-12-30: o servidor
estático local de conferência respondia a qualquer método HTTP com o
arquivo pedido. Causa raiz: o tratador de requisição nunca conferia o
método, porque nasceu para conferência visual em loopback e a checagem
de Host e caminho ocupou o lugar da checagem de método. Correção:
somente GET e HEAD, o restante recebe 405 com Allow, provado por teste
com requisição real incluindo método inventado. Busca de semelhante:
outros tratadores HTTP do repositório foram varridos nesta passada e
este era o único servidor estático local. Processo atualizado: servidor
novo, mesmo de conferência, nasce com lista de métodos permitidos.
