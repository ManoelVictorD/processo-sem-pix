// verificacao.js — o motor do veredito (funções puras, testáveis).
//
// Desenho honesto: há regras duras (assinatura do golpe) que nenhum
// sinal tranquilizador apaga — pediu Pix para liberar, senha,
// biometria ou código, é golpe quase certo, mesmo com foto, voz
// igual e dados do processo corretos. Fora das regras duras, os
// sinais somam pontos e as conferências feitas pela pessoa (ligar no
// número antigo, conferir a OAB) reduzem. O nível mais baixo NUNCA
// diz "é seguro": diz "sem sinais neste roteiro" e manda confirmar
// pelo canal conhecido mesmo assim.

import {
  PEDIDOS, SINAIS, ROTEIRO_GOLPE, ROTEIRO_JA_PAGOU, ROTEIRO_JA_PASSOU_SENHA,
} from './regras.js';

export const NIVEIS = ['golpe-quase-certo', 'alto-risco', 'suspeito', 'poucos-sinais', 'sem-sinais'];

const PEDIDO_POR_ID = new Map(PEDIDOS.map((p) => [p.id, p]));
const SINAL_POR_ID = new Map(SINAIS.map((s) => [s.id, s]));

function listaValida(valor, mapa) {
  if (!Array.isArray(valor)) return [];
  return [...new Set(valor.filter((id) => typeof id === 'string' && mapa.has(id)))];
}

export function respostasVazias() {
  return {
    canal: null,
    quemDiz: null,
    pedidos: [],
    sinais: [],
    ligouNumeroAntigo: 'nao',
    oab: 'nao-conferi',
    audienciaOficial: 'nao-se-aplica',
    jaPagou: false,
    jaPassouSenha: false,
  };
}

/** Normaliza qualquer entrada (inclusive lixo importado) para o formato. */
export function normalizarRespostas(bruta) {
  const base = respostasVazias();
  if (!bruta || typeof bruta !== 'object') return base;
  const canais = ['whatsapp-novo', 'whatsapp-conhecido', 'ligacao', 'videochamada', 'email', 'outro'];
  const quem = ['advogado', 'escritorio', 'defensor', 'juiz-servidor', 'outro'];
  return {
    canal: canais.includes(bruta.canal) ? bruta.canal : null,
    quemDiz: quem.includes(bruta.quemDiz) ? bruta.quemDiz : null,
    pedidos: listaValida(bruta.pedidos, PEDIDO_POR_ID),
    sinais: listaValida(bruta.sinais, SINAL_POR_ID),
    ligouNumeroAntigo: ['confirmou', 'negou', 'sem-resposta', 'nao'].includes(bruta.ligouNumeroAntigo)
      ? bruta.ligouNumeroAntigo : 'nao',
    oab: ['confere', 'nao-confere', 'nao-informou', 'nao-conferi'].includes(bruta.oab)
      ? bruta.oab : 'nao-conferi',
    audienciaOficial: ['sim', 'nao', 'nao-se-aplica'].includes(bruta.audienciaOficial)
      ? bruta.audienciaOficial : 'nao-se-aplica',
    jaPagou: bruta.jaPagou === true,
    jaPassouSenha: bruta.jaPassouSenha === true,
  };
}

const RAZAO_PEDIDO_GOLPE = {
  'pix-custas': 'Pediu Pix de “custas”: custas de verdade são pagas por guia oficial do tribunal, nunca por chave Pix enviada em mensagem. Justiça e Defensoria não liberam valor com Pix.',
  'pix-liberar': 'Pediu Pix para “liberar” o valor: nenhum valor de processo é liberado mediante pagamento antecipado por mensagem. É a assinatura do golpe do falso advogado.',
  senha: 'Pediu senha: advogado, defensor, juiz e servidor nunca pedem senha de banco ou Gov.br. Quem pede é golpista.',
  biometria: 'Pediu biometria/selfie de validação: é o roteiro da falsa audiência alertado pela DPU em 11/12/2026 — serve para abrir conta e movimentar dinheiro no seu nome.',
  'codigo-sms': 'Pediu código de SMS/aplicativo: esse código é a chave da sua conta. Nenhum profissional legítimo pede.',
  'instalar-app': 'Pediu para instalar aplicativo ou compartilhar a tela: assim o golpista vê e comanda o seu celular, inclusive o banco.',
};

/**
 * Avalia as respostas e devolve o veredito completo.
 * @returns {{nivel:string, titulo:string, resumo:string, pontos:number,
 *   regrasDuras:string[], razoes:{texto:string,peso:number}[],
 *   tranquilizadores:string[], roteiro:string[], conferenciasPendentes:string[]}}
 */
