// Salvamento neste aparelho. O texto guardado leva um número de versão, e tudo é conferido ao carregar.
import { atributos, NIVEL_MAX, TIME_MAX, xpDoNivel } from './batalha/regras.js';
import { CRIATURAS } from './dados/criaturas.js';
import { GOLPES } from './dados/golpes.js';
import { ITENS, PILHA_MAX } from './dados/itens.js';
import { INICIO, MAPAS } from './dados/mapas/index.js';
import { DIRS, livre, novoJogo, PASSOS_DE_PAZ } from './mapa/mundo.js';
import { QUINTAL_MAX } from './partida.js';

export const VERSAO = 1;
const inteiro = (v, a, b, padrao = a) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : padrao);
const golpes = l => [...new Set(Array.isArray(l) ? l : [])].filter(k => Object.hasOwn(GOLPES, k));

function bravio(d) { // devolve null quando não dá para aproveitar
  if (!d || !Object.hasOwn(CRIATURAS, d.especie)) return null;
  const nivel = inteiro(d.nivel, 1, NIVEL_MAX), b = { especie: d.especie, nivel, xp: 0, golpes: golpes(d.golpes).slice(0, 4), rara: !!d.rara, vida: 0 };
  b.xp = inteiro(d.xp, xpDoNivel(nivel), nivel < NIVEL_MAX ? xpDoNivel(nivel + 1) - 1 : 1e9);
  if (!b.golpes.some(k => GOLPES[k].custo === 0)) b.golpes = ['encontrao', ...b.golpes].slice(0, 4);
  const quer = golpes(d.quer).filter(k => !b.golpes.includes(k)); if (quer.length) b.quer = quer;
  b.vida = inteiro(d.vida, 0, atributos(b).vida, atributos(b).vida); return b;
}
const lugar = d => { const m = d && Object.hasOwn(MAPAS, d.mapa) && MAPAS[d.mapa]; return m && livre(m, d.x, d.y, m.gente) && Object.hasOwn(DIRS, d.dir) ? { mapa: d.mapa, x: d.x, y: d.y, dir: d.dir } : { ...INICIO }; };

export const guardarTexto = (j, quando = Date.now()) => JSON.stringify({ versao: VERSAO, quando, jogo: j });
export function lerTexto(texto) { // { jogo, quando }, ou null se não for uma partida
  let d; try { d = JSON.parse(texto); } catch { return null; }
  if (!d || typeof d !== 'object' || !(d.versao >= 1 && d.versao <= VERSAO) || !d.jogo || typeof d.jogo !== 'object') return null; // aqui entram as conversões quando a versão mudar
  const o = d.jogo, j = novoJogo(), lista = (l, n) => (Array.isArray(l) ? l : []).map(bravio).filter(Boolean).slice(0, n);
  j.time = lista(o.time, TIME_MAX); j.quintal = lista(o.quintal, QUINTAL_MAX); j.cacos = inteiro(o.cacos, 0, 999999); j.paz = inteiro(o.paz, 0, 99, PASSOS_DE_PAZ);
  for (const k in ITENS) { const n = inteiro(o.mochila?.[k], 0, PILHA_MAX); if (n) j.mochila[k] = n; }
  j.lugar = lugar(o.lugar); j.volta = lugar(o.volta); if (o.sinais && typeof o.sinais === 'object' && !Array.isArray(o.sinais)) j.sinais = { ...o.sinais };
  if (!j.time.length && j.quintal.length) j.time.push(j.quintal.shift());
  return { jogo: j, quando: inteiro(d.quando, 0, 1e15) };
}

/* ---------- aparelho ---------- */
const chave = () => (location.hash === '#teste' ? 'bravios-teste' : 'bravios-partida'); // o roteiro de teste nunca mexe na partida de verdade
export function salvar(j) { try { localStorage.setItem(chave(), guardarTexto(j)); return true; } catch { return false; } }
export function carregar() { try { const t = localStorage.getItem(chave()); if (!t) return null; const r = lerTexto(t); if (!r) localStorage.setItem(chave() + '-estragada', t); return r; } catch { return null; } }
export function apagar() { try { localStorage.removeItem(chave()); } catch {} }
