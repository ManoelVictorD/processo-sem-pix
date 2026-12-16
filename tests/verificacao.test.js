import { describe, expect, it } from 'vitest';
import { avaliar, normalizarRespostas, respostasVazias } from '../src/lib/verificacao.js';

const base = (extra = {}) => ({ ...respostasVazias(), ...extra });

describe('regras duras — assinatura do golpe', () => {
  it('Pix de custas é golpe quase certo mesmo sem nenhum outro sinal', () => {
    const v = avaliar(base({ canal: 'whatsapp-conhecido', pedidos: ['pix-custas'] }));
    expect(v.nivel).toBe('golpe-quase-certo');
    expect(v.regrasDuras.join(' ')).toContain('guia oficial');
  });

  it('Pix para liberar é golpe quase certo', () => {
    expect(avaliar(base({ pedidos: ['pix-liberar'] })).nivel).toBe('golpe-quase-certo');
  });

  it('pedido de senha é golpe quase certo', () => {
    expect(avaliar(base({ pedidos: ['senha'] })).nivel).toBe('golpe-quase-certo');
  });

  it('biometria em falsa audiência é golpe quase certo e cita a DPU', () => {
    const v = avaliar(base({ canal: 'videochamada', pedidos: ['biometria'] }));
    expect(v.nivel).toBe('golpe-quase-certo');
    expect(v.regrasDuras.join(' ')).toContain('11/12/2026');
  });

  it('código SMS e instalar app são golpe quase certo', () => {
    expect(avaliar(base({ pedidos: ['codigo-sms'] })).nivel).toBe('golpe-quase-certo');
    expect(avaliar(base({ pedidos: ['instalar-app'] })).nivel).toBe('golpe-quase-certo');
  });

  it('confirmar no número antigo NÃO apaga pedido de Pix', () => {
    const v = avaliar(base({
      pedidos: ['pix-custas'], ligouNumeroAntigo: 'confirmou', oab: 'confere',
      canal: 'whatsapp-conhecido',
    }));
    expect(v.nivel).toBe('golpe-quase-certo');
  });

  it('número antigo negou é confirmação de golpe', () => {
    expect(avaliar(base({ ligouNumeroAntigo: 'negou' })).nivel).toBe('golpe-quase-certo');
  });

  it('OAB que não confere é golpe quase certo', () => {
    expect(avaliar(base({ oab: 'nao-confere' })).nivel).toBe('golpe-quase-certo');
  });
});

describe('sinais somados', () => {
  it('roteiro clássico completo é alto risco ou golpe', () => {
    const v = avaliar(base({
      canal: 'whatsapp-novo', quemDiz: 'advogado',
      sinais: ['numero-diferente', 'urgencia', 'sabia-processo', 'foto-logo', 'voz-igual'],
      pedidos: ['nada'],
    }));
    expect(['alto-risco', 'golpe-quase-certo']).toContain(v.nivel);
    expect(v.razoes.length).toBeGreaterThanOrEqual(5);
  });

  it('número diferente + sigilo + urgência = alto risco', () => {
    const v = avaliar(base({ sinais: ['numero-diferente', 'sigilo', 'urgencia'] }));
    expect(v.nivel).toBe('alto-risco');
  });

  it('só foto/logo = poucos sinais, nunca "seguro"', () => {
    const v = avaliar(base({ sinais: ['foto-logo'] }));
    expect(v.nivel).toBe('poucos-sinais');
    expect(v.titulo).not.toMatch(/seguro/i);
  });

  it('sem nenhum sinal = sem-sinais com ressalva honesta', () => {
    const v = avaliar(base({
      canal: 'whatsapp-conhecido', pedidos: ['nada'],
      ligouNumeroAntigo: 'confirmou', oab: 'confere',
    }));
    expect(v.nivel).toBe('sem-sinais');
    expect(v.resumo).toContain('não é garantia absoluta');
  });

  it('falsa audiência por link soma e explica o canal oficial', () => {
    const v = avaliar(base({ canal: 'videochamada', audienciaOficial: 'nao', pedidos: ['nada'] }));
    expect(v.pontos).toBeGreaterThanOrEqual(30);
    expect(v.razoes.map((r) => r.texto).join(' ')).toContain('canal oficial');
  });

  it('quem diz ser juiz/servidor soma risco', () => {
    const v = avaliar(base({ quemDiz: 'juiz-servidor', pedidos: ['nada'] }));
    expect(v.pontos).toBeGreaterThan(0);
  });

  it('dados bancários e link de cadastro somam sem ser regra dura', () => {
    const v = avaliar(base({ pedidos: ['dados-bancarios', 'link-cadastro'] }));
    expect(v.regrasDuras).toHaveLength(0);
    expect(v.nivel).toBe('suspeito');
  });

  it('sabia dados do processo explica vazamento, não inocenta', () => {
    const v = avaliar(base({ sinais: ['sabia-processo'] }));
    expect(v.razoes[0].texto).toContain('vazam');
  });

  it('voz igual explica clonagem', () => {
    const v = avaliar(base({ sinais: ['voz-igual'] }));
    expect(v.razoes[0].texto).toContain('clonada');
  });
});

describe('roteiro e conferências pendentes', () => {
  it('quem já pagou recebe roteiro do MED primeiro', () => {
    const v = avaliar(base({ pedidos: ['pix-custas'], jaPagou: true }));
    expect(v.roteiro[0]).toContain('MED');
  });

  it('quem passou senha recebe roteiro de troca de senha', () => {
    const v = avaliar(base({ pedidos: ['senha'], jaPassouSenha: true }));
    expect(v.roteiro.join(' ')).toContain('Troque a senha');
  });

  it('sem pagamento, roteiro manda não pagar e ligar no número antigo', () => {
    const v = avaliar(base({ pedidos: ['pix-liberar'] }));
    expect(v.roteiro[0]).toContain('Não pague');
    expect(v.roteiro.join(' ')).toContain('número antigo');
  });

  it('conferências pendentes incluem número antigo e OAB', () => {
    const v = avaliar(base({ pedidos: ['nada'] }));
    const texto = v.conferenciasPendentes.join(' ');
    expect(texto).toContain('número antigo');
    expect(texto).toContain('cna.oab.org.br');
  });

  it('depois de confirmar tudo, nenhuma conferência fica pendente', () => {
    const v = avaliar(base({ ligouNumeroAntigo: 'confirmou', oab: 'confere' }));
    expect(v.conferenciasPendentes).toHaveLength(0);
  });
});

describe('normalização de entrada', () => {
  it('lixo vira respostas vazias sem exceção', () => {
    expect(normalizarRespostas(null)).toEqual(respostasVazias());
    expect(normalizarRespostas('golpe')).toEqual(respostasVazias());
    expect(avaliar(undefined).nivel).toBeDefined();
  });

  it('ids desconhecidos e duplicados são descartados', () => {
    const r = normalizarRespostas({
      pedidos: ['pix-custas', 'pix-custas', 'inventado', 42],
      sinais: ['urgencia', 'x'],
      canal: 'telepatia',
    });
    expect(r.pedidos).toEqual(['pix-custas']);
    expect(r.sinais).toEqual(['urgencia']);
    expect(r.canal).toBeNull();
  });

  it('booleanos só valem se forem true de verdade', () => {
    const r = normalizarRespostas({ jaPagou: 'sim', jaPassouSenha: 1 });
    expect(r.jaPagou).toBe(false);
    expect(r.jaPassouSenha).toBe(false);
  });
});
