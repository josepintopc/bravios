// Capa animada da tela inicial: um cenário que passa devagar, os três bravios respirando e a hora do dia de verdade.
import { ALTURA } from '../../arte/sprites/lista.js';
import { ajustes } from '../ajustes.js';
import { sprite } from '../dom.js';
import { cenario } from './palco.js';
import { ambiente, CORES, particulas } from './particulas.js';
export function abrirCapa(caixa, bichos) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), P = particulas(), h = ajustes.luz === 'dia' ? 12 : new Date().getHours(), noite = h >= 18 || h < 6, camadas = cenario(noite ? 'vila' : 'campo'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const l = bichos.map((id, i) => { const ler = v => { const im = new Image(); im.src = sprite(id, v); return im; }; return { id, f: ler('frente'), p: ler('pisca'), pisca: 0, pulo: 0, fase: i * 2.1, faixa: ALTURA[id].frente }; }); let W, H, vivo = true, t = 0, antes = 0;
  cv.className = 'palco'; caixa.prepend(cv); const medir = () => { const w = caixa.clientWidth, a = caixa.clientHeight, z = Math.max(1, Math.min(Math.round(w / 440), Math.floor(a / 190))); if (!w || !a) return; W = cv.width = Math.ceil(w / z); H = cv.height = Math.ceil(a / z); cv.style.width = W * z + 'px'; cv.style.height = H * z + 'px'; g.imageSmoothingEnabled = false; }; const olho = new ResizeObserver(medir); olho.observe(caixa); medir();
  const lugar = i => ({ x: W * (0.5 + (i - 1) * Math.min(0.29, 130 / W)), y: H - 10 - (i === 1 ? 0 : 16) });
  caixa.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; l.forEach((b, i) => { const p = lugar(i); if (Math.abs(x - p.x) < 46 && y > p.y - 100 && y < p.y + 6 && !b.pulo) { b.pulo = 0.001; for (let k = 0; k < 6; k++) P.por({ x: p.x + (k - 3) * 9, y: p.y - 80, vy: -40, onda: 4, atraso: k * 0.07, vida: 1.6, forma: 'nota', cor: CORES.fita[k % 4], firme: 1 }); } }); });
  const quadro = agora => {
    if (!vivo || !cv.isConnected) return olho.disconnect(); requestAnimationFrame(quadro); const dt = Math.min(0.05, Math.max(0, (agora - (antes || agora)) / 1000)); antes = agora; if (!W) return; t += dt; const hor = Math.round(H * 0.6), e = Math.max(1, (W + 60) / 560, hor / 176, (H - hor + 8) / 124);
    camadas.forEach((c, i) => { if (c.naturalWidth) g.drawImage(c, Math.round((W - 560 * e) / 2 + (calmo ? 0 : Math.sin(t * 0.13) * 26 * (1 - [0.15, 0.4, 0.72, 1][i] * 0.9))), Math.round(hor - 176 * e), Math.ceil(560 * e), Math.ceil(300 * e)); });
    if (!calmo) ambiente(P, noite ? 'noite' : 'campo', W, H, dt); P.passar(dt); P.desenhar(g, 0, 0, 1);
    for (const i of [0, 2, 1]) { const b = l[i], p = lugar(i), im = b.pisca > 0 && b.p.naturalWidth ? b.p : b.f; if (!im.naturalWidth) continue; b.pisca = b.pisca > 0 ? b.pisca - dt : Math.random() < dt * 0.35 ? 0.13 : 0; if (b.pulo) { b.pulo += dt * 2.6; if (b.pulo >= 1) b.pulo = 0; } const alto = Math.sin(b.pulo * 3.14) * 26, resp = calmo ? 0 : Math.sin(t * 2.1 + b.fase) * 0.014, [topo, pe] = b.faixa; g.fillStyle = '#0a081450'; g.beginPath(); g.ellipse(Math.round(p.x), p.y, 38 - alto * 0.5, 7, 0, 0, 7); g.fill(); for (let y = topo; y < pe; y++) { const k = (pe - y) / (pe - topo); g.drawImage(im, 0, y, 128, 1, Math.round(p.x - 64 + (calmo ? 0 : Math.sin(t * 1.05 + b.fase) * 2.6 * k * k)), Math.round(p.y - (pe - y) * (1 + resp) - alto), 128, resp > 0 ? 2 : 1); } }
    P.desenhar(g, 0, 0, 0);
  }; requestAnimationFrame(quadro); return () => { vivo = false; olho.disconnect(); };
}
