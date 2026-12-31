// Partículas em pixels: folhas, cacos, gotas, faíscas, notas. Servem à batalha, ao mapa, à evolução e à tela inicial.
const al = (a, b) => a + Math.random() * (b - a);
export const CORES = {
  barro: ['#f8c48c', '#e39458', '#c4683c', '#8f4128', '#4a1f1a'], raio: ['#ffffff', '#fff6a8', '#ffd838', '#e09010'], vento: ['#ffffff', '#dcf6fc', '#94d8e8', '#4fa8c4'], mata: ['#e0f8a0', '#9cd458', '#4c9c44', '#235c34'],
  rio: ['#ffffff', '#b8f0fc', '#54b4e4', '#2464a8'], brasa: ['#fffbd0', '#ffd850', '#fc8c20', '#d83c18', '#701818'], neutro: ['#ffffff', '#fff0c8', '#e8c878'], fita: ['#f0587c', '#fcc848', '#3c78b8', '#40c090'], poeira: ['#f0dcb4', '#d4b488', '#a88860'], sombra: ['#b8a0e0', '#7050a8', '#382458'],
};
export function particulas() {
  let l = [];
  const por = p => { if (l.length < 900) l.push({ t: 0, vida: 0.6, vx: 0, vy: 0, g: 0, atrito: 0, tam: 2, forma: 'q', rot: al(0, 6.28), vr: 0, atraso: 0, ...p }); };
  const api = {
    por, limpar() { l = []; }, get total() { return l.length; },
    // Explosão: n pedaços saindo de (x, y)
    estouro(x, y, n, { cores = CORES.neutro, forca = 90, vida = 0.6, g = 160, forma = 'q', tam = [1, 3], cima = 0, abre = 6.28, rumo = 0, atrito = 1.6, ...o } = {}) { for (let i = 0; i < n; i++) { const a = rumo + al(-abre / 2, abre / 2), v = forca * al(0.25, 1); por({ x: x + al(-2, 2), y: y + al(-2, 2), vx: Math.cos(a) * v, vy: Math.sin(a) * v - cima, g, atrito, vida: vida * al(0.6, 1.2), cor: cores[Math.floor(Math.random() * cores.length)], forma, tam: al(...tam), vr: al(-9, 9), ...o }); } },
    poeira(x, y, n = 8, lado = 0) { for (let i = 0; i < n; i++) por({ x: x + al(-10, 10), y: y + al(-2, 2), vx: al(-26, 26) + lado, vy: al(-14, -2), g: -6, atrito: 2.4, vida: al(0.3, 0.7), cor: CORES.poeira[i % 3], forma: 'nuvem', tam: al(2, 5) }); },
    passar(dt) { for (const p of l) { if (p.atraso > 0) { p.atraso -= dt; continue; } p.t += dt; p.vy += p.g * dt; const f = Math.exp(-p.atrito * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.onda) p.x += Math.sin(p.t * p.onda + p.rot) * 22 * dt; if (p.chao !== undefined && p.y > p.chao) { p.y = p.chao; p.vy *= -0.32; p.vx *= 0.6; } } l = l.filter(p => p.t < p.vida); },
    desenhar(g, ox = 0, oy = 0, camada) {
      for (const p of l) {
        if (p.atraso > 0 || (camada !== undefined && (p.camada || 0) !== camada)) continue; const k = p.t / p.vida, x = Math.round(p.x + ox), y = Math.round(p.y + oy); if (k > 0.72 && !p.firme && Math.floor(p.t * 40) % 2) continue; g.fillStyle = p.cor;
        const s = Math.max(1, Math.round(p.encolhe === false ? p.tam : p.tam * (1 - k * 0.55)));
        if (p.forma === 'q') g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
        else if (p.forma === 'nuvem') { const r = Math.max(1, Math.round(p.tam * (0.7 + k * 0.7) * (1 - k * k))); g.globalAlpha = 0.75 * (1 - k); g.fillRect(x - r, y - (r >> 1), r * 2, r); g.fillRect(x - (r >> 1), y - r, r, r * 2); g.globalAlpha = 1; }
        else if (p.forma === 'folha') { const c = Math.cos(p.rot), n = Math.sin(p.rot), L = p.tam * 1.7; for (let i = -L; i <= L; i++) { const w = Math.max(0, (1 - Math.abs(i) / L) * p.tam * 0.8) * Math.abs(Math.cos(p.t * 7 + p.rot)); for (let j = -w; j <= w; j++) g.fillRect(Math.round(x + i * c - j * n), Math.round(y + i * n + j * c), 1, 1); } }
        else if (p.forma === 'caco') { const c = Math.cos(p.rot), n = Math.sin(p.rot); g.beginPath(); for (const [a, b] of [[-p.tam, p.tam * 0.8], [p.tam * 1.2, p.tam * 0.3], [-p.tam * 0.2, -p.tam]]) g.lineTo(x + a * c - b * n, y + a * n + b * c); g.fill(); }
        else if (p.forma === 'gota') { const v = Math.hypot(p.vx, p.vy) || 1, L = Math.min(7, 1 + v * 0.03); for (let i = 0; i < L; i++) { const w = i < L / 2 ? s : Math.max(1, s - 1); g.fillRect(Math.round(x - p.vx / v * i) - (w >> 1), Math.round(y - p.vy / v * i) - (w >> 1), w, w); } }
        else if (p.forma === 'risco') { const v = Math.hypot(p.vx, p.vy) || 1, L = p.tam * 4 * (1 - k); for (let i = 0; i < L; i++) g.fillRect(Math.round(x - p.vx / v * i), Math.round(y - p.vy / v * i), 1, 1); }
        else if (p.forma === 'nota') { g.fillStyle = '#24141c'; for (const [a, b, w, h] of [[-1, 6, 6, 5], [3, -2, 4, 11]]) g.fillRect(x + a, y + b, w, h); g.fillStyle = p.cor; g.fillRect(x, y + 7, 4, 3); g.fillRect(x + 4, y - 1, 1, 9); g.fillRect(x + 5, y, 1, 3); }
        else if (p.forma === 'fita') { const c = Math.cos(p.rot + p.t * 5); g.fillRect(x - 1, y - 3, Math.max(1, Math.round(Math.abs(c) * 4)), 6); }
        else if (p.forma === 'estrela') { const r = Math.round(p.tam * (1 - k) * 2) + 1; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); g.fillRect(x - (r >> 1), y - (r >> 1), r + 1, r + 1); }
        else if (p.forma === 'brilho') { const a = Math.sin(k * 3.14); g.globalAlpha = a * 0.35; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5); g.globalAlpha = a; g.fillRect(x, y, s > 1 ? 2 : 1, s > 1 ? 2 : 1); g.globalAlpha = 1; }
      }
    },
  };
  return api;
}
// O que anda no ar de cada lugar: folhas, vaga-lumes, brasas, gotas. Chame a cada quadro.
export function ambiente(P, tipo, W, H, dt) {
  const quer = { campo: 1.6, mata: 2.6, vila: 1.8, gruta: 1.4, forja: 9, salao: 3, noite: 2.4, casa: 1.2 }[tipo] || 0; if (Math.random() > quer * dt) return; const x = al(0, W), y = al(0, H);
  if (tipo === 'campo') P.por({ x: al(-20, W * 0.6), y: al(0, H * 0.6), vx: al(18, 40), vy: al(4, 14), onda: 3, vida: 6, forma: 'folha', tam: al(1.4, 2.2), vr: 2, cor: ['#e8f8b0', '#f8d0d8', '#ffffff'][Math.floor(al(0, 3))], camada: 1, encolhe: false });
  else if (tipo === 'mata') P.por(Math.random() < 0.6 ? { x, y, vy: -5, vida: 3, forma: 'brilho', onda: 2, cor: '#e8ff90', tam: 2, camada: 1 } : { x, y: -6, vx: al(-12, 12), vy: al(14, 24), onda: 2.4, vida: 7, forma: 'folha', tam: 2, vr: 1.6, cor: ['#a8d860', '#e0a040'][Math.floor(al(0, 2))], camada: 1, encolhe: false });
  else if (tipo === 'vila' || tipo === 'noite') P.por({ x, y: al(H * 0.35, H), vx: al(-6, 6), vy: al(-6, 2), onda: 2, vida: al(2.5, 4), forma: 'brilho', cor: '#fff094', tam: 2, camada: 1 });
  else if (tipo === 'gruta') P.por(Math.random() < 0.5 ? { x, y: -4, vy: 40, g: 240, vida: 1.2, forma: 'gota', cor: '#a8e8f8', tam: 1, camada: 1 } : { x, y, vy: -3, vida: 4, forma: 'brilho', cor: '#7ff4e0', tam: 1, camada: 1 });
  else if (tipo === 'forja') P.por({ x: al(W * 0.2, W * 0.8), y: H * 0.8, vx: al(-10, 10), vy: al(-50, -24), onda: 3, vida: al(1.4, 2.8), cor: CORES.brasa[Math.floor(al(1, 4))], tam: al(1, 2.4), camada: 1 });
  else if (tipo === 'salao') P.por({ x, y: H, vy: al(-22, -10), onda: 1.6, vida: al(3, 6), forma: 'brilho', cor: ['#a8fce4', '#c890ff'][Math.floor(al(0, 2))], tam: 2, camada: 1 });
  else if (tipo === 'casa') P.por({ x, y: al(0, H * 0.7), vx: al(-3, 3), vy: al(2, 5), vida: 4, forma: 'brilho', cor: '#fff4d0', tam: 1, camada: 1 });
}
