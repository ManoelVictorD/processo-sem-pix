# Produto — Processo Sem Pix — o “advogado” pediu Pix para liberar seu processo? Confira antes de pagar

Verificação guiada em pt-BR contra o golpe do falso advogado e da falsa audiência: número conhecido × número que chamou, OAB, a regra de que Justiça e Defensoria não liberam valor com Pix, voz clonada — veredito, roteiro do que fazer e registro de evidências. PWA offline, tudo local, ferramenta educativa.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: práticas vigentes (passada de 27/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros. As oito práticas desta passada: feature toggles com ciclo de vida, árvore de oportunidade e solução com North Star, Kano, CD3, pré-mortem, mapeamento de suposições, mapa de impacto e teste de porta falsa.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| variante de quem já pagou, com contestação via MED no banco | liberação | mantenedor | remover se o roteiro do banco mudar e a variante for reescrita como caminho único | com pagamento feito e sem pagamento, o roteiro muda na ordem certa |
| exportação e importação JSON dos casos locais | ops | mantenedor | sem remoção, é a saída para banco e boletim revisada a cada formato | caso exportado e importado no mesmo aparelho, sem rede |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): verificações concluídas com veredito explicado e roteiro na ordem certa, incluindo a variante de quem já pagou, sem nenhum dado digitado sair do aparelho. Definição registrada sem telemetria coletada hoje; métrica como hipótese e instrumentação futura local, sem inventar dado.

Oportunidades a partir da dor real:
- o contato cita dados corretos do processo e parece o advogado de verdade
- voz igual e foto conhecida derrubam a desconfiança em segundos
- quem já pagou perde tempo sem saber da contestação via MED
- evidência espalhada em print e áudio não vira registro para o banco

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| verificação guiada em quatro passos com veredito e roteiro | adotada | organiza o sinal conhecido e manda confirmar no número antigo |
| consulta automática ao tribunal pelo número do processo | descartada | tiraria o dado do aparelho e prometeria o que não prova identidade |
| lista de números de golpistas para bloquear | descartada | número troca rápido e a lista envelhece sem fonte |

Hipótese e teste de suposição com limiar antes de construir: veredito com o porquê em linguagem simples faz a pessoa confirmar no número antigo antes de pagar. Teste: caso de exemplo com Pix de custas pedido por número novo; limiar hipotético de escolher confirmar no número antigo sem pagar. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética com 10 itens, 2 por classe nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| nada do que é digitado sai do aparelho | obrigatória | dado do caso fora do aparelho quebra a promessa |
| nível mais baixo nunca diz que é seguro | obrigatória | segurança afirmada sem prova é o erro central |
| roteiro na ordem, com variante de quem já pagou | desempenho | quanto mais cedo a contestação, maior a chance no banco |
| registro de evidências exportável em texto | desempenho | facilita banco e boletim sem recontar tudo |
| mensagem pronta para confirmar no número antigo | atrativa | dá a frase exata no momento da dúvida |
| explicação de por que voz igual não prova identidade | atrativa | desarma o sinal que mais convence |
| tema visual do veredito | indiferente | não decide o Pix; justificativa registrada |
| estatística decorativa dos casos salvos | indiferente | ajuda pouco; mantida só com custo baixo |
| garantir que o contato é o advogado verdadeiro | reversa | prova que o app não tem; recusada |
| enviar o caso para análise em servidor | reversa | anula o offline; recusado |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa própria deste repo, sem dado financeiro medido. Duração até resultado utilizável em semanas, também estimada. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão. Recalcular quando escopo ou prazo mudar.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas, estimativa) | CD3 |
|---|---:|---:|---:|
| roteiro de quem passou senha, passo a passo no banco | 13 | 2 | 6,5 |
| guia de conferência da OAB com telefone do cadastro | 8 | 1,5 | 5,33 |
| checklist de evidências com ordem para o boletim | 9 | 2 | 4,5 |
| variante de falsa audiência por videochamada, sinais novos | 10 | 3 | 3,33 |
| resumo de uma página para levar ao banco | 4,5 | 1,5 | 3 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas escritas antes da discussão, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono da mitigação:

