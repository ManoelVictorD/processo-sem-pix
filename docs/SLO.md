# SLO e recuperação — Processo Sem Pix — o “advogado” pediu Pix para liberar seu processo? Confira antes de pagar

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta de queima multijanela, decisão de 2026-12-30

Prática N/A neste repositório por superfície inexistente, com decisão e
números em vez de alerta fingido. A verificação é PWA 100% local e offline, sem servidor do projeto: são 0 processos residentes e o veredito nasce no aparelho, mesmo sem rede. A página publicada é estática. Se um dia houver envio de evidência para servidor, o gatilho é orçamento de erro, alerta multijanela e revisão de privacidade antes de qualquer dado sair do aparelho. Quando o gatilho
acontecer, o desenho é o do Google SRE Workbook, capítulo 5: queima
acima do limiar na janela longa e na curta ao mesmo tempo, janela curta
perto de um doze avos da longa, chamado imediato só para queima rápida
e tarefa para queima lenta, com precisão, cobertura e tempos de
detecção e rearme medidos.

## Quando chamar uma pessoa (ESP-20, 2026-12-31)

Este conferidor chama uma pessoa em duas situações: a página no ar
dizendo que Pix para liberar processo pode ser legítimo, ou a página
fora do ar justamente quando uma onda do golpe estiver circulando e a
consulta for o escudo de quem recebeu a mensagem. Nos dois casos há
ação imediata, corrigir ou republicar. Veredito salvo que sumiu do
aparelho, fonte oficial que mudou de endereço e tela apertada no
celular entram na fila normal, porque o risco de alguém pagar por
engano não aumenta enquanto esperam.
