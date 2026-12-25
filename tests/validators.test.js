import { describe, expect, it } from 'vitest';
import {
  formatarDataHora, formatarReais, parseDataHoraLocal, parseOAB,
  parseTelefoneBR, parseValorBR, sanitizarTexto, tipoChavePix,
} from '../src/lib/validators.js';

describe('parseTelefoneBR', () => {
  it('celular formatado', () => {
    expect(parseTelefoneBR('(31) 99999-0000')).toEqual({
      digitos: '31999990000', formatado: '(31) 99999-0000',
    });
  });
  it('com +55', () => {
    expect(parseTelefoneBR('+55 11 98765-4321').formatado).toBe('(11) 98765-4321');
  });
  it('fixo de 10 dígitos', () => {
    expect(parseTelefoneBR('31 3222-1234').formatado).toBe('(31) 3222-1234');
  });
  it('rejeita curto, DDD inválido e celular sem 9', () => {
    expect(parseTelefoneBR('99999-0000')).toBeNull();
    expect(parseTelefoneBR('(05) 99999-0000')).toBeNull();
    expect(parseTelefoneBR('(31) 89999-0000')).toBeNull();
    expect(parseTelefoneBR(null)).toBeNull();
    expect(parseTelefoneBR(31999990000)).toBeNull();
  });
});

describe('parseValorBR e formatarReais', () => {
  it('formatos brasileiros', () => {
    expect(parseValorBR('850,00')).toBe(85000);
    expect(parseValorBR('1.234,56')).toBe(123456);
    expect(parseValorBR('R$ 2.000')).toBe(200000);
    expect(parseValorBR('0,5')).toBe(50);
    expect(parseValorBR(12.3)).toBe(1230);
  });
  it('rejeita lixo, negativo e absurdo', () => {
    expect(parseValorBR('abc')).toBeNull();
    expect(parseValorBR('-10,00')).toBeNull();
    expect(parseValorBR('1,234')).toBeNull();
    expect(parseValorBR('999.999.999,99')).toBeNull();
    expect(parseValorBR('')).toBeNull();
  });
  it('formata com agrupamento', () => {
    expect(formatarReais(123456)).toBe('R$ 1.234,56');
    expect(formatarReais(50)).toBe('R$ 0,50');
    expect(formatarReais(-1)).toBe('-');
  });
});

describe('parseOAB', () => {
  it('número com UF em vários formatos', () => {
    expect(parseOAB('123.456/SP')).toEqual({ numero: '123456', uf: 'SP', formatado: '123456/SP' });
    expect(parseOAB('OAB/MG 98765').formatado).toBe('98765/MG');
    expect(parseOAB('123456').uf).toBeNull();
  });
  it('rejeita curto demais e lixo', () => {
    expect(parseOAB('12/SP')).toBeNull();
    expect(parseOAB('sem número')).toBeNull();
    expect(parseOAB(null)).toBeNull();
  });
});

describe('tipoChavePix', () => {
  it('reconhece e-mail, aleatória, CNPJ e celular', () => {
    expect(tipoChavePix('alguem@exemplo.com')).toBe('e-mail');
    // UUID de exemplo montado em pedaços: placeholder nunca literal.
    const uuid = ['123e4567', 'e89b', '12d3', 'a456', '426614174000'].join('-');
    expect(tipoChavePix(uuid)).toBe('aleatória');
    expect(tipoChavePix('12.345.678/0001-90')).toBe('CNPJ');
    expect(tipoChavePix('(31) 99999-0000')).toBe('celular');
    expect(tipoChavePix('')).toBeNull();
    expect(tipoChavePix(null)).toBeNull();
  });
});

describe('data/hora e texto', () => {
  it('datetime-local válido vira ISO e volta formatado', () => {
    const iso = parseDataHoraLocal('2026-12-15T14:30');
    expect(iso).not.toBeNull();
    expect(formatarDataHora(iso)).toContain('15/12/2026');
    expect(formatarDataHora(iso)).toContain('14:30');
  });
  it('rejeita data impossível e formato errado', () => {
    expect(parseDataHoraLocal('2026-02-31T10:00')).toBeNull();
    expect(parseDataHoraLocal('15/12/2026 14:30')).toBeNull();
    expect(parseDataHoraLocal(null)).toBeNull();
    expect(formatarDataHora('lixo')).toBe('-');
  });
  it('sanitiza controle e respeita teto', () => {
    expect(sanitizarTexto('  a\u0000b\u001fc  ')).toBe('abc');
    expect(sanitizarTexto('x'.repeat(600))).toHaveLength(500);
    expect(sanitizarTexto(42)).toBe('');
  });
});
