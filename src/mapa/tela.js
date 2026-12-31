// Tela do mapa: câmera, desenho por camadas, passos e conversas. As regras de andar moram em mundo.js.
import { MEDIDAS } from '../../arte/mapa/medidas.js';
import { atributos, criarBravio } from '../batalha/regras.js';
import { CRIATURAS } from '../dados/criaturas.js';
import { DUELOS, venceu } from '../dados/duelos.js';
import { CENAS } from '../dados/historia.js';
import { ITENS } from '../dados/itens.js';
import { MAPAS } from '../dados/mapas/index.js';
import { fimDaDemo } from '../fim.js';
import { nomeDe, sprite } from '../dom.js';
import { criarEntrada } from '../entrada.js';
import { abrirPainel, barraVida } from '../menu.js';
import { dar, descansar } from '../partida.js';
import { canto, musica, som } from '../som.js';
import { criarDialogo } from './dialogo.js';
import * as M from './mundo.js';
import { acaso, B, criarVista, imagem, pecas } from './vista.js';

const PASSO = 0.2, CORRIDA = 0.12;
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function abrirMapa(tela, j, { aoLutar, aoDuelar, aoSair, salvar, recados = [] }) {
  tela.innerHTML = `<div class="explorar"><div class="topo"><span class="minis" data-time></span><span class="cacos" data-cacos></span><button data-menu-jogo>Menu</button></div>
    <div class="mundo"><canvas></canvas><canvas class="veu"></canvas><div class="lugar" hidden></div></div>
    <div class="controles"><div class="cruz"><button data-dir="cima" aria-label="Andar para cima">▲</button><button data-dir="esquerda" aria-label="Andar para a esquerda">◀</button><button data-dir="direita" aria-label="Andar para a direita">▶</button><button data-dir="baixo" aria-label="Andar para baixo">▼</button></div><button class="agir" data-agir>Falar</button></div>
    <p class="dica">Setas ou WASD andam, Shift corre, Espaço conversa, M abre o menu.</p></div>`;
  const $ = s => tela.querySelector(s), raiz = $('.explorar'), mundo = $('.mundo'), [cv, veu] = tela.querySelectorAll('canvas'), gv = veu.getContext('2d'), vista = criarVista(cv, calmo());
  const conversa = criarDialogo(mundo); let W = 440, H = 248, vivo = true, ocupado = true, m, fixas = [], gente = [], mov = null, vira = 0, passos = 0, bate = 0, raf = 0, tempo = 0, placaT = 0, alerta = null;
  const entrada = criarEntrada({ controles: $('.controles'), aoAgir: () => { if (conversa.aberto()) conversa.avancar(); else if (!ocupado && !mov) interagir(); } });

  const medir = () => { const w = mundo.clientWidth, h = mundo.clientHeight, z = Math.max(1, Math.round(w / 520)); W = Math.max(1, Math.ceil(w / z)); H = Math.max(1, Math.ceil(h / z)); for (const c of [cv, veu]) { c.width = W; c.height = H; } for (const c of [cv, veu]) { c.style.width = W * z + 'px'; c.style.height = H * z + 'px'; } vista.medir(W, H); };
  const olho = new ResizeObserver(medir); olho.observe(mundo); medir();
  const placar = () => { $('[data-time]').innerHTML = j.time.map(b => `<span class="mini ${b.vida ? '' : 'caido'}" title="${nomeDe(b)}, nível ${b.nivel}, ${b.vida} de ${atributos(b).vida} de vida"><img src="${sprite(b.especie, 'frente', b.rara)}" alt="${nomeDe(b)}" width="64" height="56">${barraVida(b)}</span>`).join('') || 'Sem bravio ainda'; $('[data-cacos]').textContent = `${j.cacos} ${j.cacos === 1 ? 'caco' : 'cacos'}`; };
  async function painel(tela) { ocupado = true; entrada.solta(); const r = await abrirPainel(j, { tela, salvar }); if (!vivo) return; placar(); entrada.solta(); if (r === 'inicio') return fechar(aoSair); ocupado = false; }

  const tema = () => musica(m.musica, { semCanto: !j.sinais.cantos }); // a melodia da vila só volta com os cantos
  async function entrarNo(id) {
    m = MAPAS[id]; tema(); vista.trocar(); fixas = pecas(m, j.sinais.cantos); gente = M.genteDe(m, j).map(p => ({ ...p, casa: [p.x, p.y], ox: p.x, oy: p.y, t: 1, espera: 1 + Math.random() * 3 }));
    const l = [imagem('chao-' + id), imagem('gente-aprendiz'), ...new Set(fixas.map(f => imagem(f.img))), ...gente.map(p => imagem(p.obstaculo ? p.img : 'gente-' + p.visual)), imagem('caco'), ...(m.despertar || []).map(d => imagem(d.icone))]; await Promise.all(l.map(i => i.decode().catch(() => {})));
    const p = $('.lugar'); if (!p) return; p.textContent = m.nome; p.hidden = false; clearTimeout(placaT); placaT = setTimeout(() => { p.hidden = true; }, 2200);
  }

  /* ---------- véu: tampa e destampa a tela ---------- */
  const FITAS = ['#f0587c', '#f0b428', '#3c78b8', '#2f8f6c'];
  const cobrir = (abre, estilo = 'passagem') => new Promise(ok => {
    const dur = calmo() ? 1 : estilo === 'luta' ? 620 : 300, t0 = performance.now();
    const pinta = () => { const k = Math.min(1, (performance.now() - t0) / dur), f = abre ? 1 - k : k; gv.clearRect(0, 0, W, H);
      if (estilo === 'luta') { const n = 8, a = Math.ceil(H / n); for (let i = 0; i < n; i++) { const w = Math.round(W * Math.max(0, Math.min(1, f * 1.7 - i * 0.09))); gv.fillStyle = FITAS[i % 4]; gv.fillRect(i % 2 ? W - w : 0, i * a, w, a); gv.fillStyle = '#1f2a3c'; const v = Math.round(W * Math.max(0, Math.min(1, f * 1.7 - 0.5 - i * 0.03))); gv.fillRect(i % 2 ? W - v : 0, i * a, v, a); } }
      else { gv.fillStyle = '#1f1a24'; for (let y = 0; y < H; y += 20) for (let x = 0; x < W; x += 20) { const q = Math.max(0, Math.min(1, f * 1.8 - (x / W + y / H) * 0.4 - acaso(x, y, 4) * 0.12)); if (q > 0) { const t = Math.ceil(q * 11); gv.fillRect(x + 10 - t, y + 10 - t, t * 2, t * 2); } } }
      if (k < 1 && vivo) setTimeout(pinta, 16); else ok(); }; pinta();
  });

  /* ---------- conversar ---------- */
  const falar = async (nome, linhas, op = {}) => { ocupado = true; entrada.solta(); const quem = nome && (gente.find(p => p.nome === nome)?.visual || Object.values(DUELOS).find(d => d.nome === nome)?.visual || { Alzira: 'alzira' }[nome]), r = await conversa.falar(nome, linhas, { retrato: quem, ...op }); if (vivo) { ocupado = false; entrada.solta(); mundo.focus?.(); } return r; };
  async function repousar(p) {
    const sim = await falar(p.nome, ['Quer deitar um pouco? Cuido do seu time enquanto isso.'], { opcoes: [['Descansar', true], ['Agora não', false]] }); if (!sim || !vivo) return;
    ocupado = true; await cobrir(false); if (!vivo) return; descansar(j); som('cura'); placar(); salvar(); await new Promise(ok => setTimeout(ok, 700)); if (!vivo) return; await cobrir(true); await falar(p.nome, ['Pronto, todo mundo de pé. Se a trilha apertar, é aqui que você acorda.']);
  }
  const espera = ms => new Promise(ok => setTimeout(ok, ms));
  /* ---------- duelos ---------- */
  async function desafiar(p, vemAndando) {
    ocupado = true; entrada.solta(); const d = DUELOS[p.duelo];
    if (vemAndando) {
      alerta = p; som('aura'); musica(null); await espera(650); alerta = null; if (!vivo) return;
      for (const dir of M.caminhoAte(m, p, j.lugar, gente) || []) { const [a, b] = M.DIRS[dir]; Object.assign(p, { dir, ox: p.x, oy: p.y, x: p.x + a, y: p.y + b, t: 0 }); while (p.t < 1 && vivo) await espera(30); p.ox = p.x; p.oy = p.y; if (!vivo) return; }
    }
    p.dir = M.virarPara(p, j.lugar); j.lugar.dir = M.virarPara(j.lugar, p);
    await falar(d.nome, d.desafio); if (!vivo) return; if (!j.time.some(b => b.vida > 0)) return falar(d.nome, ['Mas o seu time precisa descansar primeiro.']);
    if (d.pergunta && !await falar(d.nome, [d.pergunta[0]], { opcoes: [[d.pergunta[1], true], [d.pergunta[2], false]] })) return tema();
    if (!vivo) return; ocupado = true; som('aura'); await cobrir(false, 'luta'); if (vivo) fechar(() => aoDuelar(p.duelo, m));
  }
  /* ---------- cenas da história ---------- */
  const cantar = (x, y, n) => { canto(); vista.notas(x * B + 16, y * B - 14, n); };
  const cena = {
    j, som, salvar, esperar: espera, cantar,
    async falar(...a) { if (!vivo) return; await falar(...a); ocupado = true; },
    curar() { descansar(j); som('cura'); placar(); }, some(id) { gente = gente.filter(p => p.id !== id); },
    async quebrarPotes() { musica(null); const l = fixas.filter(o => o.img === 'potecanto').sort((a, b) => a.x - b.x); for (const [i, o] of l.entries()) { if (!vivo) return; const [w, h] = MEDIDAS.caco, pe = o.y + o.h; Object.assign(o, { img: 'caco', w, h, y: pe - h }); if (i % 3 === 0) som('racha'); vista.quebrar({ x: o.x, y: pe - 48 }); vista.notas(o.x + 18, o.y, 3, { atraso: 0.35 }); await espera(130); } canto(); await espera(900); },
    async viajar(l) { if (!vivo) return; await cobrir(false); if (!vivo) return; j.lugar = l; salvar(); await entrarNo(l.mapa); if (vivo) await cobrir(true); },
    async fim() { if (vivo) { som('fanfarra'); await fimDaDemo(j); } },
  };
  async function acontecer() { // cenas que começam ao chegar num lugar, uma depois da outra
    for (let n = 0; n < 5 && vivo; n++) { const e = M.eventoDe(m, j); if (!e) return; ocupado = true; entrada.solta(); await espera(350); if (vivo) await CENAS[e.cena](cena); if (!vivo) return; ocupado = false; placar(); }
  }
  async function interagir() {
    const a = M.naFrente(j, gente); if (!a) return; som('toque');
    if (a.tipo === 'placa') return falar('', [a.texto]);
    if (a.tipo === 'gente' && a.gente.obstaculo) {
      const p = a.gente; await falar('', [p.texto]); if (!vivo || !j.sinais[p.exige] || !await falar('', [p.usar], { opcoes: [['Usar', true], ['Deixar', false]] }) || !vivo) return;
      som('racha'); gente = gente.filter(q => q !== p); j.sinais['abriu_' + p.id] = true; salvar(); return falar('', ['A parede cede. Um corredor desce no escuro, e o zumbido aumenta.']);
    }
    if (a.tipo === 'gente') { const p = a.gente; if (p.t < 1) return; p.dir = M.OPOSTA[j.lugar.dir]; p.espera = 3;
      if (p.duelo && (!venceu(j, p.duelo) || DUELOS[p.duelo].repete) && !(p.id === 'quiteria' && j.sinais.cantos)) return j.time.length ? desafiar(p, false) : falar(p.nome, ['Volte quando tiver um bravio. Alzira está na casa azul.']);
      await falar(p.nome, p.fala(j)); if (!vivo) return;
      if (p.presente && j.time.length && !j.sinais['presente_' + p.id]) { const [k, n] = p.presente; dar(j, k, n); j.sinais['presente_' + p.id] = true; salvar(); som('item'); return falar('', [`Você recebeu ${n} de ${ITENS[k].nome}.`]); }
      if (!p.acao) return; if (p.acao === 'loja' || p.acao === 'quintal') return j.time.length ? painel(p.acao) : falar(p.nome, ['Volte quando tiver um bravio. Alzira está na casa azul.']); if (p.acao === 'descanso' && j.time.length) return repousar(p); }
    if (a.tipo === 'despertar') {
      const c = CRIATURAS[a.bravio], foto = sprite(c.id);
      if (j.time.length) return falar('', [j.sinais.inicial === c.id ? 'O lugar dele na bancada está vazio.' : 'Continua dormindo. Alzira vai cuidar dele.']);
      const sim = await falar('', [`${c.nome}. ${c.nota}`, `Você encosta a mão. ${c.nome} abre um olho. Quer que ele venha com você?`], { imagem: foto, opcoes: [['Sim, vem comigo', true], ['Ainda não', false]] });
      if (!sim || !vivo) return; j.time = [criarBravio(c.id, 5)]; dar(j, 'fruta', 4); dar(j, 'fita', 5); dar(j, 'cha', 2); j.sinais.inicial = c.id; placar(); salvar(); som('fanfarra');
      await falar('', [`${c.nome} acordou para você!`], { imagem: foto }); if (!vivo) return;
      const al = gente.find(p => p.id === 'alzira'); if (al) al.dir = 'esquerda';
      await falar('Alzira', ['Esse aí não acordava para ninguém. Escolheu bem, ou foi escolhido.', 'Leve frutas, fitas e chá. Fruta agrada, fita sela o vínculo, chá cura.', 'Agora siga a leste, pela Trilha do Capim. E escute.']);
    }
  }

  /* ---------- andar ---------- */
  async function chegar(r) {
    if (r.saida) { ocupado = true; som('corre'); await cobrir(false); if (!vivo) return; M.atravessar(j, r.saida); salvar(); await entrarNo(j.lugar.mapa); if (!vivo) return; await cobrir(true); ocupado = false; await acontecer(); }
    else if (r.encontro) { ocupado = true; entrada.solta(); som('aura'); await cobrir(false, 'luta'); if (vivo) fechar(() => aoLutar(r.encontro, m)); }
  }
  function jogador(dt) {
    if (mov) { mov.t += dt / mov.dur; if (mov.t < 1) return; const r = mov.r; mov = null; if (r.saida || r.encontro) return void chegar(r); const p = M.avistado(j, gente); if (p) return void desafiar(p, true); }
    if (ocupado) return; const d = entrada.direcao(); if (!d) { vira = 0; return; }
    if (d !== j.lugar.dir && !vira) { j.lugar.dir = d; if (!passos) { vira = 0.09; return; } }
    if (vira > 0) { vira -= dt; if (vira > 0) return; vira = 0; }
    const { x, y } = j.lugar, r = M.passo(j, d, gente);
    if (r.moveu) { mov = { x, y, t: 0, dur: entrada.correndo() ? CORRIDA : PASSO, r }; passos++; }
    else { passos = 0; if (r.recado) falar('', [r.recado]); else if (tempo - bate > 0.45) { bate = tempo; som('guarda'); } }
  }
  function vizinhos(dt) {
    for (const p of gente) {
      if (p.t < 1) { p.t = Math.min(1, p.t + dt / (p.duelo ? 0.22 : 0.36)); continue; } if (p.obstaculo) continue; p.ox = p.x; p.oy = p.y; if (!p.passeia || ocupado || (p.espera -= dt) > 0) continue; p.espera = 1.2 + Math.random() * 3.5;
      const d = Object.keys(M.DIRS)[Math.floor(Math.random() * 4)], x = p.x + M.DIRS[d][0], y = p.y + M.DIRS[d][1]; p.dir = d;
      if (Math.abs(x - p.casa[0]) > p.passeia || Math.abs(y - p.casa[1]) > p.passeia || (x === j.lugar.x && y === j.lugar.y) || (mov && x === mov.x && y === mov.y) || M.saidaEm(m, x, y) || !M.livre(m, x, y, gente)) continue;
      p.x = x; p.y = y; p.t = 0;
    }
  }

  let antes = performance.now();
  const quadro = agora => { if (!vivo) return; raf = requestAnimationFrame(quadro); const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000)); antes = agora; tempo += dt; jogador(dt); if (!vivo) return; if (!mov && !entrada.direcao()) passos = 0; vizinhos(dt); vista.desenhar({ m, j, fixas, gente, mov, passos, tempo, dt, alerta }); };
  const fechar = f => { vivo = false; cancelAnimationFrame(raf); conversa.fechar(); removeEventListener('keydown', atalho); document.removeEventListener('visibilitychange', sumiu); clearTimeout(placaT); olho.disconnect(); entrada.desliga(); f(); };
  const abrirMenu = () => { if (!ocupado && !mov && !conversa.aberto()) painel('menu'); };
  const atalho = e => { if ((e.code === 'KeyM' || e.code === 'Escape') && !e.repeat && !e.ctrlKey && !e.metaKey && !document.querySelector('dialog[open]')) { e.preventDefault(); abrirMenu(); } };
  const sumiu = () => { if (document.hidden && !ocupado) salvar(); };
  addEventListener('keydown', atalho); document.addEventListener('visibilitychange', sumiu);
  raiz.addEventListener('click', e => { if (e.target.closest('[data-menu-jogo]')) abrirMenu(); });

  (async () => { placar(); gv.fillStyle = '#1f1a24'; gv.fillRect(0, 0, W, H); await entrarNo(j.lugar.mapa); if (!vivo) return; antes = performance.now(); raf = requestAnimationFrame(quadro); await cobrir(true); ocupado = false; salvar(); for (const [nome, linhas] of recados) if (vivo) await falar(nome, linhas); if (vivo) await acontecer(); })();
}
