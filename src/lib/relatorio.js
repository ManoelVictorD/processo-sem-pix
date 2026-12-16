// relatorio.js — o registro de evidências em texto, pronto para
// colar no boletim de ocorrência, levar ao banco ou mandar para o
// advogado de verdade. Texto puro, sem marcação, com fonte e data.

import { CANAIS, FONTES, PEDIDOS, QUEM_DIZ, REGRA_DE_OURO, SINAIS } from './regras.js';
import { avaliar } from './verificacao.js';
import { formatarDataHora, formatarReais, tipoChavePix } from './validators.js';

const rotulo = (lista, id) => lista.find((item) => item.id === id)?.rotulo ?? id ?? '—';

export function textoEvidencias(caso) {
  const veredito = avaliar(caso.respostas);
  const e = caso.evidencias;
  const linhas = [
    'REGISTRO DE EVIDÊNCIAS — SUSPEITA DE GOLPE DO FALSO ADVOGADO/DEFENSOR',
    `Gerado pelo Processo Sem Pix em ${formatarDataHora(caso.criadoEm)} (registro local, feito pela própria pessoa).`,
    '',
    `VEREDITO DA CONFERÊNCIA GUIADA: ${veredito.titulo}`,
    veredito.resumo,
    '',
    'O CONTATO RECEBIDO',
    `- Canal: ${rotulo(CANAIS, caso.respostas.canal)}`,
    `- Quem disse ser: ${rotulo(QUEM_DIZ, caso.respostas.quemDiz)}`,
    `- Quando: ${e.quandoIso ? formatarDataHora(e.quandoIso) : 'não registrado'}`,
    `- Número que chamou: ${e.numeroQueChamou || 'não registrado'}`,
    `- Nome usado: ${e.nomeUsado || 'não registrado'}`,
    `- OAB informada: ${e.oabInformada || 'não registrada'}`,
    `- Valor pedido: ${e.valorPedidoCentavos != null ? formatarReais(e.valorPedidoCentavos) : 'não registrado'}`,
    `- Chave Pix pedida: ${e.chavePixPedida || 'não registrada'}${e.chavePixPedida ? ` (tipo provável: ${tipoChavePix(e.chavePixPedida)})` : ''}`,
    `- Já pagou: ${caso.respostas.jaPagou ? 'SIM' : 'não'}`,
    `- Já passou senha/código/biometria: ${caso.respostas.jaPassouSenha ? 'SIM' : 'não'}`,
    '',
    'O QUE PEDIRAM',
    ...(caso.respostas.pedidos.length
      ? caso.respostas.pedidos.map((id) => `- ${rotulo(PEDIDOS, id)}`)
      : ['- (nada registrado)']),
    '',
    'SINAIS OBSERVADOS',
    ...(caso.respostas.sinais.length
      ? caso.respostas.sinais.map((id) => `- ${rotulo(SINAIS, id)}`)
      : ['- (nenhum registrado)']),
    '',
    'POR QUE É SUSPEITO',
    ...veredito.regrasDuras.map((texto) => `- ${texto}`),
    ...veredito.razoes.map((razao) => `- ${razao.texto}`),
    ...(veredito.regrasDuras.length + veredito.razoes.length === 0
      ? ['- Nenhum sinal do roteiro conhecido foi registrado.'] : []),
    '',
    'RESUMO DA PESSOA',
    e.resumo || '(sem resumo)',
    '',
    'EVIDÊNCIAS GUARDADAS',
    `- Prints da conversa (com o número visível): ${e.printsGuardados ? 'sim' : 'ainda não'}`,
    `- Áudios/vídeos recebidos: ${e.audiosGuardados ? 'sim' : 'ainda não'}`,
    `- Comprovante de pagamento: ${e.comprovanteGuardado ? 'sim' : 'ainda não / não houve pagamento'}`,
    '',
    'REGRA DE OURO',
    REGRA_DE_OURO,
    '',
    'FONTES',
    ...FONTES.map((fonte) => `- ${fonte.rotulo} (${fonte.data}): ${fonte.fato}`),
    '',
    'Observação: ferramenta educativa de conferência. Este registro organiza o relato da pessoa; a confirmação oficial é com o advogado pelo número conhecido, com a Defensoria ou com o tribunal.',
  ];
  return linhas.join('\n');
}

export function nomeArquivoEvidencias(caso) {
  const data = new Date(caso.criadoEm);
  const p = (n) => String(n).padStart(2, '0');
  const carimbo = Number.isNaN(data.getTime())
    ? 'sem-data'
    : `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}-${p(data.getHours())}${p(data.getMinutes())}`;
  return `evidencias-processo-sem-pix-${carimbo}.txt`;
}
