// store.js — casos salvos só no aparelho (localStorage).
//
// Nada sai do navegador: sem conta, sem servidor, sem telemetria.
// Todo caso lido (inclusive de arquivo importado) passa pela mesma
// sanitização — importação é entrada não confiável.

import { normalizarRespostas } from './verificacao.js';
import {
  LIMITE_RESUMO, LIMITE_TEXTO, parseDataHoraLocal, parseOAB, parseTelefoneBR,
  parseValorBR, sanitizarTexto,
} from './validators.js';

export const CHAVE = 'processo-sem-pix:v1';
export const LIMITE_CASOS = 50;

let contador = 0;
function novoId() {
  contador += 1;
  return `caso-${Date.now().toString(36)}-${contador.toString(36)}`;
}

/** Sanitiza um caso bruto; devolve null se nem o mínimo se sustenta. */
export function sanitizarCaso(bruto) {
  if (!bruto || typeof bruto !== 'object') return null;
  const respostas = normalizarRespostas(bruto.respostas);
  const evidenciasBrutas = (bruto.evidencias && typeof bruto.evidencias === 'object')
    ? bruto.evidencias : {};
  const telefone = parseTelefoneBR(evidenciasBrutas.numeroQueChamou ?? '');
  const oab = parseOAB(evidenciasBrutas.oabInformada ?? '');
  const valorCentavos = evidenciasBrutas.valorPedidoCentavos != null
    ? parseValorBR(Number(evidenciasBrutas.valorPedidoCentavos) / 100)
    : parseValorBR(evidenciasBrutas.valorPedido ?? '');
  const quandoIso = parseDataHoraLocal(evidenciasBrutas.quandoLocal ?? '')
    ?? (typeof evidenciasBrutas.quandoIso === 'string'
      && !Number.isNaN(Date.parse(evidenciasBrutas.quandoIso))
      ? new Date(evidenciasBrutas.quandoIso).toISOString() : null);
  const criadoEm = typeof bruto.criadoEm === 'string'
    && !Number.isNaN(Date.parse(bruto.criadoEm))
    ? new Date(bruto.criadoEm).toISOString() : new Date().toISOString();
  return {
    id: typeof bruto.id === 'string' && /^[\w-]{1,64}$/.test(bruto.id) ? bruto.id : novoId(),
    criadoEm,
    respostas,
    evidencias: {
      quandoIso,
      numeroQueChamou: telefone ? telefone.formatado : sanitizarTexto(evidenciasBrutas.numeroQueChamou, 30),
      nomeUsado: sanitizarTexto(evidenciasBrutas.nomeUsado, LIMITE_TEXTO),
      oabInformada: oab ? oab.formatado : sanitizarTexto(evidenciasBrutas.oabInformada, 30),
      valorPedidoCentavos: valorCentavos,
      chavePixPedida: sanitizarTexto(evidenciasBrutas.chavePixPedida, LIMITE_TEXTO),
      resumo: sanitizarTexto(evidenciasBrutas.resumo, LIMITE_RESUMO),
      printsGuardados: evidenciasBrutas.printsGuardados === true,
      audiosGuardados: evidenciasBrutas.audiosGuardados === true,
      comprovanteGuardado: evidenciasBrutas.comprovanteGuardado === true,
    },
  };
}

export function criarCaso(respostas, evidencias) {
  return sanitizarCaso({ respostas, evidencias, criadoEm: new Date().toISOString() });
}

function lerBruto(storage) {
  try {
    const texto = storage.getItem(CHAVE);
    if (!texto) return [];
    const dados = JSON.parse(texto);
    if (!Array.isArray(dados)) return [];
    return dados.map(sanitizarCaso).filter(Boolean).slice(0, LIMITE_CASOS);
  } catch {
    return [];
  }
}

export function listarCasos(storage = globalThis.localStorage) {
  if (!storage) return [];
  return lerBruto(storage);
}

export function salvarCaso(caso, storage = globalThis.localStorage) {
  const limpo = sanitizarCaso(caso);
  if (!limpo || !storage) return null;
  const casos = lerBruto(storage).filter((c) => c.id !== limpo.id);
  casos.unshift(limpo);
  try {
    storage.setItem(CHAVE, JSON.stringify(casos.slice(0, LIMITE_CASOS)));
  } catch {
    return null;
  }
  return limpo;
}

export function removerCaso(id, storage = globalThis.localStorage) {
  if (!storage) return false;
  const casos = lerBruto(storage).filter((c) => c.id !== id);
  try {
    storage.setItem(CHAVE, JSON.stringify(casos));
    return true;
  } catch {
    return false;
  }
}

export function exportarJSON(casos) {
  const limpos = (Array.isArray(casos) ? casos : []).map(sanitizarCaso).filter(Boolean);
  return JSON.stringify({ app: 'processo-sem-pix', versao: 1, casos: limpos }, null, 2);
}

/** Importa o JSON exportado; lixo vira lista vazia, nunca exceção. */
export function importarJSON(texto) {
  try {
    const dados = JSON.parse(texto);
    const lista = Array.isArray(dados) ? dados : dados?.casos;
    if (!Array.isArray(lista)) return [];
    if (dados && !Array.isArray(dados) && dados.app !== 'processo-sem-pix') return [];
    return lista.map(sanitizarCaso).filter(Boolean).slice(0, LIMITE_CASOS);
  } catch {
    return [];
  }
}
