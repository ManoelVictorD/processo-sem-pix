// check-frescor.mjs — elevação onda 2: fontes datadas do roteiro.
// Cada fonte em src/lib/regras.js tem campo data; revisão a cada 180 dias
// registrada aqui — vencida, falha até conferir as fontes de novo.
import { readFileSync } from "node:fs";
const REVISADO_EM = "2026-12-16";
const regras = readFileSync(new URL("../src/lib/regras.js", import.meta.url), "utf8");
const fontes = (regras.match(/data: '/g) || []).length;
const idade = (Date.now() - Date.parse(REVISADO_EM)) / 86400000;
console.log(`fontes datadas=${fontes} revisado=${REVISADO_EM} idade=${idade.toFixed(0)}d (limite 180d)`);
if (fontes < 3) { console.error("FRESCOR: fontes datadas sumiram."); process.exit(1); }
if (!(idade >= 0 && idade <= 180)) { console.error("FRESCOR VENCIDO: reconferir fontes."); process.exit(1); }
console.log("OK: fontes dentro da validade de revisão.");
