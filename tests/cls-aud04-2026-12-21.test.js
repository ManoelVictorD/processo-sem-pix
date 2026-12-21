// Regressão AUD-04/CLS (21/12/2026): a tela inicial nasce pré-renderizada
// no index.html (mesma marcação de telaInicio) e o selo de rede já nasce
// com o texto final online — sem isso o rodapé saltava (CLS 0,932 em
// 768px) quando o módulo substituía o placeholder "Carregando…".
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync('index.html', 'utf8');

describe('CLS AUD-04 2026-12-21', () => {
  it('tela inicial pré-renderizada, sem placeholder que encolhe o main', () => {
    expect(html).toContain('<section class="hero">');
    expect(html).toContain('Não pague antes de conferir');
    expect(html).toContain('aria-label="Como o golpe funciona"');
    expect(html).not.toContain('estado-carregando');
  });
  it('selo de rede nasce com o texto final (sem troca de largura)', () => {
    expect(html).toContain('Online — funciona offline também');
  });
});
