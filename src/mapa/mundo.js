// Regras de andar pelo mundo, sem nada de tela.
import { DUELOS, venceu } from '../dados/duelos.js';
import { INICIO, MAPAS } from '../dados/mapas/index.js';

export const DIRS = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] };
export const OPOSTA = { cima: 'baixo', baixo: 'cima', esquerda: 'direita', direita: 'esquerda' };
export const SOLIDOS = new Set('#oclsH~%ivWMEFBP');
export const PASSOS_DE_PAZ = 4; // passos sem encontro depois de uma luta ou de entrar numa área

export const novoJogo = () => ({ time: [], quintal: [], mochila: {}, cacos: 0, lugar: { ...INICIO }, volta: { ...INICIO }, paz: PASSOS_DE_PAZ, sinais: {} });
export const bloco = (m, x, y) => m.grade[y]?.[x] ?? '';
export const saidaEm = (m, x, y) => m.saidas.find(s => s.x === x && s.y === y);
export const trancada = (m, x, y) => m.trancadas?.find(t => t.x === x && t.y === y);

// O chão deixa pisar? Não olha quem está em cima.
export function pisavel(m, x, y) { const b = bloco(m, x, y); return !!b && !SOLIDOS.has(b) && !trancada(m, x, y); }
export const livre = (m, x, y, gente = []) => pisavel(m, x, y) && !gente.some(g => g.x === x && g.y === y);
export const temEncontro = (m, x, y) => !!m.encontros && bloco(m, x, y) === (m.chao === 'gruta' ? '_' : '"');

export function sortear(m, rng = Math.random) {
  const l = m.encontros.lista; let n = rng() * l.reduce((s, e) => s + e.peso, 0);
  const e = l.find(x => (n -= x.peso) < 0) || l.at(-1), [a, b] = e.niveis;
  return { id: e.id, nivel: a + Math.floor(rng() * (b - a + 1)) };
}

// Dá um passo. Muda o lugar do jogador e devolve o que aconteceu.
export function passo(j, dir, gente = [], rng = Math.random) {
  const m = MAPAS[j.lugar.mapa], [dx, dy] = DIRS[dir], x = j.lugar.x + dx, y = j.lugar.y + dy;
  j.lugar.dir = dir;
  if (!livre(m, x, y, gente)) return { moveu: false };
  const s = saidaEm(m, x, y);
  if (s?.exige === 'bravio' && !j.time.length) return { moveu: false, recado: m.recado };
  j.lugar.x = x; j.lugar.y = y;
  if (s) return { moveu: true, saida: s };
  if (!temEncontro(m, x, y) || !j.time.some(b => b.vida > 0)) return { moveu: true };
  if (j.paz > 0) { j.paz--; return { moveu: true }; }
  if (rng() >= m.encontros.chance) return { moveu: true };
  j.paz = PASSOS_DE_PAZ;
  return { moveu: true, encontro: sortear(m, rng) };
}

export function atravessar(j, s) { j.lugar = { mapa: s.para, x: s.px, y: s.py, dir: s.dir }; j.paz = Math.max(j.paz, PASSOS_DE_PAZ); }

// O que está na frente do jogador: gente, placa, porta trancada ou objeto que desperta.
export function naFrente(j, gente = []) {
  const m = MAPAS[j.lugar.mapa], [dx, dy] = DIRS[j.lugar.dir], x = j.lugar.x + dx, y = j.lugar.y + dy;
  const la = bloco(m, x, y) === 'B' ? [x + dx, y + dy] : [x, y]; // conversa por cima do balcão
  const g = gente.find(p => p.x === la[0] && p.y === la[1]); if (g) return { tipo: 'gente', gente: g };
  const p = m.placas.find(q => q.x === x && q.y === y); if (p) return { tipo: 'placa', texto: p.texto };
  const t = trancada(m, x, y); if (t) return { tipo: 'placa', texto: typeof t.texto === 'function' ? t.texto(j) : t.texto };
  const d = m.despertar?.find(q => q.x === x && q.y === y); if (d) return { tipo: 'despertar', ...d };
  return null;
}

/* ---------- gente, duelos e barreiras ---------- */
// Quem está no mapa agora. As barreiras entram na lista porque também ocupam um bloco.
export const genteDe = (m, j) => [...m.gente.filter(p => !p.aparece || p.aparece(j)), ...(m.barreiras || []).filter(b => !j.sinais['abriu_' + b.id]).map(b => ({ ...b, obstaculo: true, dir: 'baixo' }))];
const dentro = ([x, y, w, h], l) => l.x >= x && l.y >= y && l.x < x + w && l.y < y + h;

// Quem quer duelar e acabou de ver o jogador: por área, ou em linha reta até onde a vista alcança.
export function avistado(j, gente) {
  if (!j.time.some(b => b.vida > 0)) return null; const m = MAPAS[j.lugar.mapa];
  return gente.find(p => {
    if (!p.duelo || venceu(j, p.duelo) || DUELOS[p.duelo].repete) return false; if (p.area) return dentro(p.area, j.lugar); if (!p.vigia) return false;
    const [dx, dy] = DIRS[p.dir]; for (let k = 1; k <= p.vigia; k++) { const x = p.x + dx * k, y = p.y + dy * k; if (x === j.lugar.x && y === j.lugar.y) return true; if (!livre(m, x, y, gente)) return false; } return false;
  }) || null;
}
// Direções para alguém ir de onde está até encostar no jogador. [] se já está encostado, null se não dá.
export function caminhoAte(m, de, l, gente) {
  const fila = [[de.x, de.y, []]], vistos = new Set([de.x + ',' + de.y]), outros = gente.filter(p => p !== de);
  while (fila.length) { const [x, y, c] = fila.shift(); if (Math.abs(x - l.x) + Math.abs(y - l.y) === 1) return c; for (const [d, [a, b]] of Object.entries(DIRS)) { const X = x + a, Y = y + b, k = X + ',' + Y; if (vistos.has(k) || (X === l.x && Y === l.y) || saidaEm(m, X, Y) || !livre(m, X, Y, outros)) continue; vistos.add(k); fila.push([X, Y, [...c, d]]); } }
  return null;
}
export const eventoDe = (m, j) => m.eventos?.find(e => e.quando(j)) || null;
export const virarPara = (de, para) => (Math.abs(para.x - de.x) >= Math.abs(para.y - de.y) ? (para.x > de.x ? 'direita' : 'esquerda') : para.y > de.y ? 'baixo' : 'cima');
