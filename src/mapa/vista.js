// O desenho do mundo: camadas, vento, água, luz do dia, candeias e o que anda no ar. Não decide nada, só mostra.
import { MEDIDAS } from '../../arte/mapa/medidas.js';
import { ajustes } from '../ajustes.js';
import { ambiente, particulas } from '../efeitos/particulas.js';
import * as M from './mundo.js';

export const B = 32;
const LINHA = { baixo: 0, cima: 1, esquerda: 2, direita: 3 }, PECA = { '#': 'arvore', o: 'pedra', c: 'cerca', l: 'lampiao', s: 'placa', v: 'vaso', i: 'cogumelo', E: 'estante', M: 'bancada', B: 'balcao', P: 'potecanto' };
export const acaso = (x, y, s = 0) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 2 ** 32; };
const imagens = new Map();
export const imagem = n => { let i = imagens.get(n); if (!i) { i = new Image(); i.src = new URL(`../../arte/mapa/${n}.png`, import.meta.url).href; imagens.set(n, i); } return i; };
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// Objetos parados do mapa: { img, x, y, base }. Quem tem a base mais baixa é desenhado por cima.
export function pecas(m, livres) {
  const l = [], poe = (img, cx, pe, base = pe) => { const [w, h] = MEDIDAS[img]; l.push({ img, x: Math.round(cx - w / 2), y: pe - h, w, h, base }); };
  m.grade.forEach((s, y) => [...s].forEach((c, x) => {
    const cx = x * B + B / 2, pe = (y + 1) * B;
    if (c === '#') poe('arvore' + [0, 1, 0, 2, 1][Math.floor(acaso(x, y) * 5)], cx + Math.round((acaso(x, y, 1) - 0.5) * 10), pe + 2 - Math.round(acaso(x, y, 7) * 5), pe);
    else if (c === '"') { for (const [i, dy] of [[0, -15], [1, 0]]) l.push({ img: 'capim', x: x * B + Math.round((acaso(x, y, 3 + i) - 0.5) * 9), y: pe - 32 + dy + Math.round(acaso(x, y, 5 + i) * 3), w: 32, h: 32, base: pe + 1 + dy, tx: x, ty: y }); } else if (c === 'F') { if (s[x - 1] !== 'F') poe('forno', cx + B, pe); } else if (PECA[c]) poe(c === 'P' && livres ? 'caco' : PECA[c], cx, pe);
  }));
  for (const c of m.casas) poe('casa-' + c.cor, c.x * B + 80, (c.y + 3) * B, (c.y + 3) * B - 1);
  for (const o of m.objetos) { const pe = ((o.base ?? o.y) + 1) * B; poe(o.tipo, (o.x + o.larg / 2) * B, pe, pe - 1); }
  return l;
}

