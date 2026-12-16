import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text-summary'],
      // Elevação onda 2 (16/12/2026): medido 95,2/92,6/97,4/97,8 (lib; main.js é UI) — threshold
      // bloqueante logo abaixo do medido (ratchet, régua só sobe).
      thresholds: { statements: 92, branches: 90, functions: 95, lines: 95 },
    },

  },
});
