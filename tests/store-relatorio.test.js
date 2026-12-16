import { describe, expect, it } from 'vitest';
import {
  criarCaso, exportarJSON, importarJSON, listarCasos, removerCaso,
  salvarCaso, sanitizarCaso,
} from '../src/lib/store.js';
import { nomeArquivoEvidencias, textoEvidencias } from '../src/lib/relatorio.js';
import { respostasVazias } from '../src/lib/verificacao.js';

function storageFalso() {
  const mapa = new Map();
  return {
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => mapa.set(k, v),
  };
}

const respostasGolpe = {
  ...respostasVazias(),
  canal: 'whatsapp-novo', quemDiz: 'advogado',
  pedidos: ['pix-custas'], sinais: ['numero-diferente', 'urgencia'],
};
const evidencias = {
  quandoLocal: '2026-12-15T09:12',
  numeroQueChamou: '(31) 99999-0000',
  nomeUsado: 'Dr. Exemplo',
  oabInformada: '123456/MG',
  valorPedido: '850,00',
  chavePixPedida: 'exemplo@exemplo.com',
  resumo: 'Pediu Pix de custas para liberar o processo.',
  printsGuardados: true,
};

describe('store', () => {
  it('salva, lista e remove', () => {
    const storage = storageFalso();
    const caso = criarCaso(respostasGolpe, evidencias);
    expect(salvarCaso(caso, storage)).not.toBeNull();
    expect(listarCasos(storage)).toHaveLength(1);
    expect(removerCaso(caso.id, storage)).toBe(true);
    expect(listarCasos(storage)).toHaveLength(0);
  });

  it('sanitiza evidências na entrada (telefone, OAB, valor)', () => {
    const caso = criarCaso(respostasGolpe, evidencias);
    expect(caso.evidencias.numeroQueChamou).toBe('(31) 99999-0000');
    expect(caso.evidencias.oabInformada).toBe('123456/MG');
    expect(caso.evidencias.valorPedidoCentavos).toBe(85000);
    expect(caso.evidencias.quandoIso).not.toBeNull();
  });

  it('storage corrompido vira lista vazia, sem exceção', () => {
    const storage = { getItem: () => '{quebrado', setItem: () => {} };
    expect(listarCasos(storage)).toEqual([]);
    expect(listarCasos(null)).toEqual([]);
  });

  it('exporta e importa de volta com os mesmos dados', () => {
    const caso = criarCaso(respostasGolpe, evidencias);
    const importados = importarJSON(exportarJSON([caso]));
    expect(importados).toHaveLength(1);
    expect(importados[0].evidencias.valorPedidoCentavos).toBe(85000);
    expect(importados[0].respostas.pedidos).toEqual(['pix-custas']);
  });

  it('importação rejeita lixo e arquivo de outro app', () => {
    expect(importarJSON('não é json')).toEqual([]);
    expect(importarJSON('{"app":"outro","casos":[{}]}')).toEqual([]);
    expect(importarJSON('{"casos":"x"}')).toEqual([]);
  });

  it('sanitizarCaso limita textos e descarta tipos errados', () => {
    const caso = sanitizarCaso({
      respostas: { pedidos: 'pix-custas' },
      evidencias: { resumo: 'x'.repeat(5000), nomeUsado: 42, printsGuardados: 'sim' },
    });
    expect(caso.evidencias.resumo).toHaveLength(2000);
    expect(caso.evidencias.nomeUsado).toBe('');
    expect(caso.evidencias.printsGuardados).toBe(false);
    expect(sanitizarCaso(null)).toBeNull();
  });
});

describe('relatório de evidências', () => {
  it('texto traz veredito, contato, valor, regra de ouro e fontes com data', () => {
    const texto = textoEvidencias(criarCaso(respostasGolpe, evidencias));
    expect(texto).toContain('Golpe quase certo');
    expect(texto).toContain('(31) 99999-0000');
    expect(texto).toContain('R$ 850,00');
    expect(texto).toContain('não liberam dinheiro de processo com Pix');
    expect(texto).toContain('4.388');
    expect(texto).toContain('11/12/2026');
    expect(texto).toContain('Prints da conversa');
  });

  it('caso vazio não quebra e marca não registrado', () => {
    const texto = textoEvidencias(criarCaso(respostasVazias(), {}));
    expect(texto).toContain('não registrado');
    expect(texto).toContain('Sem sinais neste roteiro');
  });

  it('nome do arquivo tem carimbo de data', () => {
    const caso = criarCaso(respostasGolpe, evidencias);
    expect(nomeArquivoEvidencias(caso)).toMatch(/^evidencias-processo-sem-pix-\d{4}-\d{2}-\d{2}-\d{4}\.txt$/);
  });
});
