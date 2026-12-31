// Toca os temas com Web Audio. Nenhum arquivo de som: os instrumentos são ondas simples com filtro e envelope.
import { freq, lerVoz } from './partitura.js';
import { TEMAS } from './temas.js';

const lidos = new Map();
const ler = nome => { let t = lidos.get(nome); if (!t) { const T = TEMAS[nome]; t = { ...T, passo: 15 / T.bpm, vozes: T.vozes.map(v => ({ ...v, ...lerVoz(v.notas) })) }; t.total = Math.max(...t.vozes.map(v => v.total)); lidos.set(nome, t); } return t; };
const chiado = ctx => ctx.chiado ||= (() => { const b = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), d = b.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823.5 - 1; } return b; })();

// ondas: [forma, multiplicador da frequência, desafinação em cents, volume]. ataque, queda (0 sustenta), solta e filtro
const SONS = {
  flauta: { ondas: [['sine', 1, 0, 1], ['triangle', 2, 0, 0.12]], ataque: 0.045, queda: 0, solta: 0.12, treme: 1 },
  sanfona: { ondas: [['sawtooth', 1, -7, 0.5], ['sawtooth', 1, 7, 0.5], ['square', 0.5, 0, 0.14]], ataque: 0.02, queda: 0, solta: 0.07, filtro: 2100 },
  viola: { ondas: [['triangle', 1, 0, 1], ['sawtooth', 1, 3, 0.22]], ataque: 0.004, queda: 0.55, solta: 0.1, filtro: 2600 },
  baixo: { ondas: [['triangle', 1, 0, 1], ['sine', 1, 0, 0.5]], ataque: 0.008, queda: 0.9, solta: 0.06, filtro: 700 },
  apito: { ondas: [['square', 1, 0, 1]], ataque: 0.004, queda: 0.16, solta: 0.03, filtro: 3000 },
  sino: { ondas: [['sine', 1, 0, 1], ['sine', 2.76, 0, 0.25]], ataque: 0.004, queda: 1.8, solta: 0.6 },
  fole: { ondas: [['sawtooth', 1, -9, 0.5], ['sawtooth', 1, 8, 0.5]], ataque: 1.2, queda: 0, solta: 1.2, filtro: 420 },
};
function nota(ctx, sai, som, m, t, d, v) {
  const S = SONS[som], g = ctx.createGain(), fim = t + d + S.solta, f0 = freq(m); let alvo = g;
  if (S.filtro) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = S.filtro; f.connect(g); alvo = f; }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + S.ataque);
  if (S.queda) g.gain.setTargetAtTime(v * 0.12, t + S.ataque, S.queda / 3); g.gain.setTargetAtTime(0.0001, Math.max(t + S.ataque, t + d - 0.02), S.solta / 3); g.connect(sai);
  for (const [forma, x, cents, vol] of S.ondas) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = forma; o.frequency.value = f0 * x; o.detune.value = cents; a.gain.value = vol; if (S.treme && d > 0.35) { const l = ctx.createOscillator(), p = ctx.createGain(); l.frequency.value = 5.2; p.gain.setValueAtTime(0, t); p.gain.linearRampToValueAtTime(9, t + 0.4); l.connect(p); p.connect(o.detune); l.start(t); l.stop(fim); } o.connect(a); a.connect(alvo); o.start(t); o.stop(fim + 0.05); }
}
function batida(ctx, sai, c, t) {
  const g = ctx.createGain(); g.connect(sai); const env = (v, d) => { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  if (c === 'x' || c === 'o') { const o = ctx.createOscillator(), [a, b, d, v] = c === 'x' ? [128, 46, 0.2, 0.5] : [250, 160, 0.09, 0.2]; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d * 0.6); env(v, d); o.connect(g); o.start(t); o.stop(t + d + 0.02); return; }
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = chiado(ctx); f.type = c === 's' ? 'bandpass' : 'highpass'; f.frequency.value = c === 's' ? 1700 : 7600; env(c === 's' ? 0.16 : 0.045, c === 's' ? 0.13 : 0.05); n.connect(f); f.connect(g); n.start(t, (t * 3) % 0.3); n.stop(t + 0.2);
}
// Põe na agenda tudo o que começa entre os passos a e b. t0 é a hora do passo zero.
export function agendar(ctx, sai, nome, t0, a, b, { semCanto = false } = {}) {
  const T = ler(nome);
  for (const v of T.vozes) { if (semCanto && v.canto) continue; for (let volta = Math.floor(a / v.total); volta * v.total < b; volta++) for (const n of v.notas) { const q = volta * v.total + n.q; if (q >= a && q < b) nota(ctx, sai, v.som, n.m, t0 + q * T.passo, n.d * T.passo * 0.94, v.vol); } }
  for (const l of [T.bat, T.bat2]) if (l) for (let q = a; q < b; q++) if (l[q % l.length] !== '.') batida(ctx, sai, l[q % l.length], t0 + q * T.passo);
}
export const duracao = nome => ler(nome).total * ler(nome).passo;

export function criarTocador(ctx, saida) {
  let atual = null;
  const passo = () => { if (!atual || ctx.state !== 'running') return; const ate = Math.ceil((ctx.currentTime + 0.35 - atual.t0) / ler(atual.nome).passo); if (ate > atual.q) { agendar(ctx, atual.entra, atual.nome, atual.t0, atual.q, ate, atual.op); atual.q = ate; } };
  setInterval(passo, 90);
  const parar = (dur = 0.5) => { if (!atual) return; const { vol } = atual; vol.gain.setTargetAtTime(0, ctx.currentTime, dur / 3); setTimeout(() => vol.disconnect(), dur * 1000 + 2500); atual = null; };
  return { parar, tocar(nome, op = {}) {
    if (atual?.nome === nome && !!atual.op.semCanto === !!op.semCanto) return; parar(); const vol = ctx.createGain(), entra = ctx.createGain(); vol.gain.value = 1; entra.connect(vol); vol.connect(saida);
    if (TEMAS[nome].eco) { const d = ctx.createDelay(1), r = ctx.createGain(); d.delayTime.value = 0.42; r.gain.value = TEMAS[nome].eco; entra.connect(d); d.connect(r); r.connect(d); r.connect(vol); }
    atual = { nome, op, vol, entra, t0: ctx.currentTime + 0.12, q: 0 }; passo();
  } };
}
