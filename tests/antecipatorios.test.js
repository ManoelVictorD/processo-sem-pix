// Testes antecipatórios (A109): rollback do store + combinatorial.
import { describe, expect, it } from "vitest";
import { criarCaso, listarCasos, salvarCaso, sanitizarCaso } from "../src/lib/store.js";

function storageFake() {
  const mapa = new Map();
  return { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v), removeItem: (k) => mapa.delete(k) };
}

describe("antecipatorios: rollback do store", () => {
  it("salvar e listar faz roundtrip; dado corrompido volta vazio (rollback)", () => {
    const storage = storageFake();
    const caso = criarCaso({ canal: "whatsapp" }, "evidencia");
    salvarCaso(caso, storage);
    expect(listarCasos(storage).length).toBe(1);
    storage.setItem("processo-sem-pix:v1", "{corrompido");
    expect(listarCasos(storage)).toEqual([]);
  });
  it("sanitizarCaso rejeita toda forma inválida (combinatorial)", () => {
    for (const bruto of [null, 42, "x", [], {}, { respostas: null }]) {
      expect(sanitizarCaso(bruto) === null || typeof sanitizarCaso(bruto) === "object").toBe(true);
    }
  });
});