/* ---------- luz ---------- */
const HORAS = [[0, 124, 132, 206], [4.8, 124, 132, 206], [6.3, 246, 196, 178], [8, 255, 255, 255], [16.3, 255, 250, 236], [17.8, 252, 188, 148], [19.2, 150, 134, 204], [20.5, 124, 132, 206], [24, 124, 132, 206]];
export function luzDaHora(h) { let i = 0; while (i < HORAS.length - 2 && HORAS[i + 1][0] <= h) i++; const a = HORAS[i], b = HORAS[i + 1], k = (h - a[0]) / (b[0] - a[0]), c = [1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * k)); return { cor: c, noite: Math.max(0, Math.min(1, (225 - (c[0] * 0.5 + c[1] * 0.5)) / 95)) }; }
const horaAgora = () => { if (ajustes.luz === 'dia') return 11; const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const halo = (() => { const guarda = new Map(); return cor => { let c = guarda.get(cor); if (!c) { c = tela(128, 128); const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${cor},1)`); r.addColorStop(0.35, `rgba(${cor},.72)`); r.addColorStop(0.7, `rgba(${cor},.22)`); r.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); guarda.set(cor, c); } return c; }; })();
const LUZES = { cogumelo: ['90,235,215', 74, 22, 14], potecanto: ['120,240,220', 40, 18, 28], lampiao: ['255,206,120', 150, 16, 14], forno: ['255,150,70', 190, 52, 84], fogao: ['255,170,90', 150, 40, 70], boca: ['255,196,110', 110, 52, 70] };

/* ---------- vento ---------- */
const dobrado = new Map(), FASES = 12;
function noVento(nome, forca, i) { // o mesmo desenho, com as linhas de cima empurradas. Fica guardado
  const k = nome + forca; let l = dobrado.get(k); if (!l) { const im = imagem(nome); if (!im.naturalWidth) return im; l = Array.from({ length: FASES }, (_, n) => { const c = tela(im.naturalWidth + 24, im.naturalHeight), g = c.getContext('2d'), s = Math.sin(n / FASES * 6.283); for (let y = 0; y < im.naturalHeight; y++) { const q = 1 - y / im.naturalHeight; g.drawImage(im, 0, y, im.naturalWidth, 1, 12 + Math.round(s * forca * q * q), y, im.naturalWidth, 1); } return c; }); dobrado.set(k, l); }
  return l[((i % FASES) + FASES) % FASES];
}
const nuvens = (() => { let c; return () => { if (c) return c; c = tela(512, 512); const g = c.getContext('2d'); g.fillStyle = '#0c1430'; for (let i = 0; i < 9; i++) { const x = acaso(i, 1, 40) * 512, y = acaso(i, 2, 40) * 512, r = 46 + acaso(i, 3, 40) * 50; for (let k = 0; k < 7; k++) for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + (k - 3) * r * 0.4 + dx, y + Math.sin(k * 2) * r * 0.2 + dy, r * (0.75 - Math.abs(k - 3) * 0.13), r * 0.42, 0, 0, 7); g.fill(); } } return c; }; })();

export function criarVista(cv, calmo) {
  const g = cv.getContext('2d'), luz = tela(1, 1), gl = luz.getContext('2d'), P = particulas(), NOTA = ['#fcd868', '#f0587c', '#7ff4e0', '#f8f0e4']; let W = 1, H = 1, rastro = 0;
  const pessoa = (visual, x, y, dir, n, fase, t) => {
    const im = imagem('gente-' + visual), sx = n * 32, sy = LINHA[dir] * 48, X = Math.round(x), Y = Math.round(y) - 18; g.fillStyle = '#0a081450'; g.beginPath(); g.ellipse(X + 16, Y + 45, 11, 4, 0, 0, 7); g.fill();
    if (n || calmo) return void g.drawImage(im, sx, sy, 32, 48, X, Y - (n ? 1 : 0), 32, 48); const r = Math.sin(t * 2.4 + fase) > 0.35 ? 1 : 0; g.drawImage(im, sx, sy, 32, 30, X, Y + r, 32, 30); g.drawImage(im, sx, sy + 30, 32, 18, X, Y + 30, 32, 18); // respira parado
  };
  return {
    medir(w, h) { W = w; H = h; luz.width = Math.ceil(w / 2); luz.height = Math.ceil(h / 2); g.imageSmoothingEnabled = false; },
    trocar() { P.limpar(); },
    notas(x, y, n, { atraso = 0.22 } = {}) { for (let i = 0; i < n; i++) P.por({ x: x + (Math.random() - 0.5) * 50, y, vx: (Math.random() - 0.5) * 26, vy: -44 - Math.random() * 18, onda: 3.4, atraso: i * atraso, vida: 3, forma: 'nota', cor: NOTA[i % 4], firme: 1, camada: 5 }); },
    quebrar(o) { P.estouro(o.x + 18, o.y + 26, 12, { cores: ['#e39458', '#c4683c', '#8f4128'], forma: 'caco', forca: 90, cima: 60, g: 340, tam: [2, 4], vida: 0.7, camada: 5 }); },
    desenhar({ m, j, fixas, gente, mov, passos, tempo, dt, alerta }) {
      const k = mov ? Math.min(1, mov.t) : 1, px = (mov ? mov.x + (j.lugar.x - mov.x) * k : j.lugar.x) * B, py = (mov ? mov.y + (j.lugar.y - mov.y) * k : j.lugar.y) * B, mw = m.grade[0].length * B, mh = m.grade.length * B, chao = imagem('chao-' + m.id), fora = m.chao === 'grama', casa = m.chao === 'casa';
      const cam = (p, v, t) => Math.round(t <= v ? (t - v) / 2 : Math.max(0, Math.min(t - v, p + B / 2 - v / 2))), cx = cam(px, W, mw), cy = cam(py, H, mh), { cor, noite } = fora ? luzDaHora(horaAgora()) : { cor: casa ? [226, 200, 184] : m.id === 'salao' ? [52, 44, 98] : [50, 42, 72], noite: casa ? 0.35 : 1 };
      g.fillStyle = casa ? '#140c14' : '#18121c'; g.fillRect(0, 0, W, H); if (chao.naturalWidth) g.drawImage(chao, -cx, -cy);
      const x0 = Math.max(0, Math.floor(cx / B)), y0 = Math.max(0, Math.floor(cy / B)), x1 = Math.floor((cx + W) / B), y1 = Math.floor((cy + H) / B);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (M.bloco(m, x, y) === '~') for (let i = 0; i < 2; i++) { // ondinhas que correm e brilhos que piscam
        const f = (tempo * (0.22 + acaso(x, y, i) * 0.16) + acaso(x, y, i + 2)) % 1, a = Math.sin(f * 3.14), X = x * B - cx + Math.round(acaso(x, y, i + 5) * 18 + f * 10), Y = y * B - cy + 5 + Math.round(acaso(x, y, i + 6) * 21), L = Math.round(4 + a * 7); if (a < 0.25) continue; g.globalAlpha = a * 0.7; g.fillStyle = '#9adce0'; g.fillRect(X, Y, L, 1); g.fillRect(X + 2, Y + 1, Math.max(1, L - 5), 1); g.globalAlpha = 1; if (i && acaso(x, y, 9) > 0.62 && a > 0.92) { g.fillStyle = '#ffffff'; g.fillRect(X + 3, Y - 2, 1, 5); g.fillRect(X + 1, Y, 5, 1); } }
      const pisado = (x, y) => (mov ? (x === j.lugar.x && y === j.lugar.y) || (x === mov.x && y === mov.y) : false), l = [];
      for (const o of fixas) { if (o.x > cx + W || o.x + o.w < cx || o.y > cy + H || o.y + o.h < cy) continue; l.push({ base: o.base, f() { if (!calmo && fora && o.img.startsWith('arvore')) g.drawImage(noVento(o.img, 4, Math.floor(tempo * 2.6 - o.x * 0.021 - o.y * 0.008)), o.x - cx - 12, o.y - cy); else if (!calmo && o.img === 'capim') g.drawImage(pisado(o.tx, o.ty) ? noVento('capim', 11, Math.floor(tempo * 22)) : noVento('capim', 5, Math.floor(tempo * 4.4 - o.x * 0.045 - o.y * 0.02)), o.x - cx - 12, o.y - cy); else g.drawImage(imagem(o.img), o.x - cx, o.y - cy); } }); }
      for (const d of m.despertar || []) if (j.sinais.inicial !== d.bravio) l.push({ base: (d.y + 1) * B + 1, f() { const X = d.x * B - cx, Y = d.y * B - cy - 24, r = Math.sin(tempo * 2 + d.x) > 0.3 ? 1 : 0; g.drawImage(imagem(d.icone), X, Y - r); if (!j.time.length) for (let i = 0; i < 2; i++) { const z = (tempo * 0.5 + d.x * 0.3 + i * 0.5) % 1, a = X + 22 + Math.round(z * 9), b = Y - Math.round(z * 20), t = 4 + Math.round(z * 3); g.globalAlpha = 1 - z; g.fillStyle = '#fff8e6'; g.fillRect(a, b, t, 1); for (let q = 1; q < t; q++) g.fillRect(a + t - q, b + q, 1, 1); g.fillRect(a, b + t, t, 1); g.globalAlpha = 1; } } });
      for (const p of gente) { if (p.obstaculo) { const [w, h] = MEDIDAS[p.img]; l.push({ base: (p.y + 1) * B, f: () => g.drawImage(imagem(p.img), p.x * B + B / 2 - (w >> 1) - cx, (p.y + 1) * B - h - cy) }); continue; } const x = (p.ox + (p.x - p.ox) * p.t) * B, y = (p.oy + (p.y - p.oy) * p.t) * B; l.push({ base: y + B, f: () => pessoa(p.visual, x - cx, y - cy, p.dir, p.t < 1 ? (p.t < 0.5 ? 1 : 2) : 0, p.x * 1.7 + p.y, tempo) }); }
      l.push({ base: py + B + 0.5, f: () => pessoa('aprendiz', px - cx, py - cy, j.lugar.dir, mov && k > 0.12 && k < 0.82 ? 1 + passos % 2 : 0, 0, tempo) });
      if (mov && passos !== rastro && k > 0.3) { rastro = passos; const c = M.bloco(m, j.lugar.x, j.lugar.y); if (c === ':' || c === '_') P.poeira(px + 16, py + 28, 3); else if (c === '"') P.estouro(px + 16, py + 20, 5, { cores: ['#9cd458', '#5c9440', '#c4dc70'], forma: 'folha', forca: 50, cima: 36, g: 130, tam: [1.4, 2.4], vida: 0.6 }); }
      P.passar(dt); l.sort((a, b) => a.base - b.base).forEach(o => o.f()); P.desenhar(g, -cx, -cy, 0);
      if (!calmo) { const tipo = casa ? 'casa' : m.id === 'salao' ? 'salao' : !fora ? 'gruta' : noite > 0.5 ? 'noite' : m.id === 'rio' ? 'mata' : 'campo', lento = { por: p => P.por({ ...p, x: p.x + cx, y: p.y + cy }) }; ambiente(lento, tipo, W, H, dt); }
      if (fora && !calmo && noite < 0.8) { g.globalAlpha = 0.13 * (1 - noite); const n = nuvens(), ox = -((cx + tempo * -14) % 512 + 512) % 512, oy = -((cy + tempo * -5) % 512 + 512) % 512; for (let y = oy; y < H; y += 512) for (let x = ox; x < W; x += 512) g.drawImage(n, Math.round(x), Math.round(y)); g.globalAlpha = 1; }
      if (m.palido && !j.sinais.cantos) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${m.palido})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } // sem os cantos, a terra perde a cor
      if (noite > 0.04 || cor[2] < 250) { // a luz é pintada à parte, em meia resolução, e multiplica a cena
        gl.globalCompositeOperation = 'source-over'; gl.fillStyle = `rgb(${cor})`; gl.fillRect(0, 0, luz.width, luz.height); gl.globalCompositeOperation = 'lighter'; const treme = calmo ? 1 : 1 + Math.sin(tempo * 7) * 0.02 + Math.sin(tempo * 3.1) * 0.025;
        const acende = (c, x, y, r, a = 1) => { gl.globalAlpha = a; const R = r * treme; gl.drawImage(halo(c), (x - R) / 2, (y - R) / 2, R, R); gl.globalAlpha = 1; };
        if (!casa) acende('255,220,160', px - cx + 16, py - cy + 8, fora ? 120 : 172, fora ? noite * 0.8 : 1); if (!fora && !casa) acende('255,206,140', px - cx + 16, py - cy + 8, 92, 0.5); for (const o of fixas) { const q = LUZES[o.img]; if (q) acende(q[0], o.x - cx + q[2], o.y - cy + q[3], q[1], fora ? noite : 1); }
        if (!casa) for (const p of gente) if (!p.obstaculo) acende('255,206,140', p.x * B - cx + 16, p.y * B - cy + 8, 78, fora ? noite * 0.35 : 0.7); if (casa) for (const s of m.saidas) acende('255,236,190', s.x * B - cx + 16, s.y * B - cy, 130, 0.8);
        g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'multiply'; g.drawImage(luz, 0, 0, W, H); g.imageSmoothingEnabled = false;
        g.globalCompositeOperation = 'lighter'; for (const o of fixas) if (o.img === 'lampiao' || o.img === 'cogumelo') { const q = LUZES[o.img], r = o.img === 'lampiao' ? 46 : 26; g.globalAlpha = (fora ? noite : 1) * 0.34; g.drawImage(halo(q[0]), o.x - cx + q[2] - r, o.y - cy + q[3] - r, r * 2, r * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        if (fora && noite > 0.3) for (const o of fixas) if (o.img.startsWith('casa-')) { g.globalAlpha = Math.min(1, noite) * 0.75; g.fillStyle = '#ffd878'; for (const x of [26, 118]) { g.fillRect(o.x - cx + x + 2, o.y - cy + 76, 8, 9); g.fillRect(o.x - cx + x + 13, o.y - cy + 76, 8, 9); g.fillRect(o.x - cx + x + 2, o.y - cy + 88, 8, 8); g.fillRect(o.x - cx + x + 13, o.y - cy + 88, 8, 8); } g.globalAlpha = 1; }
      }
      P.desenhar(g, -cx, -cy, 1); P.desenhar(g, -cx, -cy, 5);
      if (alerta) { const x = Math.round(alerta.x * B - cx) + 5, y = Math.round(alerta.y * B - cy) - 48 - Math.round(Math.abs(Math.sin(tempo * 9)) * 4); g.fillStyle = '#24141c'; g.fillRect(x - 1, y - 2, 24, 26); g.fillRect(x - 2, y - 1, 26, 24); g.fillRect(x + 8, y + 24, 6, 4); g.fillStyle = '#fff8e6'; g.fillRect(x, y, 22, 22); g.fillRect(x + 9, y + 22, 4, 4); g.fillStyle = '#d0402c'; g.fillRect(x + 9, y + 4, 4, 9); g.fillRect(x + 9, y + 15, 4, 4); }
    },
  };
}
