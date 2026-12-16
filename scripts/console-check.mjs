/**
 * console-check.mjs — verificação A39 (console totalmente silencioso).
 *
 * Abre o site construído no Chromium headless com o Playwright
 * (playwright-core, devDependency — sem baixar navegador: o binário vem de
 * CHROMIUM_EXECUTABLE ou do chromium_headless_shell já instalado em
 * ~/.cache/ms-playwright; no CI usa o Chrome pré-instalado no runner).
 *
 * Captura TODAS as mensagens do console (log, info, warning, error),
 * exceções não tratadas (pageerror) e requisições falhadas durante o
 * carregamento + o fluxo principal (verificação guiada do roteiro
 * clássico até o veredito de golpe, salvar o caso, gerar o registro
 * de evidências e ler as fontes), e sai com código
 * diferente de zero se
 * houver qualquer mensagem — imprimindo a lista.
 *
 * Uso:
 *   CHROMIUM_EXECUTABLE=/caminho/do/chrome node scripts/console-check.mjs <url> [timeoutMs]
 */
import { chromium } from 'playwright-core';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const url = process.argv[2];
const timeoutMs = Number(process.argv[3] || 30000);

if (!url) {
  console.error('Uso: node scripts/console-check.mjs <url> [timeoutMs]');
  process.exit(2);
}

function findChromium() {
  const candidates = [];
  if (process.env.CHROMIUM_EXECUTABLE) candidates.push(process.env.CHROMIUM_EXECUTABLE);
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  const cache = join(homedir(), '.cache', 'ms-playwright');
  try {
    for (const entry of readdirSync(cache)) {
      if (entry.startsWith('chromium_headless_shell-')) {
        candidates.push(join(cache, entry, 'chrome-headless-shell-linux64', 'chrome-headless-shell'));
      }
      if (entry.startsWith('chromium-')) {
        candidates.push(join(cache, entry, 'chrome-linux', 'chrome'));
      }
    }
  } catch {
    // sem cache — tenta os binários do sistema
  }
  for (const p of ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']) {
    candidates.push(p);
  }
  return candidates.find((p) => p && existsSync(p)) ?? null;
}

const executablePath = findChromium();
if (!executablePath) {
  console.error(
    'FALHOU: nenhum binário Chromium/Chrome encontrado.\n'
    + 'Defina CHROMIUM_EXECUTABLE com o caminho do binário (ex.: o chromium_headless_shell em ~/.cache/ms-playwright).',
  );
  process.exit(2);
}

const findings = [];
const seen = new Set();
function addFinding(source, type, text) {
  const key = `${source}|${type}|${text}`;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ source, type, text });
}

let browser;
try {
  browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', (msg) => {
    addFinding('console', msg.type(), msg.text());
  });
  page.on('pageerror', (error) => {
    addFinding('exception', 'error', String(error));
  });
  page.on('requestfailed', (request) => {
    addFinding('request', 'error', `Failed to load resource: ${request.url()} (${request.failure()?.errorText ?? 'sem detalhe'})`);
  });

  await page.goto(url, { waitUntil: 'load', timeout: timeoutMs });
  await page.waitForTimeout(2500);

  // O app montou? Sem isso o check poderia passar com a página em branco.
  const hero = await page.getByText('pediu Pix para liberar seu processo?').count();
  if (hero === 0) {
    console.error('FALHOU: o app não montou (hero ausente) — o check não vale.');
    process.exitCode = 2;
  } else {
    // Fluxo principal: roteiro clássico (WhatsApp novo, diz ser o
    // advogado, Pix de custas, número diferente + urgência) ->
    // veredito "Golpe quase certo"; salvar; evidências; fontes.
    await page.getByRole('link', { name: 'Recebi uma mensagem — verificar agora' }).click();
    await page.getByLabel('WhatsApp de um número novo, que eu não conhecia').check();
    await page.getByLabel('Meu advogado / minha advogada').check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByLabel('Pix para pagar “custas”, “taxa” ou “emolumentos”').check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByLabel('O número é diferente do que eu tinha salvo').check();
    await page.getByLabel('Pressa: “tem que ser agora”, “hoje é o último dia”').check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('button', { name: 'Ver o veredito' }).click();
    await page.waitForTimeout(500);
    const veredito = await page.getByText('Golpe quase certo — não pague').count();
    const regra = await page.getByText('guia oficial do tribunal').count();
    if (veredito === 0 || regra === 0) {
      console.error('FALHOU: roteiro clássico não gerou o veredito de golpe quase certo.');
      process.exitCode = 2;
    } else {
      await page.getByRole('button', { name: 'Salvar este caso' }).click();
      await page.waitForTimeout(400);
      await page.getByRole('link', { name: 'Registrar evidências' }).click();
      await page.getByLabel('Número que chamou (com DDD)').fill('(31) 99999-0000');
      await page.getByLabel('Valor que pediram (R$)').fill('850,00');
      await page.getByRole('button', { name: 'Salvar e gerar o registro' }).click();
      await page.waitForTimeout(500);
      const registro = await page.getByText('REGISTRO DE EVIDÊNCIAS').count();
      const valor = await page.getByText('R$ 850,00').count();
      if (registro === 0 || valor === 0) {
        console.error('FALHOU: registro de evidências não foi gerado com o valor.');
        process.exitCode = 2;
      } else {
        await page.goto(`${url.split('#')[0]}#fontes`, { waitUntil: 'load', timeout: timeoutMs });
        await page.waitForTimeout(500);
        const fonte = await page.getByText('4.388 denúncias').count();
        const dpu = await page.getByText('11/12/2026').count();
        if (fonte === 0 || dpu === 0) {
          console.error('FALHOU: fontes OAB-SP/DPU ausentes na tela de fontes.');
          process.exitCode = 2;
        }
      }
    }
  }
} catch (error) {
  console.error(`FALHOU: ${error.message}`);
  process.exitCode = process.exitCode ?? 1;
} finally {
  await browser?.close();
}

if (process.exitCode) process.exit(process.exitCode);

if (findings.length > 0) {
  console.error(`FALHOU: ${findings.length} mensagem(ns) no console (A39 exige zero):`);
  for (const f of findings) {
    console.error(`- [${f.source}/${f.type}] ${f.text}`);
  }
  process.exit(1);
}

console.log('OK: console totalmente silencioso — 0 mensagens (app montado, veredito de golpe conferido, caso salvo, evidências geradas, fontes lidas).');
