import { CRIATURAS } from './dados/criaturas.js';
import { TIPOS } from './dados/tipos.js';
export const esc = x => String(x ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const sprite = (id, vista = 'frente', rara = false) => new URL(`../arte/sprites/${id}-${vista}${rara ? '-rara' : ''}.png`, import.meta.url).href;
export const etiqueta = t => (t ? `<span class="tipo" style="--c:${TIPOS[t].cor}">${TIPOS[t].nome}</span>` : '');
export const nomeDe = b => CRIATURAS[b.especie].nome;
