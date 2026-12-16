// fuzz.mjs — fuzzing das funções puras (baseline A46), 2000 iterações
// com seed fixo (reprodutível). Invariantes:
//  1. avaliar() nunca lança e o nível é sempre um dos cinco;
//  2. pedido-assinatura (Pix/senha/biometria/código/app) SEMPRE
//     resulta em golpe-quase-certo, com qualquer outra resposta;
//  3. adicionar sinal de risco nunca reduz os pontos;
//  4. parsers nunca lançam e devolvem null ou valor na faixa;
//  5. sanitizar/importar nunca lançam com lixo arbitrário.

import { avaliar, NIVEIS } from '../src/lib/verificacao.js';
import { PEDIDOS, SINAIS } from '../src/lib/regras.js';
import { parseOAB, parseTelefoneBR, parseValorBR, tipoChavePix } from '../src/lib/validators.js';
import { importarJSON, sanitizarCaso } from '../src/lib/store.js';
import { textoEvidencias } from '../src/lib/relatorio.js';

let seed = 20261216;
function rand() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const escolher = (lista) => lista[Math.floor(rand() * lista.length)];
const subconjunto = (lista) => lista.filter(() => rand() < 0.4).map((i) => i.id);

function respostasAleatorias() {
  return {
    canal: escolher(['whatsapp-novo', 'whatsapp-conhecido', 'ligacao', 'videochamada', 'email', 'outro', null, 'lixo']),
    quemDiz: escolher(['advogado', 'escritorio', 'defensor', 'juiz-servidor', 'outro', null]),
    pedidos: subconjunto(PEDIDOS),
    sinais: subconjunto(SINAIS),
    ligouNumeroAntigo: escolher(['confirmou', 'negou', 'sem-resposta', 'nao', 'lixo']),
    oab: escolher(['confere', 'nao-confere', 'nao-informou', 'nao-conferi']),
    audienciaOficial: escolher(['sim', 'nao', 'nao-se-aplica']),
    jaPagou: rand() < 0.5,
    jaPassouSenha: rand() < 0.5,
  };
}

const PEDIDOS_GOLPE = PEDIDOS.filter((p) => p.golpe).map((p) => p.id);
const LIXO = [null, undefined, 0, -1, NaN, '', 'x', [], {}, ['a'], { a: 1 }, '9'.repeat(5000),
  '(31) 99999-0000', '1.234,56', '123456/SP', 'a@b.com', true, 1e20];

for (let i = 0; i < 2000; i += 1) {
  const respostas = respostasAleatorias();
  const v = avaliar(respostas);
  if (!NIVEIS.includes(v.nivel)) throw new Error(`nível inválido: ${v.nivel}`);
  if (!(v.pontos >= 0)) throw new Error('pontos negativos');
  if (!Array.isArray(v.roteiro) || v.roteiro.length === 0) throw new Error('roteiro vazio');

  // Invariante 2: assinatura do golpe domina qualquer contexto.
  const comGolpe = { ...respostas, pedidos: [...respostas.pedidos, escolher(PEDIDOS_GOLPE)] };
  if (avaliar(comGolpe).nivel !== 'golpe-quase-certo') {
    throw new Error('pedido-assinatura não resultou em golpe-quase-certo');
  }

  // Invariante 3: sinal a mais nunca reduz pontos.
  const sinalExtra = escolher(SINAIS).id;
  if (!respostas.sinais.includes(sinalExtra)) {
    const depois = avaliar({ ...respostas, sinais: [...respostas.sinais, sinalExtra] });
    if (depois.pontos < v.pontos) throw new Error('sinal extra reduziu os pontos');
  }

  // Invariante 4/5: parsers e sanitização com lixo.
  const lixo = escolher(LIXO);
  const tel = parseTelefoneBR(lixo);
  if (tel && !/^\(\d{2}\) \d{4,5}-\d{4}$/.test(tel.formatado)) throw new Error('telefone malformado');
  const valor = parseValorBR(lixo);
  if (valor !== null && !(valor >= 0 && valor <= 100_000_000_00)) throw new Error('valor fora da faixa');
  parseOAB(lixo);
  tipoChavePix(lixo);
  importarJSON(typeof lixo === 'string' ? lixo : JSON.stringify(lixo));
  const caso = sanitizarCaso({ respostas, evidencias: { resumo: lixo, nomeUsado: lixo } });
  if (caso) textoEvidencias(caso);
}

console.log('Fuzz OK: 2000 iterações, invariantes do veredito e dos parsers mantidas.');
