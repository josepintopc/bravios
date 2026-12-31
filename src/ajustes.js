// Preferências deste aparelho: volumes, velocidade do texto e da luta.
const PADRAO = { mudo: false, musica: 0.6, efeitos: 0.8, texto: 'normal', luta: 'normal', luz: 'relogio' };
export const ajustes = { ...PADRAO };
try { const d = JSON.parse(localStorage.getItem('bravios-ajustes') || 'null') || { mudo: localStorage.getItem('bravios-som') === '0' }; for (const k in PADRAO) if (typeof d[k] === typeof PADRAO[k]) ajustes[k] = typeof d[k] === 'number' ? Math.max(0, Math.min(1, d[k])) : d[k]; } catch {}
const ouvintes = new Set(); export const aoAjustar = f => ouvintes.add(f);
export function ajustar(k, v) { ajustes[k] = v; try { localStorage.setItem('bravios-ajustes', JSON.stringify(ajustes)); } catch {} ouvintes.forEach(f => f()); }

const volume = (k, t) => `<label class="volume"><span>${t}</span><input type="range" min="0" max="1" step="0.05" value="${ajustes[k]}" data-volume="${k}"></label>`;
const escolha = (k, t, l) => `<div class="volume"><span>${t}</span><span class="fila">${l.map(([v, n]) => `<button type="button" data-ajuste="${k}" data-valor="${v}" aria-pressed="${ajustes[k] === v}">${n}</button>`).join('')}</span></div>`;
export const htmlAjustes = () => `<div class="ajustes">${volume('musica', 'Música')}${volume('efeitos', 'Efeitos')}${escolha('texto', 'Texto', [['normal', 'Normal'], ['rapido', 'Rápido']])}${escolha('luta', 'Luta', [['normal', 'Normal'], ['rapida', 'Rápida']])}${escolha('luz', 'Luz', [['relogio', 'Dia e noite'], ['dia', 'Sempre dia']])}</div>`;
export function ligarAjustes(raiz) {
  raiz.addEventListener('input', e => { const k = e.target.dataset?.volume; if (k) { if (ajustes.mudo) ajustar('mudo', false); ajustar(k, +e.target.value); } });
  raiz.addEventListener('click', e => { const b = e.target.closest('[data-ajuste]'); if (!b) return; ajustar(b.dataset.ajuste, b.dataset.valor); for (const x of raiz.querySelectorAll(`[data-ajuste="${b.dataset.ajuste}"]`)) x.setAttribute('aria-pressed', x === b); });
}
