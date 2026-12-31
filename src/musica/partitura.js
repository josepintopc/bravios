// Lê as linhas de temas.js. Sem áudio: serve ao tocador e aos testes.
const TOM = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function lerVoz(texto) { // [{ q: início, d: duração, m: nota MIDI }], em semicolcheias
  let q = 0; const l = [];
  for (const t of texto.trim().split(/\s+/)) { const m = /^(?:-|([a-g])(#?)(\d))\/(\d+)$/.exec(t); if (!m) throw Error('Nota que não entendi: ' + t); const d = +m[4]; if (m[1]) l.push({ q, d, m: 12 * (+m[3] + 1) + TOM[m[1]] + (m[2] ? 1 : 0) }); q += d; }
  return { notas: l, total: q };
}
export const freq = m => 440 * 2 ** ((m - 69) / 12);