- Causa: veredito baixo é lido como pode pagar. Resposta: mitigação: texto diz sem sinais neste roteiro e manda confirmar mesmo assim; dono: mantenedor.
- Causa: roteiro do golpe muda e o motor fica velho. Resposta: sinal precoce: fontes datadas da OAB e da Defensoria; decisão: sinal novo entra com fonte e data; dono: mantenedor.
- Causa: quem já pagou demora e perde a janela do MED. Resposta: mitigação: variante de quem já pagou manda contestar imediatamente; dono: mantenedor.
- Causa: caso salvo no aparelho é lido por outra pessoa. Resposta: mitigação: tudo local, exportação só por ação da pessoa; dono: mantenedor.
- Causa: conferência da OAB vira prova de identidade. Resposta: mitigação: app manda comparar também o telefone do cadastro; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro pelo teste mais barato registrado; opinião sem observação conta como ausência de evidência. Decisão de perseverar, pivotar ou encerrar registrada com o resultado do teste.

| Suposição | Tipo | Importância | Evidência | Teste mais barato do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| pessoa sob pressa completa os quatro passos | desejabilidade | alta | baixa | caso de exemplo cronometrado sem ajuda | perseverar curto; cortar passo onde abandonar |
| veredito explicado muda a decisão de pagar | desejabilidade | alta | baixa | observar a ação escolhida depois do veredito | perseverar; reforçar o roteiro se ainda quiser pagar |
| motor de regras cobre o roteiro conhecido sem inventar | viabilidade | alta | média | casos plantados por sinal na suíte e no fuzz | perseverar com invariante; sinal novo entra com caso |
| registro de evidências serve no banco e no boletim | viabilidade | média | baixa | exportar caso de exemplo e ler como atendente | perseverar em texto; ajustar campo que faltar |
| PWA offline abre sem rede no momento do contato | factibilidade | média | média | abrir o app com rede desligada depois da primeira visita | perseverar offline; corrigir o shell que falhar |
| fonte datada sustenta a confiança sem prometer demais | desejabilidade | média | baixa | perguntar o que o veredito garante, sem induzir | perseverar no limite honesto; reescrever se prometer na leitura |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: verificações concluídas com veredito explicado e roteiro na ordem certa, incluindo a variante de quem já pagou, sem nenhum dado digitado sair do aparelho.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| pessoa que recebeu o contato | confirma no número antigo antes de qualquer Pix | mensagem pronta de confirmação | a frase pronta vence a pressa |
| quem já pagou | contesta via MED no banco imediatamente | variante de quem já pagou | a ordem do roteiro é seguida |
| atendente do banco e delegacia | recebe registro de evidências organizado | exportação em texto do caso | o registro basta para abrir a contestação |
| mantenedor | atualiza o sinal quando OAB ou Defensoria alertar de novo | fontes datadas no README e no app | o alerta novo vira sinal com caso de teste |

### Teste de porta falsa

Candidata ainda sem demanda provada: entrada para conferir também o golpe do falso oficial de justiça. Ponto de entrada real no lugar onde a necessidade aparece, sugerindo disponibilidade sem cobrar por algo inexistente. Fonte: Testing Business Ideas, seção 2.5 Fake Door.

- Hipótese declarada antes da exposição: quem conferiu o falso advogado quer o mesmo roteiro para o contato seguinte.
- Limiar de decisão definido antes da exposição: limiar definido antes da exposição: construir só se os pedidos de aviso forem a maioria dos cliques na janela registrada, com expostos, cliques e pedidos anotados antes da decisão.
- Registro do resultado e retirada do artefato: registro: hipótese, limiar e contagens anotados nesta seção ao fim da janela; sem exposição feita até 27/12/2026, nenhum número é afirmado. Clique leva a aviso honesto de que ainda não existe, sem cobrar e sem coletar dado do caso. Retirada: a porta sai ao fim da janela, construído ou não o roteiro.
