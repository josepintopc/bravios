// Cena de mudança de forma: fitas giram, as duas silhuetas se revezam cada vez mais rápido, e a nova forma aparece cantando.
import { ALTURA } from '../../arte/sprites/lista.js';
import { sprite } from '../dom.js';
import { silhueta } from './palco.js';
import { CORES, particulas } from './particulas.js';
const cl = v => Math.max(0, Math.min(1, v)), sai = k => 1 - (1 - cl(k)) ** 3;

export async function cenaDeEvolucao(cv, { de, para, tipo, rara, fim, calmo }) {
  const ler = (id, v) => { const i = new Image(); i.src = sprite(id, v, rara); return i; }, A = ler(de, 'frente'), B = ler(para, 'frente'), C = ler(para, 'golpe'); await Promise.all([A, B, C].map(i => i.decode().catch(() => {})));
  const g = cv.getContext('2d'), P = particulas(), cores = CORES[tipo], DUR = 3.4; let W, H, vivo = true, t = calmo ? DUR : 0, antes = 0, revelou = false, avisou = false;
  const medir = () => { const r = cv.getBoundingClientRect(), z = Math.max(1, Math.round(r.width / 330)); W = cv.width = Math.max(1, Math.ceil(r.width / z)); H = cv.height = Math.max(1, Math.ceil(r.height / z)); g.imageSmoothingEnabled = false; }; medir(); addEventListener('resize', medir);
  const quadro = agora => {
    if (!vivo) return; requestAnimationFrame(quadro); const dt = Math.min(0.05, Math.max(0, (agora - (antes || agora)) / 1000)); antes = agora; t += dt; const k = cl(t / (DUR * 0.72)), depois = t - DUR * 0.72, cx = W / 2, chao = H * 0.62, cy = chao - 56;
    const gr = g.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * 0.7); gr.addColorStop(0, cores[2]); gr.addColorStop(0.4, cores.at(-1)); gr.addColorStop(1, '#120c1c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + t * (0.35 + k * 0.9), l = Math.max(W, H); g.globalAlpha = 0.1 + 0.14 * k; g.fillStyle = CORES.fita[i % 4]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); g.lineTo(cx + Math.cos(a + 0.13) * l, cy + Math.sin(a + 0.13) * l); g.fill(); } g.globalAlpha = 1;
    const fitas = frente => { if (depois > 0.1) return; for (let f = 0; f < 4; f++) for (let i = 0; i < 90; i++) { const q = i / 90, a = q * 5 + t * (3 + k * 7) + f * 1.57, r = (96 - 40 * k) * (0.6 + 0.4 * Math.sin(q * 3.14)); if ((Math.sin(a) > 0) !== frente) continue; g.globalAlpha = cl(t * 1.6); g.fillStyle = CORES.fita[f]; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + 56 - q * 116 + Math.sin(a) * 9), 5, 4); } g.globalAlpha = 1; };
    g.fillStyle = '#0a081466'; g.beginPath(); g.ellipse(cx, chao, 48, 9, 0, 0, 7); g.fill(); fitas(false); const forma = (img, id, e = 1) => g.drawImage(img, 0, 0, 128, 112, Math.round(cx - 64 * e), Math.round(chao - ALTURA[id].frente[1] * e), Math.round(128 * e), Math.round(112 * e));
    if (depois < 0) { const troca = Math.floor(k ** 2.6 * 26) % 2, id = troca ? para : de, img = troca ? B : A; if (k < 0.22) forma(A, de); g.globalAlpha = cl(k * 4.4); const s = silhueta(img, '#fffbe8'); if (s) forma(s, id, 1 + 0.05 * Math.sin(t * 20) * k); g.globalAlpha = 1; if (Math.random() < 0.7) { const a = Math.random() * 6.28; P.por({ x: cx + Math.cos(a) * 120, y: cy + Math.sin(a) * 90, vx: -Math.cos(a) * 190, vy: -Math.sin(a) * 140, vida: 0.55, cor: cores[Math.floor(Math.random() * 3)], tam: 3 }); } }
    else { if (!revelou) { revelou = true; P.estouro(cx, cy, 80, { cores: CORES.fita, forma: 'fita', forca: 250, cima: 80, g: 170, vida: 2 }); P.estouro(cx, cy, 60, { cores, forca: 230, g: 30, vida: 1 }); for (let i = 0; i < 14; i++) P.por({ x: cx + (Math.random() - 0.5) * 120, y: cy + 30, vy: -34 - Math.random() * 30, atraso: i * 0.12, vida: 2, onda: 4, forma: 'nota', cor: CORES.fita[i % 4], firme: 1 }); } const pose = depois > 0.5 && depois < 1.5 ? C : B, e = 1 + (1 - sai(depois * 2.6)) * 0.35; forma(pose, para, e); const br = 1 - cl(depois * 2.2); if (br > 0) { const s = silhueta(B, '#ffffff'); g.globalAlpha = br; if (s) forma(s, para, e); g.globalAlpha = 1; } }
    fitas(true); P.passar(dt); P.desenhar(g); if (depois > 0 && depois < 0.35) { g.globalAlpha = 1 - depois / 0.35; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } if (!avisou && depois > (calmo ? 0 : 0.9)) { avisou = true; fim(); }
  }; requestAnimationFrame(quadro);
  return { pular() { t = Math.max(t, DUR * 0.72); }, parar() { vivo = false; removeEventListener('resize', medir); }, dur: DUR };
}
