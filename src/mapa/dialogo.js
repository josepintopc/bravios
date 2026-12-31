// Caixa de conversa. falar() espera a pessoa ler tudo e devolve a opção escolhida, quando há opções.
import { ajustes } from '../ajustes.js';
import { esc } from '../dom.js';
import { som } from '../som.js';
export function criarDialogo(raiz) {
  const cx = document.createElement('div'); cx.className = 'dialogo'; cx.hidden = true; cx.setAttribute('role', 'status'); raiz.append(cx);
  let avanca = null;
  const pagina = (nome, texto, { imagem, retrato, opcoes, ultima }) => new Promise(ok => {
    cx.innerHTML = `${imagem ? `<img src="${imagem}" alt="" width="128" height="112">` : retrato ? `<span class="retrato" style="background-image:url(${new URL(`../../arte/mapa/gente-${retrato}.png`, import.meta.url).href})"></span>` : ''}<div class="dito">${nome ? `<b>${esc(nome)}</b>` : ''}<p aria-label="${esc(texto)}"></p>${opcoes ? `<div class="opcoes">${opcoes.map(([t], i) => `<button data-op="${i}" ${i ? '' : 'class="vai"'}>${esc(t)}</button>`).join('')}</div>` : `<i class="mais" aria-hidden="true">${ultima ? '■' : '▼'}</i>`}</div>`;
    const p = cx.querySelector('p'), botoes = [...cx.querySelectorAll('[data-op]')]; let n = 0, t = 0;
    const tudo = () => { clearInterval(t); t = 0; p.textContent = texto; botoes.forEach(b => { b.disabled = false; }); botoes[0]?.focus({ preventScroll: true }); };
    botoes.forEach(b => { b.disabled = true; b.onclick = e => { e.stopPropagation(); som('item'); avanca = null; ok(opcoes[+b.dataset.op][1]); }; });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) tudo(); else t = setInterval(() => { n += ajustes.texto === 'rapido' ? 8 : 2; p.textContent = texto.slice(0, n); if (n % 6 === 0) som('toque'); if (n >= texto.length) tudo(); }, 28);
    avanca = () => { if (t) return tudo(); if (opcoes) return; som('toque'); avanca = null; ok(); };
  });
  cx.addEventListener('click', () => avanca?.());
  cx.addEventListener('keydown', e => { const l = [...cx.querySelectorAll('[data-op]')], i = l.indexOf(document.activeElement); if (i >= 0 && /Arrow/.test(e.key)) { e.preventDefault(); l[(i + (/Up|Left/.test(e.key) ? l.length - 1 : 1)) % l.length].focus(); } });
  return {
    fechar() { avanca = null; cx.hidden = true; }, aberto: () => !cx.hidden, avancar: () => avanca?.(),
    async falar(nome, linhas, { imagem, retrato, opcoes } = {}) {
      cx.hidden = false; let r; for (let i = 0; i < linhas.length; i++) { const ultima = i === linhas.length - 1; r = await pagina(nome, linhas[i], { imagem, retrato, ultima, opcoes: ultima ? opcoes : null }); }
      cx.hidden = true; return r;
    },
  };
}
