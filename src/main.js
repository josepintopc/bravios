// Telas do jogo e a ligação entre mapa e batalha.
import { COM_ARTE } from '../arte/sprites/lista.js';
import { BASES, CRIATURAS, INICIAIS } from './dados/criaturas.js';
import { DUELOS, timeDe } from './dados/duelos.js';
import { ABERTURA } from './dados/historia.js';
import { MAPAS } from './dados/mapas/index.js';
import { criarBravio } from './batalha/regras.js';
import { abrirBatalha } from './batalha/tela.js';
import { abrirMapa } from './mapa/tela.js';
import { novoJogo } from './mapa/mundo.js';
import { htmlAjustes, ligarAjustes } from './ajustes.js';
import { janela, perguntar } from './decisoes.js';
import { etiqueta, nomeDe, sprite } from './dom.js';
import { abrirCapa } from './efeitos/capa.js';
import { acordarNaVolta, cacosDaVitoria, cacosDoDuelo, receber } from './partida.js';
import { apagar, carregar, salvar } from './salvar.js';
import { musica, som } from './som.js';

const tela = document.getElementById('tela');
let jogo = null, quando = 0; // a partida em andamento e a hora em que foi salva
const guardar = () => { const ok = !!jogo && salvar(jogo); if (ok) quando = Date.now(); return ok; };

// Quem toca na tela ganha o direcional, mesmo que o aparelho não se declare como tela de toque
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.documentElement.classList.add('toque'); }, true);

/* ---------- início ---------- */
function inicio() {
  musica('inicio');
  if (!jogo) { const r = carregar(); if (r) { jogo = r.jogo; quando = r.quando; } }
  tela.innerHTML = `<div class="inicio abertura"><div class="capa"><h1 aria-label="Bravios">${[...'Bravios'].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}</h1><p>O que é esquecido por muito tempo desperta.</p></div>
    <nav class="cardapio">${jogo ? '<button class="vai" data-ir="seguir">Continuar</button><button data-ir="novo">Recomeçar</button>' : '<button class="vai" data-ir="novo">Começar</button>'}<button data-ir="treino">Treino de batalha</button><button data-ir="ajustes">Ajustes</button></nav>
    ${jogo ? `<p class="resumo">${MAPAS[jogo.lugar.mapa].nome}. ${jogo.time.length ? jogo.time.map(b => `${nomeDe(b)} nível ${b.nivel}`).join(', ') : 'Sem bravio ainda'}. ${quando ? `Salvo em ${new Date(quando).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.` : ''}</p>` : '<p class="resumo">A partida fica salva neste aparelho.</p>'}<p class="rodape"><a href="arte/galeria.html">Galeria de arte</a> <a href="privacidade.html">Privacidade</a></p></div>`;
  abrirCapa(tela.querySelector('.capa'), INICIAIS);
}
tela.addEventListener('click', async e => { const ir = e.target.closest('[data-ir]')?.dataset.ir; if (!ir) return; som('toque'); if (ir === 'novo') { if (jogo?.time.length && !await perguntar('Recomeçar do zero?', 'A partida salva neste navegador será apagada, com todos os seus bravios. Isso não tem volta.', 'Apagar e recomeçar', 'Cancelar')) return; apagar(); jogo = novoJogo(); explorar([['', ABERTURA]]); } if (ir === 'seguir') explorar(); if (ir === 'treino') treino(); if (ir === 'ajustes') janela(`<h2>Ajustes</h2>${htmlAjustes()}<button class="vai" data-v="ok">Pronto</button>`, { aoAbrir: ligarAjustes }); if (ir === 'inicio') inicio(); });

/* ---------- mapa e encontros ---------- */
const explorar = (recados = []) => abrirMapa(tela, jogo, { aoLutar: encontrar, aoDuelar: duelar, aoSair: inicio, salvar: guardar, recados });
const conta = k => { jogo.sinais[k] = (jogo.sinais[k] || 0) + 1; };
const ganhar = n => { jogo.cacos += n; conta('vitorias'); return [`Você juntou ${n} cacos.`]; };
const cair = () => { acordarNaVolta(jogo); return ['', [{ posto: 'Você acorda no posto de descanso. Trouxeram você e cuidaram do seu time.', olaria: 'Você acorda na olaria, com cheiro de caldo. O time já está de pé.' }[jogo.lugar.mapa] || 'Você acorda na praça da Vila Candeia. Alguém trouxe você e cuidou do seu time.']]; };
function duelar(id, mapa) {
  const d = DUELOS[id], time = timeDe(id, jogo);
  abrirBatalha(tela, { time: jogo.time, rivais: time.map(([e, n]) => criarBravio(e, n, { rara: false })), selvagem: false, rival: d.nome, visual: d.visual, esperto: d.esperto, mestre: !!d.mestre, cenario: d.cenario || mapa.cenario, mochila: jogo.mochila, noMapa: true,
    premio: () => { jogo.sinais['venceu_' + id] = true; if (id === 'quiteria') jogo.sinais.espatula = true; return ganhar(cacosDoDuelo(time, d.mestre)); }, // vale já: fechar a página não desfaz a vitória
    aoSair: fase => explorar(fase === 'derrota' ? [cair()] : d.vitoria.length ? [[d.nome, d.vitoria]] : []) });
}
function encontrar(e, mapa) {
  abrirBatalha(tela, { time: jogo.time, rivais: [criarBravio(e.id, e.nivel)], selvagem: true, cenario: mapa.cenario, mochila: jogo.mochila, noMapa: true, premio: r => ganhar(cacosDaVitoria(r)), aoSair: (fase, solto) => {
    const recados = [];
    if (fase === 'vinculo') { const n = nomeDe(solto); conta('vinculos'); recados.push(['', [{ time: `${n} agora faz parte do seu time.`, quintal: `Seu time está cheio. ${n} vai esperar no quintal do posto de descanso.`, cheio: `O time e o quintal estão cheios. ${n} leva a Fita e volta para a trilha.` }[receber(jogo, solto)]]]); }
    if (fase === 'derrota') recados.push(cair());
    explorar(recados);
  } });
}

