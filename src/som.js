// Som e música. O navegador só libera áudio depois do primeiro toque ou tecla.
import { ajustar, ajustes, aoAjustar } from './ajustes.js';
import { criarTocador } from './musica/tocador.js';
import { criarSons } from './efeitos/sons.js';

let ctx = null, efeitos, musicas, tocador, sons, querida = null;
const volumes = () => { if (!ctx) return; const t = ctx.currentTime; efeitos.gain.setTargetAtTime(ajustes.mudo ? 0 : ajustes.efeitos, t, 0.03); musicas.gain.setTargetAtTime(ajustes.mudo ? 0 : ajustes.musica, t, 0.03); };
function abrir() {
  if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); return true; }
  if (!navigator.userActivation?.hasBeenActive) return false;
  try { ctx = new AudioContext(); efeitos = ctx.createGain(); musicas = ctx.createGain(); const teto = ctx.createDynamicsCompressor(); teto.threshold.value = -12; teto.ratio.value = 8; efeitos.connect(teto); musicas.connect(teto); teto.connect(ctx.destination); sons = criarSons(ctx, efeitos); tocador = criarTocador(ctx, musicas); volumes(); if (querida) tocador.tocar(...querida); return true; } catch { ctx = null; return false; }
}
if (typeof document !== 'undefined') {
  for (const t of ['pointerdown', 'pointerup', 'keydown']) addEventListener(t, () => setTimeout(abrir), true);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); });
}
aoAjustar(volumes);

export const somLigado = () => !ajustes.mudo;
export const trocarSom = () => ajustar('mudo', !ajustes.mudo);
export function som(nome, ...a) { if (ajustes.mudo || document.hidden || !abrir()) return; try { if (sons.tem(nome)) sons.tocar(nome, ...a); } catch {} }
export function musica(nome, op = {}) { querida = nome ? [nome, op] : null; if (!abrir()) return; if (nome) tocador.tocar(nome, op); else tocador.parar(); }

// O canto dos bravios, solto e em duas vozes: o mesmo tema que volta na música da vila.
export function canto() {
  if (ajustes.mudo || document.hidden || !abrir()) return;
  try { const t = ctx.currentTime + 0.05, nota = (m, q, d, v, tipo) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(0.0001, t + q); g.gain.linearRampToValueAtTime(v, t + q + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + q + d); o.connect(g); g.connect(efeitos); o.start(t + q); o.stop(t + q + d + 0.05); };
    [[62, 0], [69, 0.3], [67, 0.6], [71, 0.9], [74, 1.35], [71, 1.65], [66, 1.95], [69, 2.25]].forEach(([m, q], i) => { nota(m, q, i === 7 ? 1.4 : 0.55, 0.2, 'triangle'); nota(m + 12, q + 0.15, 0.4, 0.06, 'sine'); }); [[50, 0], [55, 0.9], [54, 1.95]].forEach(([m, q]) => nota(m, q, 1.1, 0.12, 'sine')); } catch {}
}
