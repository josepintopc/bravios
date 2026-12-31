// Teclado e toque. Quem usa pergunta a direção a cada quadro e recebe um aviso quando o botão de ação é apertado.
const TECLAS = { ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', ArrowLeft: 'esquerda', KeyA: 'esquerda', ArrowRight: 'direita', KeyD: 'direita' };

// Direção de um dedo na cruz. O miolo não conta, e a direção atual ganha uma folga para não tremer nas diagonais.
export function direcaoDoToque(dx, dy, raio, atual = null) {
  if (Math.hypot(dx, dy) < raio * 0.22) return atual; const ax = Math.abs(dx), ay = Math.abs(dy), folga = 1.35;
  const deitado = atual === 'esquerda' || atual === 'direita' ? ax * folga > ay : atual ? ax > ay * folga : ax > ay;
  return deitado ? (dx > 0 ? 'direita' : 'esquerda') : dy > 0 ? 'baixo' : 'cima';
}

export function criarEntrada({ aoAgir, controles }) {
  const pilha = [], cruz = controles?.querySelector('.cruz'); let corre = false, dedo = null, doDedo = null;
  const larga = d => { const i = pilha.indexOf(d); if (i >= 0) pilha.splice(i, 1); }, aperta = d => { larga(d); pilha.push(d); };
  const marca = d => cruz?.querySelectorAll('button').forEach(b => b.classList.toggle('apertado', b.dataset.dir === d));
  const mudaDedo = d => { if (d === doDedo) return; if (doDedo) larga(doDedo); doDedo = d; if (d) { aperta(d); navigator.vibrate?.(8); } marca(d); };
  const solta = () => { pilha.length = 0; corre = false; dedo = null; doDedo = null; marca(null); };
  const desce = e => {
    if (document.querySelector('dialog[open]')) return; if (e.ctrlKey || e.altKey || e.metaKey) return; corre = e.shiftKey;
    const d = TECLAS[e.code], noBotao = e.target.closest?.('button, a');
    if (d) { if (noBotao?.closest('.opcoes')) return; e.preventDefault(); if (!e.repeat) aperta(d); }
    else if (['Space', 'Enter', 'KeyE'].includes(e.code) && !noBotao) { e.preventDefault(); if (!e.repeat) aoAgir(); }
  };
  const sobe = e => { corre = e.shiftKey; if (TECLAS[e.code]) larga(TECLAS[e.code]); };
  const segue = e => { const r = cruz.getBoundingClientRect(); mudaDedo(direcaoDoToque(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, r.width / 2, doDedo)); };
  // Segurar o botão de ação enquanto anda faz correr, já que no toque não há Shift
  const toca = e => { if (e.target.closest('[data-agir]')) { e.preventDefault(); corre = true; return aoAgir(); } if (!e.target.closest('.cruz') || dedo !== null) return; e.preventDefault(); dedo = e.pointerId; try { cruz.setPointerCapture(dedo); } catch {} segue(e); };
  const move = e => { if (e.pointerId === dedo) segue(e); }, tira = e => { if (e.pointerId === dedo) { dedo = null; mudaDedo(null); } else if (e.target.closest?.('[data-agir]')) corre = false; };
  addEventListener('keydown', desce); addEventListener('keyup', sobe); addEventListener('blur', solta);
  if (controles) { controles.addEventListener('pointerdown', toca); controles.addEventListener('pointermove', move); for (const t of ['pointerup', 'pointercancel']) controles.addEventListener(t, tira); controles.addEventListener('contextmenu', e => e.preventDefault()); }
  return { direcao: () => pilha.at(-1) || null, correndo: () => corre, solta, desliga() { solta(); removeEventListener('keydown', desce); removeEventListener('keyup', sobe); removeEventListener('blur', solta); } };
}