/* ---------- treino de batalha ---------- */
const op = { inicial: 'moringuim', nivel: 5, contra: 'solto' }, sorteia = l => l[Math.floor(Math.random() * l.length)];
const forma = (id, nivel) => { let c = CRIATURAS[id]; while (c.evolui && nivel >= c.evolui.nivel) c = CRIATURAS[c.evolui.para]; return c.id; };
const mistura = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const daVez = nivel => BASES.map(id => forma(id, nivel)).filter(id => COM_ARTE.includes(id));
function treino() {
  musica('inicio');
  const lista = INICIAIS.map(id => forma(id, op.nivel));
  tela.innerHTML = `<div class="inicio" data-treino><header><h1>Treino</h1><p>Lutas soltas, que não mexem na sua partida.</p></header>
    <section class="bloco"><h2>Seu bravio</h2><div class="trio">${INICIAIS.map((id, i) => { const c = CRIATURAS[lista[i]]; return `<button data-inicial="${id}" aria-pressed="${op.inicial === id}"><img src="${sprite(c.id)}" alt="" width="128" height="112"><strong>${c.nome}</strong>${etiqueta(c.tipo)}</button>`; }).join('')}</div><p>${CRIATURAS[forma(op.inicial, op.nivel)].nota}</p></section>
    <section class="bloco"><h2>Nível</h2><div class="fila">${[5, 8, 12, 17, 20].map(n => `<button data-nivel="${n}" aria-pressed="${op.nivel === n}">${n}</button>`).join('')}</div>
    <h2>Contra</h2><div class="fila"><button data-contra="solto" aria-pressed="${op.contra === 'solto'}">Bravio solto</button><button data-contra="rival" aria-pressed="${op.contra === 'rival'}">Rondeiro rival, 3 contra 3</button></div>
    <button class="vai" data-vai>Lutar</button><button data-ir="inicio">Voltar</button></section></div>`;
}
tela.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !tela.querySelector('[data-treino]')) return; const d = b.dataset; if (d.ir) return; som('toque');
  if (d.inicial) op.inicial = d.inicial; if (d.nivel) op.nivel = +d.nivel; if (d.contra) op.contra = d.contra;
  if ('vai' in d) return lutar(); treino(); tela.querySelector(Object.entries(d).map(([k, v]) => `[data-${k}="${v}"]`).join(''))?.focus();
});
function lutar() {
  const n = op.nivel, meu = criarBravio(forma(op.inicial, n), n), solto = op.contra === 'solto', outros = mistura(daVez(n).filter(id => id !== meu.especie));
  const time = solto ? [meu, criarBravio(sorteia(outros), n)] : [meu, ...outros.slice(0, 2).map(id => criarBravio(id, n))];
  const rivais = solto ? [criarBravio(sorteia(outros), Math.max(2, n - 1))] : mistura(daVez(n)).slice(0, 3).map(id => criarBravio(id, n));
  abrirBatalha(tela, { time, rivais, selvagem: solto, rival: solto ? '' : 'Tonho', cenario: sorteia(['campo', 'mata', 'gruta', 'vila']), mochila: { fruta: 4, fita: 5, cha: 2 }, aoSair: treino, deNovo: lutar });
}
inicio();
if (location.hash === '#teste') globalThis.partidaDeTeste = () => jogo; // deixa um roteiro de teste ver onde o jogador está

/* ---------- fora do localhost ---------- */
// No site, o jogo se guarda no aparelho e abre sem internet. No app Android os arquivos já vêm dentro dele.
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'appassets.androidplatform.net') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
// O botão Voltar do Android pergunta aqui o que fazer. true: o jogo já usou o gesto. false: pode sair do app.
globalThis.voltarDoAndroid = () => {
  const d = [...document.querySelectorAll('dialog[open]')].at(-1); if (d) { const b = d.querySelector('[data-fechar]'); if (b) b.click(); else if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); return true; }
  if (tela.querySelector('.explorar')) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true })); return true; }
  if (tela.querySelector('.batalha')) { tela.querySelector('[data-volta]')?.click(); return true; } // sair no meio da luta, só pelo botão do jogo
  if (tela.querySelector('[data-treino]')) { inicio(); return true; }
  return false;
};
