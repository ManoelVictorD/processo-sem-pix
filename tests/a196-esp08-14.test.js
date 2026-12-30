import { describe, expect, it } from "vitest";
import { NIVEIS, avaliar } from "../src/lib/verificacao.js";

import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

function pedir(porta, metodo, caminho = "/index.html", cabecalhos = {}) {
  return new Promise((resolve, reject) => {
    const req = request(
      { host: "127.0.0.1", port: porta, path: caminho, method: metodo, headers: cabecalhos },
      (res) => {
        let corpo = "";
        res.on("data", (d) => { corpo += d; });
        res.on("end", () => resolve({ status: res.statusCode, corpo, allow: res.headers.allow }));
      },
    );
    req.on("error", reject);
    req.end();
  });
}

async function esperarServidor(porta) {
  for (let i = 0; i < 50; i += 1) {
    try { return await pedir(porta, "GET"); } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
  throw new Error("servidor local não subiu");
}


function casosDePares(modelo, inviaveis = new Set()) {
  const nomes = Object.keys(modelo);
  const todos = modelo[nomes[0]].map((v) => ({ [nomes[0]]: v }));
  let combinacoes = todos;
  for (const nome of nomes.slice(1)) {
    combinacoes = combinacoes.flatMap((c) => modelo[nome].map((v) => ({ ...c, [nome]: v })));
  }
  const chave = (a, va, b, vb) => `${a}=${String(va)}|${b}=${String(vb)}`;
  const pares = new Set();
  for (let i = 0; i < nomes.length; i += 1) {
    for (let j = i + 1; j < nomes.length; j += 1) {
      for (const va of modelo[nomes[i]]) {
        for (const vb of modelo[nomes[j]]) {
          const k = chave(nomes[i], va, nomes[j], vb);
          if (!inviaveis.has(k)) pares.add(k);
        }
      }
    }
  }
  const cobertos = new Set();
  const casos = [];
  const paresDoCaso = (c) => {
    const lista = [];
    for (let i = 0; i < nomes.length; i += 1) {
      for (let j = i + 1; j < nomes.length; j += 1) {
        lista.push(chave(nomes[i], c[nomes[i]], nomes[j], c[nomes[j]]));
      }
    }
    return lista;
  };
  while (cobertos.size < pares.size) {
    let melhor = null;
    let ganho = -1;
    for (const c of combinacoes) {
      const g = paresDoCaso(c).filter((k) => pares.has(k) && !cobertos.has(k)).length;
      if (g > ganho) { ganho = g; melhor = c; }
    }
    if (!melhor || ganho <= 0) break;
    casos.push(melhor);
    for (const k of paresDoCaso(melhor)) if (pares.has(k)) cobertos.add(k);
  }
  return { casos, cobertura: cobertos.size / pares.size, pares: pares.size, produto: combinacoes.length };
}

describe("ESP-14 pares do roteiro de verificação", () => {
  it("canal, identidade, pedido e OAB cobrem todos os pares", () => {
    const modelo = {
      canal: ["whatsapp-novo", "whatsapp-conhecido", "ligacao", "videochamada"],
      quemDiz: ["advogado", "defensor", "juiz-servidor"],
      pedido: ["nenhum", "pix-liberar", "codigo-sms", "link-cadastro"],
      oab: ["confere", "nao-confere", "nao-conferi"],
    };
    const { casos, cobertura, produto } = casosDePares(modelo);
    expect(cobertura).toBe(1);
    expect(casos.length).toBeLessThan(produto);
    for (const c of casos) {
      const veredito = avaliar({
        canal: c.canal,
        quemDiz: c.quemDiz,
        pedidos: c.pedido === "nenhum" ? [] : [c.pedido],
        sinais: [],
        ligouNumeroAntigo: "nao",
        oab: c.oab,
        audienciaOficial: "nao-se-aplica",
        jaPagou: false,
        jaPassouSenha: false,
      });
      expect(NIVEIS).toContain(veredito.nivel);
      if (c.pedido === "pix-liberar" || c.pedido === "codigo-sms" || c.oab === "nao-confere") {
        expect(veredito.nivel).toBe("golpe-quase-certo");
        expect(veredito.regrasDuras.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("ESP-11 adulteração de método no servidor estático local", () => {
  it("só GET e HEAD leem; escrita, método inventado e sobrescrita recebem 405", async () => {
    const raiz = mkdtempSync(join(tmpdir(), "a196-"));
    writeFileSync(join(raiz, "index.html"), "<h1>conferência</h1>");
    const filho = spawn(process.execPath, ["scripts/serve.mjs", raiz, "45102"], { stdio: "ignore" });
    try {
      const leitura = await esperarServidor(45102);
      expect(leitura.status).toBe(200);
      expect(leitura.corpo).toContain("conferência");
      const cabeca = await pedir(45102, "HEAD");
      expect(cabeca.status).toBe(200);
      expect(cabeca.corpo).toBe("");
      for (const metodo of ["POST", "PUT", "PATCH", "DELETE"]) {
        const r = await pedir(45102, metodo);
        expect(r.status, metodo).toBe(405);
        expect(r.allow).toContain("GET");
        expect(r.corpo).not.toContain("conferência");
      }
      const inventado = await pedir(45102, "BREW");
      expect([400, 405]).toContain(inventado.status);
      expect(inventado.corpo).not.toContain("conferência");
      const sobrescrito = await pedir(45102, "POST", "/index.html?_method=GET", {
        "x-http-method-override": "GET",
      });
      expect(sobrescrito.status).toBe(405);
    } finally {
      filho.kill();
    }
  });
});