export function avaliar(entrada) {
  const r = normalizarRespostas(entrada);
  const regrasDuras = [];
  const razoes = [];
  const tranquilizadores = [];
  let pontos = 0;

  for (const id of r.pedidos) {
    const pedido = PEDIDO_POR_ID.get(id);
    if (pedido.golpe) regrasDuras.push(RAZAO_PEDIDO_GOLPE[id]);
    else if (id === 'dados-bancarios') {
      pontos += 25;
      razoes.push({ peso: 25, texto: 'Pediu dados bancários completos: para receber valor de processo, basta a conta indicada nos autos — ninguém precisa do seu cartão nem de dados completos por mensagem.' });
    } else if (id === 'link-cadastro') {
      pontos += 20;
      razoes.push({ peso: 20, texto: 'Mandou link para “cadastrar a conta”: link em mensagem é a porta da página falsa que rouba senha e dados. Cadastro de conta para receber valor é feito no processo, não por link.' });
    }
  }

  if (r.ligouNumeroAntigo === 'negou') {
    regrasDuras.push('Você ligou no número antigo e disseram que não foram eles: confirmado — quem chamou não é o seu advogado/escritório.');
  }
  if (r.oab === 'nao-confere') {
    regrasDuras.push('O número da OAB informado não confere no cadastro oficial: profissional de verdade tem inscrição verificável.');
  }
  if (r.canal === 'videochamada' && r.audienciaOficial === 'nao') {
    pontos += 30;
    razoes.push({ peso: 30, texto: '“Audiência” por link mandado na mensagem, fora do canal oficial do processo: é a variante alertada pela DPU em 11/12/2026. Audiência de verdade só pelo canal oficial.' });
  }
  if (r.canal === 'whatsapp-novo') {
    pontos += 20;
    razoes.push({ peso: 20, texto: 'Chegou de um número novo de WhatsApp: o golpe começa assim, com foto e nome copiados do advogado.' });
  }
  if (r.quemDiz === 'juiz-servidor') {
    pontos += 15;
    razoes.push({ peso: 15, texto: 'Diz ser juiz, servidor ou “setor de liberação”: tribunal não chama a parte por mensagem para liberar valor nem pede pagamento.' });
  }

  for (const id of r.sinais) {
    const sinal = SINAL_POR_ID.get(id);
    pontos += sinal.peso;
    razoes.push({ peso: sinal.peso, texto: `${sinal.rotulo}. ${sinal.explicacao}` });
  }

  // Conferências que tranquilizam — reduzem pontos, mas NUNCA apagam
  // regra dura (a decisão abaixo olha regrasDuras primeiro).
  if (r.ligouNumeroAntigo === 'confirmou') {
    pontos -= 30;
    tranquilizadores.push('Você confirmou no número antigo que foram eles — é a conferência mais forte que existe.');
  }
  if (r.oab === 'confere') {
    pontos -= 10;
    tranquilizadores.push('O número da OAB confere no cadastro oficial (atenção: golpista também pode citar o número verdadeiro do advogado — confira o telefone no cadastro, não só o número).');
  }
  if (r.canal === 'whatsapp-conhecido') {
    pontos -= 10;
    tranquilizadores.push('Veio do número que você já conhecia (ainda assim, número conhecido pode ser clonado — pedido de Pix continua sendo sinal de golpe).');
  }
  if (r.audienciaOficial === 'sim') {
    pontos -= 10;
    tranquilizadores.push('A audiência está no canal oficial informado no processo.');
  }
  pontos = Math.max(0, pontos);

  const conferenciasPendentes = [];
  if (r.ligouNumeroAntigo === 'nao' || r.ligouNumeroAntigo === 'sem-resposta') {
    conferenciasPendentes.push('Ligue você mesmo para o número antigo do advogado/escritório (o salvo antes dessa mensagem) — nunca para o número que chamou.');
  }
  if (r.oab === 'nao-conferi' || r.oab === 'nao-informou') {
    conferenciasPendentes.push('Confira nome e número da OAB no Cadastro Nacional dos Advogados (cna.oab.org.br) e compare o telefone do cadastro com o número que chamou.');
  }
  if (r.canal === 'videochamada' && r.audienciaOficial !== 'sim') {
    conferenciasPendentes.push('Confirme a audiência só pelo canal oficial informado no processo (intimação, Defensoria ou tribunal) — nunca pelo link da mensagem.');
  }

  let nivel;
  let titulo;
  let resumo;
  if (regrasDuras.length > 0) {
    nivel = 'golpe-quase-certo';
    titulo = 'Golpe quase certo — não pague';
    resumo = 'O pedido que fizeram é a assinatura do golpe do falso advogado/defensor. Não importa foto, voz igual ou dados corretos do processo: pare agora e siga o roteiro.';
  } else if (pontos >= 50) {
    nivel = 'alto-risco';
    titulo = 'Alto risco — trate como golpe';
    resumo = 'Os sinais somados são os do roteiro conhecido. Não pague nada, não passe dados e confirme pelo número antigo antes de qualquer passo.';
  } else if (pontos >= 25) {
    nivel = 'suspeito';
    titulo = 'Suspeito — não pague ainda';
    resumo = 'Há sinais suficientes para parar. Faça as conferências pendentes abaixo; enquanto não confirmar pelo canal antigo, não pague e não passe dados.';
  } else if (pontos > 0) {
    nivel = 'poucos-sinais';
    titulo = 'Poucos sinais — confirme mesmo assim';
    resumo = 'Poucos sinais do roteiro, mas a conferência pelo número conhecido continua obrigatória antes de pagar qualquer coisa ou passar dados.';
  } else {
    nivel = 'sem-sinais';
    titulo = 'Sem sinais neste roteiro';
    resumo = 'Nenhum sinal do golpe conhecido apareceu nas suas respostas. Isso não é garantia absoluta: se em algum momento pedirem Pix, senha, código ou biometria, volte aqui — e confirme pelo número conhecido antes de qualquer pagamento.';
  }

  const roteiro = [];
  if (r.jaPagou) roteiro.push(...ROTEIRO_JA_PAGOU);
  if (r.jaPassouSenha) roteiro.push(...ROTEIRO_JA_PASSOU_SENHA);
  if (!r.jaPagou && !r.jaPassouSenha) roteiro.push(...ROTEIRO_GOLPE);

  razoes.sort((a, b) => b.peso - a.peso);
  return {
    nivel, titulo, resumo, pontos,
    regrasDuras, razoes, tranquilizadores, roteiro, conferenciasPendentes,
  };
}
