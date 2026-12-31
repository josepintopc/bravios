// O que acontece com a partida fora da luta: time, quintal, mochila, venda e descanso. Sem nada de tela.
import { atributos, TIME_MAX } from './batalha/regras.js';
import { ITENS, PILHA_MAX } from './dados/itens.js';

export const QUINTAL_MAX = 60;
const temDePe = l => l.some(b => b.vida > 0);

/* ---------- time e quintal ---------- */
export function trocarOrdem(j, a, b) { if (!j.time[a] || !j.time[b]) return false; [j.time[a], j.time[b]] = [j.time[b], j.time[a]]; return true; }
export function receber(j, b) { // para onde vai um bravio que acabou de aceitar a Fita
  if (j.time.length < TIME_MAX) { j.time.push(b); return 'time'; }
  if (j.quintal.length < QUINTAL_MAX) { j.quintal.push(b); return 'quintal'; }
  return 'cheio';
}
export function motivoGuardar(j, i) { if (!j.time[i]) return 'Escolha um bravio.'; if (j.time.length < 2) return 'Fique com pelo menos um bravio.'; if (!temDePe(j.time.filter((_, k) => k !== i))) return 'Alguém de pé precisa ficar com você.'; return j.quintal.length >= QUINTAL_MAX ? 'O quintal está cheio.' : ''; }
export function guardar(j, i) { if (motivoGuardar(j, i)) return false; const [b] = j.time.splice(i, 1); b.vida = atributos(b).vida; j.quintal.push(b); return true; } // no quintal todo mundo descansa
export function levar(j, i) { if (!j.quintal[i] || j.time.length >= TIME_MAX) return false; j.time.push(...j.quintal.splice(i, 1)); return true; }

/* ---------- mochila ---------- */
export const quantos = (j, k) => j.mochila[k] || 0;
export function dar(j, k, n = 1) { const antes = quantos(j, k); j.mochila[k] = Math.max(0, Math.min(PILHA_MAX, antes + n)); return j.mochila[k] - antes; }
export function motivoUsar(j, k, b) { // '' quando dá para usar
  const it = ITENS[k], max = b && atributos(b).vida;
  if (!it?.cura) return 'Só serve durante uma luta.'; if (!quantos(j, k)) return `Você não tem ${it.nome}.`; if (!b) return '';
  if (it.acorda) return b.vida > 0 ? 'Este bravio já está de pé.' : ''; if (b.vida <= 0) return 'Ele precisa de um Café Forte.'; return b.vida >= max ? 'A vida já está cheia.' : '';
}
export function usar(j, k, b) { if (!b || motivoUsar(j, k, b)) return 0; const antes = b.vida, max = atributos(b).vida; b.vida = Math.min(max, b.vida + Math.max(1, Math.round(max * ITENS[k].cura))); dar(j, k, -1); return b.vida - antes; }

/* ---------- venda, cacos e descanso ---------- */
export const cacosDaVitoria = rival => rival.nivel * 2 + 4;
export const cacosDoDuelo = (time, mestre = false) => Math.round(time.reduce((s, [, n]) => s + n * 2 + 4, 0) * (mestre ? 2 : 1.2));
export function motivoComprar(j, k, n = 1) { const p = ITENS[k]?.preco; if (!p || n < 1) return 'Não está à venda.'; if (quantos(j, k) + n > PILHA_MAX) return 'Não cabe mais na mochila.'; return j.cacos < p * n ? 'Faltam cacos.' : ''; }
export function comprar(j, k, n = 1) { if (motivoComprar(j, k, n)) return false; j.cacos -= ITENS[k].preco * n; dar(j, k, n); return true; }
export function descansar(j) { for (const b of j.time) b.vida = atributos(b).vida; j.volta = { ...j.lugar }; }
export function acordarNaVolta(j) { for (const b of j.time) b.vida = atributos(b).vida; j.lugar = { ...j.volta }; }
