// main.js — interface do Processo Sem Pix (PWA local, sem servidor).
// Toda a conferência roda no aparelho; nada é enviado para lugar
// nenhum. Texto do usuário sempre passa por esc() antes do HTML.

import {
  AVISO_SIMULACAO, CANAIS, CONFERENCIAS, FONTES, MENSAGEM_ESCRITORIO,
  PEDIDOS, QUEM_DIZ, REGRA_DE_OURO, SINAIS,
} from './lib/regras.js';
import { avaliar, respostasVazias } from './lib/verificacao.js';
import { criarCaso, exportarJSON, importarJSON, listarCasos, removerCaso, salvarCaso } from './lib/store.js';
import { nomeArquivoEvidencias, textoEvidencias } from './lib/relatorio.js';
import { formatarDataHora, formatarReais } from './lib/validators.js';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

const estado = {
  respostas: respostasVazias(),
  passo: 1,
  evidencias: {},
  casoAtual: null,
};

function esc(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

let toastTimer = null;
function toast(mensagem) {
  toastEl.textContent = mensagem;
  toastEl.classList.add('visivel');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visivel'), 3200);
}

function baixar(nome, conteudo, tipo = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function copiar(texto, aviso) {
  try {
    await navigator.clipboard.writeText(texto);
    toast(aviso);
  } catch {
    toast('Não consegui copiar automaticamente, selecione o texto e copie manualmente.');
  }
}

/* ------------------------------- Início ------------------------------- */

function telaInicio() {
  const salvos = listarCasos().length;
  app.innerHTML = `
  <section class="hero">
    <span class="carimbo">Não pague antes de conferir</span>
    <h1>O “advogado” pediu Pix para liberar seu processo?</h1>
    <p class="sub">Confira em linguagem simples, em menos de dois minutos, se a mensagem que você
    recebeu é o roteiro do golpe do falso advogado, ou da falsa audiência da Defensoria.
    Tudo roda no seu aparelho, sem cadastro e sem enviar nada para ninguém.</p>
    <p class="regra-ouro">${esc(REGRA_DE_OURO)}</p>
    <div class="acoes">
      <a class="botao perigo" href="#verificar">Recebi uma mensagem, verificar agora</a>
      <a class="botao secundario" href="#fontes">Entender o golpe e as fontes</a>
    </div>
    ${salvos ? `<p class="muted">Você tem ${salvos} caso(s) salvo(s) neste aparelho. <a href="#salvos">Ver salvos</a></p>` : ''}
  </section>

  <div class="grade" aria-label="Como o golpe funciona">
    <article class="cartao"><span class="passo-num">1</span>
      <h3>Chega de número novo</h3>
      <p>WhatsApp com a foto e o nome do seu advogado, às vezes até com a voz dele, clonada.
      Sabem número do processo, vara, juiz e valores: dado vazado não é prova de identidade.</p></article>
    <article class="cartao"><span class="passo-num">2</span>
      <h3>“Seu valor foi liberado”</h3>
      <p>Disseram que o dinheiro do processo trabalhista, do INSS ou do precatório saiu e cai hoje, se você pagar as “custas” antes, por Pix, agora.</p></article>
    <article class="cartao"><span class="passo-num">3</span>
      <h3>Pressa e sigilo</h3>
      <p>“É hoje ou perde”, “não liga no escritório”. A pressa existe para você não confirmar
      pelo número antigo, que é justamente a conferência que desmonta o golpe.</p></article>
    <article class="cartao"><span class="passo-num">4</span>
      <h3>Variante: falsa audiência</h3>
      <p>Videochamada dizendo ser audiência da Defensoria, pedindo Pix, senha ou biometria.
      A DPU alertou em 11/12/2026: audiência de verdade só pelo canal oficial do processo.</p></article>
  </div>

  <div class="grade" aria-label="O tamanho do problema">
    <article class="cartao"><div class="numero-grande">4.388</div>
      <p>denúncias do golpe do falso advogado registradas pela OAB-SP até o começo de 2026.</p></article>
    <article class="cartao"><div class="numero-grande">2.677</div>
      <p>denúncias do mesmo golpe na OAB-PR até junho de 2026.</p></article>
    <article class="cartao"><h3>A conferência que resolve</h3>
      <p>Ligue <strong>você mesmo</strong> para o número antigo do advogado ou do escritório, o que você já tinha salvo antes da mensagem. Nunca confirme no número que chamou.</p></article>
  </div>
  <p class="muted">${esc(AVISO_SIMULACAO)}</p>`;
}

/* ----------------------------- Verificação ---------------------------- */

function opcoesRadio(nome, lista, selecionado) {
  return lista.map((item) => `
    <label class="opcao"><input type="radio" name="${nome}" value="${esc(item.id)}"
      ${selecionado === item.id ? 'checked' : ''}><span>${esc(item.rotulo)}</span></label>`).join('');
}

function opcoesCheck(nome, lista, selecionados) {
  return lista.map((item) => `
    <label class="opcao"><input type="checkbox" name="${nome}" value="${esc(item.id)}"
      ${selecionados.includes(item.id) ? 'checked' : ''}><span>${esc(item.rotulo)}</span></label>`).join('');
}

const TOTAL_PASSOS = 4;

function telaVerificar() {
  const r = estado.respostas;
  const progresso = Array.from({ length: TOTAL_PASSOS }, (_, i) =>
    `<span class="${i < estado.passo ? 'feito' : ''}"></span>`).join('');
  let corpo = '';
  if (estado.passo === 1) {
    corpo = `
    <fieldset><legend>Como a mensagem chegou?</legend>${opcoesRadio('canal', CANAIS, r.canal)}</fieldset>
    <fieldset><legend>Quem a pessoa diz ser?</legend>${opcoesRadio('quemDiz', QUEM_DIZ, r.quemDiz)}</fieldset>`;
  } else if (estado.passo === 2) {
    corpo = `
    <fieldset><legend>O que pediram para você fazer? (marque tudo o que pediram)</legend>
      ${opcoesCheck('pedidos', PEDIDOS, r.pedidos)}</fieldset>
    <fieldset><legend>Já aconteceu alguma destas coisas?</legend>
      <label class="opcao"><input type="checkbox" name="jaPagou" ${r.jaPagou ? 'checked' : ''}>
        <span>Já paguei o Pix que pediram</span></label>
      <label class="opcao"><input type="checkbox" name="jaPassouSenha" ${r.jaPassouSenha ? 'checked' : ''}>
        <span>Já passei senha, código ou biometria</span></label>
    </fieldset>`;
  } else if (estado.passo === 3) {
    corpo = `
    <fieldset><legend>Quais destes sinais você percebeu?</legend>
      ${opcoesCheck('sinais', SINAIS, r.sinais)}</fieldset>`;
  } else {
    corpo = `
    <fieldset><legend>Você ligou para o número antigo (o salvo antes da mensagem)?</legend>
      ${opcoesRadio('ligouNumeroAntigo', CONFERENCIAS.ligouNumeroAntigo, r.ligouNumeroAntigo)}</fieldset>
    <fieldset><legend>E o número da OAB de quem chamou?</legend>
      ${opcoesRadio('oab', CONFERENCIAS.oab, r.oab)}
      <p class="muted">Confira no Cadastro Nacional dos Advogados:
        <a href="https://cna.oab.org.br/" target="_blank" rel="noopener noreferrer">cna.oab.org.br</a>, compare também o telefone do cadastro com o número que chamou.</p></fieldset>
    <fieldset><legend>Se houve “audiência” por vídeo, ela está no canal oficial?</legend>
      ${opcoesRadio('audienciaOficial', CONFERENCIAS.audienciaOficial, r.audienciaOficial)}</fieldset>`;
  }
  app.innerHTML = `
  <h1>Verificação guiada</h1>
  <p class="muted">Passo ${estado.passo} de ${TOTAL_PASSOS}, responda como foi, sem pressa.
  Nada sai do seu aparelho.</p>
  <div class="progresso" aria-hidden="true">${progresso}</div>
  <form id="form-verificar">${corpo}
    <div class="acoes">
      ${estado.passo > 1 ? '<button type="button" class="botao secundario" id="voltar">Voltar</button>' : ''}
      ${estado.passo < TOTAL_PASSOS
        ? '<button type="submit" class="botao">Continuar</button>'
        : '<button type="submit" class="botao perigo">Ver o veredito</button>'}
    </div>
  </form>`;
  document.getElementById('voltar')?.addEventListener('click', () => {
    lerFormulario();
    estado.passo -= 1;
    telaVerificar();
  });
  document.getElementById('form-verificar').addEventListener('submit', (evento) => {
    evento.preventDefault();
    lerFormulario();
    if (estado.passo === 1 && (!estado.respostas.canal || !estado.respostas.quemDiz)) {
      toast('Marque como chegou e quem a pessoa diz ser para continuar.');
      return;
    }
    if (estado.passo < TOTAL_PASSOS) {
      estado.passo += 1;
      telaVerificar();
      window.scrollTo({ top: 0 });
    } else {
      estado.casoAtual = null;
      location.hash = '#veredito';
    }
  });
}

function lerFormulario() {
  const form = document.getElementById('form-verificar');
  if (!form) return;
  const dados = new FormData(form);
  const r = estado.respostas;
  if (dados.has('canal')) r.canal = dados.get('canal');
  if (dados.has('quemDiz')) r.quemDiz = dados.get('quemDiz');
  if (form.querySelector('[name="pedidos"]')) r.pedidos = dados.getAll('pedidos');
  if (form.querySelector('[name="jaPagou"]')) r.jaPagou = dados.has('jaPagou');
  if (form.querySelector('[name="jaPassouSenha"]')) r.jaPassouSenha = dados.has('jaPassouSenha');
  if (form.querySelector('[name="sinais"]')) r.sinais = dados.getAll('sinais');
  if (dados.has('ligouNumeroAntigo')) r.ligouNumeroAntigo = dados.get('ligouNumeroAntigo');
  if (dados.has('oab')) r.oab = dados.get('oab');
  if (dados.has('audienciaOficial')) r.audienciaOficial = dados.get('audienciaOficial');
}

/* ------------------------------- Veredito ----------------------------- */

function telaVeredito() {
  const v = avaliar(estado.respostas);
  const carimbo = v.nivel === 'golpe-quase-certo' || v.nivel === 'alto-risco'
    ? 'Não pague' : v.nivel === 'suspeito' ? 'Pare e confira' : 'Confira pelo número antigo';
  app.innerHTML = `
  <section class="veredito ${esc(v.nivel)}">
    <span class="carimbo">${esc(carimbo)}</span>
    <h2>${esc(v.titulo)}</h2>
    <p>${esc(v.resumo)}</p>
    ${v.regrasDuras.length ? `<h3>Por que é golpe</h3><ul class="razoes">
      ${v.regrasDuras.map((t) => `<li><strong>${esc(t)}</strong></li>`).join('')}</ul>` : ''}
    ${v.razoes.length ? `<h3>Sinais que você marcou, explicados</h3><ul class="razoes">
      ${v.razoes.map((razao) => `<li>${esc(razao.texto)}</li>`).join('')}</ul>` : ''}
    ${v.tranquilizadores.length ? `<h3>O que tranquiliza (mas não apaga pedido de Pix/senha)</h3>
      <ul class="razoes">${v.tranquilizadores.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${v.conferenciasPendentes.length ? `<h3>Conferências que faltam fazer</h3>
      <ul class="razoes">${v.conferenciasPendentes.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
  </section>

  <section class="cartao espaco-topo">
    <h2>O que fazer agora, nesta ordem</h2>
    <ol class="roteiro">${v.roteiro.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
    <h3>Mensagem pronta para o escritório (no número antigo)</h3>
    <p class="mensagem-pronta" id="mensagem-escritorio">${esc(MENSAGEM_ESCRITORIO)}</p>
    <div class="acoes">
      <button type="button" class="botao secundario" id="copiar-mensagem">Copiar mensagem</button>
      <a class="botao" href="#evidencias">Registrar evidências</a>
      <button type="button" class="botao secundario" id="salvar-caso">Salvar este caso</button>
      <button type="button" class="botao secundario" id="recomecar">Nova verificação</button>
    </div>
    <p class="muted">${esc(AVISO_SIMULACAO)}</p>
  </section>`;
  document.getElementById('copiar-mensagem').addEventListener('click', () =>
    copiar(MENSAGEM_ESCRITORIO, 'Mensagem copiada, cole no número antigo do escritório.'));
  document.getElementById('salvar-caso').addEventListener('click', () => {
    const caso = estado.casoAtual ?? criarCaso(estado.respostas, estado.evidencias);
    const salvo = salvarCaso(caso);
    if (salvo) {
      estado.casoAtual = salvo;
      toast('Caso salvo neste aparelho.');
    } else {
      toast('Não consegui salvar (armazenamento indisponível).');
    }
  });
  document.getElementById('recomecar').addEventListener('click', () => {
    estado.respostas = respostasVazias();
    estado.passo = 1;
    estado.evidencias = {};
    estado.casoAtual = null;
    location.hash = '#verificar';
  });
}

/* ------------------------------ Evidências ---------------------------- */

function telaEvidencias() {
  const e = estado.evidencias;
  app.innerHTML = `
  <h1>Registro de evidências</h1>
  <p>Preencha o que você tiver, é o registro que o banco, a delegacia e o advogado de verdade
  vão pedir. Fica só neste aparelho; você exporta quando quiser.</p>
  <form id="form-evidencias">
    <label class="campo">Quando o contato chegou?
      <input type="datetime-local" name="quandoLocal" value="${esc(e.quandoLocal ?? '')}"></label>
    <label class="campo">Número que chamou (com DDD)
      <input type="tel" name="numeroQueChamou" inputmode="tel" autocomplete="off"
        placeholder="(31) 99999-0000" value="${esc(e.numeroQueChamou ?? '')}"></label>
    <label class="campo">Nome que a pessoa usou
      <input type="text" name="nomeUsado" maxlength="500" autocomplete="off"
        value="${esc(e.nomeUsado ?? '')}"></label>
    <label class="campo">Número da OAB que informaram (se informaram)
      <input type="text" name="oabInformada" maxlength="30" autocomplete="off"
        placeholder="123456/SP" value="${esc(e.oabInformada ?? '')}"></label>
    <label class="campo">Valor que pediram (R$)
      <input type="text" name="valorPedido" inputmode="decimal" autocomplete="off"
        placeholder="850,00" value="${esc(e.valorPedido ?? '')}"></label>
    <label class="campo">Chave Pix que pediram (registre para o boletim, não pague)
      <input type="text" name="chavePixPedida" maxlength="500" autocomplete="off"
        value="${esc(e.chavePixPedida ?? '')}"></label>
    <label class="campo">Resumo do que aconteceu, com suas palavras
      <textarea name="resumo" rows="5" maxlength="2000"
        placeholder="Ex.: chegou WhatsApp dizendo que meu processo trabalhista foi liberado e pedindo Pix de custas até hoje…">${esc(e.resumo ?? '')}</textarea></label>
    <fieldset><legend>O que você já guardou?</legend>
      <label class="opcao"><input type="checkbox" name="printsGuardados" ${e.printsGuardados ? 'checked' : ''}>
        <span>Prints da conversa, com o número visível</span></label>
      <label class="opcao"><input type="checkbox" name="audiosGuardados" ${e.audiosGuardados ? 'checked' : ''}>
        <span>Áudios/vídeos que mandaram</span></label>
      <label class="opcao"><input type="checkbox" name="comprovanteGuardado" ${e.comprovanteGuardado ? 'checked' : ''}>
        <span>Comprovante de pagamento (se já pagou)</span></label>
    </fieldset>
    <div class="acoes">
      <button type="submit" class="botao">Salvar e gerar o registro</button>
      <a class="botao secundario" href="#veredito">Voltar ao veredito</a>
    </div>
  </form>
  <div id="registro-gerado"></div>`;
  document.getElementById('form-evidencias').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = new FormData(evento.target);
    estado.evidencias = {
      quandoLocal: dados.get('quandoLocal') || '',
      numeroQueChamou: dados.get('numeroQueChamou') || '',
      nomeUsado: dados.get('nomeUsado') || '',
      oabInformada: dados.get('oabInformada') || '',
      valorPedido: dados.get('valorPedido') || '',
      chavePixPedida: dados.get('chavePixPedida') || '',
      resumo: dados.get('resumo') || '',
      printsGuardados: dados.has('printsGuardados'),
      audiosGuardados: dados.has('audiosGuardados'),
      comprovanteGuardado: dados.has('comprovanteGuardado'),
    };
    const caso = criarCaso(estado.respostas, estado.evidencias);
    const salvo = salvarCaso(caso);
    estado.casoAtual = salvo ?? caso;
    const texto = textoEvidencias(estado.casoAtual);
    const destino = document.getElementById('registro-gerado');
    destino.innerHTML = `
      <section class="cartao espaco-topo">
        <h2>Registro gerado ${salvo ? 'e salvo neste aparelho' : '(não foi possível salvar: baixe agora)'}</h2>
        <pre class="evidencias" id="texto-evidencias">${esc(texto)}</pre>
        <div class="acoes">
          <button type="button" class="botao" id="baixar-evidencias">Baixar o registro (.txt)</button>
          <button type="button" class="botao secundario" id="copiar-evidencias">Copiar o registro</button>
          <a class="botao secundario" href="#salvos">Ver casos salvos</a>
        </div>
      </section>`;
    document.getElementById('baixar-evidencias').addEventListener('click', () =>
      baixar(nomeArquivoEvidencias(estado.casoAtual), texto));
    document.getElementById('copiar-evidencias').addEventListener('click', () =>
      copiar(texto, 'Registro copiado.'));
    destino.scrollIntoView({ behavior: 'smooth' });
  });
}

/* -------------------------------- Salvos ------------------------------ */

function telaSalvos() {
  const casos = listarCasos();
  app.innerHTML = `
  <h1>Casos salvos neste aparelho</h1>
  <p class="muted">Nada aqui sai do seu aparelho. Exporte para guardar cópia ou levar ao banco/delegacia.</p>
  ${casos.length === 0 ? '<p>Nenhum caso salvo ainda. <a href="#verificar">Fazer uma verificação</a></p>' : ''}
  <div id="lista-casos">
  ${casos.map((caso) => {
    const v = avaliar(caso.respostas);
    const e = caso.evidencias;
    return `<article class="cartao caso-salvo espaco-caso">
      <div>
        <h3>${esc(v.titulo)}</h3>
        <p class="muted">Registrado em ${esc(formatarDataHora(caso.criadoEm))}
        ${e.numeroQueChamou ? `· número que chamou: ${esc(e.numeroQueChamou)}` : ''}
        ${e.valorPedidoCentavos != null ? `· pediram ${esc(formatarReais(e.valorPedidoCentavos))}` : ''}</p>
        ${e.resumo ? `<p>${esc(e.resumo)}</p>` : ''}
        <div class="acoes">
          <button type="button" class="botao secundario" data-baixar="${esc(caso.id)}">Baixar evidências</button>
          <button type="button" class="botao secundario" data-apagar="${esc(caso.id)}">Apagar</button>
        </div>
      </div>
    </article>`;
  }).join('')}
  </div>
  <section class="cartao">
    <h2>Cópia de segurança</h2>
    <div class="acoes">
      <button type="button" class="botao secundario" id="exportar" ${casos.length ? '' : 'disabled'}>Exportar todos (JSON)</button>
      <label class="botao secundario" for="importar">Importar JSON</label>
      <input type="file" id="importar" accept="application/json,.json" hidden>
    </div>
  </section>`;
  app.querySelectorAll('[data-baixar]').forEach((botao) => botao.addEventListener('click', () => {
    const caso = listarCasos().find((c) => c.id === botao.dataset.baixar);
    if (caso) baixar(nomeArquivoEvidencias(caso), textoEvidencias(caso));
  }));
  app.querySelectorAll('[data-apagar]').forEach((botao) => botao.addEventListener('click', () => {
    removerCaso(botao.dataset.apagar);
    toast('Caso apagado deste aparelho.');
    telaSalvos();
  }));
  document.getElementById('exportar')?.addEventListener('click', () =>
    baixar('processo-sem-pix-casos.json', exportarJSON(listarCasos()), 'application/json'));
  document.getElementById('importar')?.addEventListener('change', async (evento) => {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    const importados = importarJSON(await arquivo.text());
    importados.forEach((caso) => salvarCaso(caso));
    toast(importados.length ? `${importados.length} caso(s) importado(s).` : 'Arquivo não reconhecido, nada importado.');
    telaSalvos();
  });
}

/* -------------------------------- Fontes ------------------------------ */

function telaFontes() {
  app.innerHTML = `
  <h1>Fontes e como conferir de verdade</h1>
  <p class="regra-ouro">${esc(REGRA_DE_OURO)}</p>
  <div class="grade">
    ${FONTES.map((fonte) => `<article class="cartao">
      <h3>${esc(fonte.rotulo)}</h3><p>${esc(fonte.fato)}</p>
      <p class="muted">Fonte/data: ${esc(fonte.data)}</p></article>`).join('')}
  </div>
  <section class="cartao">
    <h2>As três conferências que desmontam o golpe</h2>
    <ol class="roteiro">
      <li><strong>Número antigo:</strong> ligue você mesmo para o número do advogado/escritório que
      você já tinha salvo antes da mensagem. Nunca confirme no número que chamou.</li>
      <li><strong>OAB:</strong> confira nome e número no
      <a href="https://cna.oab.org.br/" target="_blank" rel="noopener noreferrer">Cadastro Nacional dos Advogados</a>
      e compare o telefone do cadastro, golpista cita o número verdadeiro do advogado.</li>
      <li><strong>Audiência só no canal oficial:</strong> a audiência de verdade está na intimação e
      no canal informado no processo. Link de “audiência” mandado por mensagem, pedindo Pix, senha
      ou biometria, é a variante alertada pela DPU em 11/12/2026.</li>
    </ol>
    <p>E lembre: foto, logo, dados corretos do processo e até a voz igual não provam identidade, foto e logo são públicos, dados vazam e voz é clonada com segundos de áudio.</p>
    <div class="acoes"><a class="botao perigo" href="#verificar">Verificar uma mensagem</a></div>
    <p class="muted">${esc(AVISO_SIMULACAO)}</p>
  </section>`;
}

/* -------------------------------- Rotas ------------------------------- */

function navegar() {
  const rota = location.hash.replace('#', '') || '/';
  // ESP-16 (WCAG 2.4.2): titulo proprio por tela, sem dado de processo
  // nem de pessoa; a aba nunca entrega o que foi verificado.
  document.title = {
    '/': 'Processo Sem Pix: confira antes de pagar',
    verificar: 'Verificar uma mensagem | Processo Sem Pix',
    veredito: 'Veredito da conferência | Processo Sem Pix',
    evidencias: 'Evidências e sinais do golpe | Processo Sem Pix',
    salvos: 'Verificações salvas | Processo Sem Pix',
    fontes: 'Fontes oficiais | Processo Sem Pix',
  }[rota] ?? 'Processo Sem Pix: confira antes de pagar';
  if (rota === '/') telaInicio();
  else if (rota === 'verificar') telaVerificar();
  else if (rota === 'veredito') telaVeredito();
  else if (rota === 'evidencias') telaEvidencias();
  else if (rota === 'salvos') telaSalvos();
  else if (rota === 'fontes') telaFontes();
  else telaInicio();
  window.scrollTo({ top: 0 });
}

window.addEventListener('hashchange', navegar);

const selo = document.getElementById('selo-rede');
function atualizarSelo() {
  selo.textContent = navigator.onLine ? 'Online, funciona offline também' : 'Offline, funcionando';
}
window.addEventListener('online', atualizarSelo);
window.addEventListener('offline', atualizarSelo);
atualizarSelo();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Sem service worker o app continua funcionando online; o selo
    // de offline é conforto, não requisito — e console fica limpo.
  });
}

navegar();
