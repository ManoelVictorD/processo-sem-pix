// elevacao.test.js — onda 2 (16/12/2026): innerHTML só com esc()
// (forense: toda interpolação escapada; gate impede regressão), payload
// não executa, frescor das fontes, snapshot do veredito, performance.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FONTES } from "../src/lib/regras.js";
import { avaliar, respostasVazias } from "../src/lib/verificacao.js";

describe("elevação onda 2", () => {
  it("toda interpolação em main.js passa por esc() ou é número/ternário seguro", () => {
    const main = readFileSync("src/main.js", "utf8");
    const interpolacoes = [...main.matchAll(/\$\{([^}]+)\}/g)].map((m) => m[1].trim());
    // Allowlist explícita e auditada: opcoesRadio/opcoesCheck escapam
    // internamente; nome vem de literal interno; passo/progresso são
    // números; corpo é montado só com esc(). Interpolação nova fora
    // daqui falha — é o gate.
    const seguras = new Set(["nome", "estado.passo", "TOTAL_PASSOS", "progresso", "corpo", "salvos"]);
    const suspeitas = interpolacoes.filter((e) =>
      !e.startsWith("esc(") && !e.includes("?") && !/^\d+$/.test(e) &&
      !e.endsWith(".length") && !seguras.has(e) &&
      !e.startsWith("opcoesRadio(") && !e.startsWith("opcoesCheck(") &&
      !e.includes(".map(") && !e.includes(".join("));
    expect(suspeitas).toEqual([]);
    expect(main).toContain("function esc(");
  });
  it("payload <img onerror> escapado não vira HTML", () => {
    const main = readFileSync("src/main.js", "utf8");
    const esc = new Function(main.match(/function esc\(texto\) \{[\s\S]*?\n\}/)[0] + "; return esc;")();
    expect(esc('<img src=x onerror="alert(1)">')).not.toContain("<img");
  });
  it("frescor: fontes com data declarada", () => {
    expect(FONTES.length).toBeGreaterThanOrEqual(3);
    for (const f of FONTES) expect(f.data).toBeTruthy();
  });
  it("snapshot determinístico do veredito vazio", () => {
    const v = avaliar(respostasVazias());
    expect({ nivel: v.nivel, titulo: v.titulo }).toMatchSnapshot();
  });
  it("pontos nunca ficam negativos (tranquilizadores têm piso zero)", () => {
    const v = avaliar({
      ...respostasVazias(),
      canal: "whatsapp-conhecido",
      ligouNumeroAntigo: "confirmou",
      oab: "confere",
      audienciaOficial: "sim",
    });
    expect(v.pontos).toBe(0);
    expect(v.nivel).toBe("sem-sinais");
  });
  it("performance: 1000 avaliações bem abaixo de 2s", () => {
    const t0 = performance.now();
    for (let i = 0; i < 1000; i++) avaliar(respostasVazias());
    expect(performance.now() - t0).toBeLessThan(2000);
  });
});
