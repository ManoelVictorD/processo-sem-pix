// validators.js — parsers estritos dos campos de evidência.
// Entrada inválida vira null, nunca um valor "mais ou menos": o
// registro de evidências vai para banco e boletim de ocorrência,
// então o que entra tem que ser exatamente o que a pessoa digitou,
// dentro de limites sãos.

export const LIMITE_TEXTO = 500;
export const LIMITE_RESUMO = 2000;
export const LIMITE_VALOR_CENTAVOS = 100_000_000_00; // R$ 100 milhões

/** Texto livre seguro: sem caracteres de controle, com teto. */
export function sanitizarTexto(entrada, limite = LIMITE_TEXTO) {
  if (typeof entrada !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const limpo = entrada.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return limpo.slice(0, limite);
}

/**
 * Telefone brasileiro: aceita com/sem +55, com/sem DDD entre
 * parênteses, espaços e hífen. Devolve { digitos, formatado } ou null.
 * Fixo (10 dígitos) e celular (11, começando com 9 após o DDD).
 */
export function parseTelefoneBR(entrada) {
  if (typeof entrada !== 'string') return null;
  let digitos = entrada.replace(/\D/g, '');
  if (digitos.startsWith('55') && digitos.length > 11) digitos = digitos.slice(2);
  if (digitos.length !== 10 && digitos.length !== 11) return null;
  const ddd = Number(digitos.slice(0, 2));
  if (ddd < 11 || ddd > 99) return null;
  if (digitos.length === 11 && digitos[2] !== '9') return null;
  const numero = digitos.slice(2);
  const corte = numero.length - 4;
  return {
    digitos,
    formatado: `(${digitos.slice(0, 2)}) ${numero.slice(0, corte)}-${numero.slice(corte)}`,
  };
}

/** Valor em reais digitado ("1.234,56", "850", "R$ 2.000") → centavos. */
export function parseValorBR(entrada) {
  if (typeof entrada === 'number') {
    if (!Number.isFinite(entrada) || entrada < 0) return null;
    const centavos = Math.round(entrada * 100);
    return centavos <= LIMITE_VALOR_CENTAVOS ? centavos : null;
  }
  if (typeof entrada !== 'string') return null;
  const texto = entrada.replace(/R\$\s*/gi, '').trim();
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(texto)) return null;
  const [inteiro, decimal = ''] = texto.split(',');
  const centavos = Number(inteiro.replace(/\./g, '')) * 100
    + Number(decimal.padEnd(2, '0') || '0');
  if (!Number.isSafeInteger(centavos) || centavos > LIMITE_VALOR_CENTAVOS) return null;
  return centavos;
}

export function formatarReais(centavos) {
  if (!Number.isSafeInteger(centavos) || centavos < 0) return '-';
  const reais = Math.floor(centavos / 100);
  const cent = String(centavos % 100).padStart(2, '0');
  const agrupado = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${agrupado},${cent}`;
}

const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT',
  'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

/** Número da OAB informado: "123.456/SP", "123456 SP", "OAB/SP 123456". */
export function parseOAB(entrada) {
  if (typeof entrada !== 'string') return null;
  const texto = entrada.toUpperCase().replace(/OAB/g, ' ').trim();
  const uf = UFS.find((u) => new RegExp(`(^|[^A-Z])${u}([^A-Z]|$)`).test(texto)) ?? null;
  const digitos = texto.replace(/\D/g, '');
  if (digitos.length < 3 || digitos.length > 7) return null;
  return { numero: digitos, uf, formatado: uf ? `${digitos}/${uf}` : digitos };
}

/** Tipo provável da chave Pix pedida (para o registro, sem validar dono). */
export function tipoChavePix(entrada) {
  if (typeof entrada !== 'string') return null;
  const texto = entrada.trim();
  if (!texto) return null;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) return 'e-mail';
  const digitos = texto.replace(/\D/g, '');
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(texto)) return 'aleatória';
  if (digitos.length === 11 && texto.replace(/[\d.\-]/g, '') === '') return 'CPF ou celular';
  if (digitos.length === 14) return 'CNPJ';
  if (parseTelefoneBR(texto)) return 'celular';
  return 'outra';
}

/** Data/hora do contato no formato do input datetime-local → ISO ou null. */
export function parseDataHoraLocal(entrada) {
  if (typeof entrada !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(entrada.trim());
  if (!m) return null;
  const [, ano, mes, dia, hora, minuto] = m.map(Number);
  const data = new Date(ano, mes - 1, dia, hora, minuto);
  if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia
    || data.getHours() !== hora || data.getMinutes() !== minuto) return null;
  if (ano < 2020 || ano > 2100) return null;
  return data.toISOString();
}

export function formatarDataHora(iso) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '-';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(data.getDate())}/${p(data.getMonth() + 1)}/${data.getFullYear()} às ${p(data.getHours())}:${p(data.getMinutes())}`;
}
