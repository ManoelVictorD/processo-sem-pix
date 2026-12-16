import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const css = readFileSync('src/styles.css', 'utf8');
describe('personalidade onda 3', () => { it('autos do processo', () => { expect(css).toContain('Personalidade onda 3'); }); });
