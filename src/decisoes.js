// Janelas que pedem uma decisão: perguntas, golpe novo e evolução. Servem à batalha, ao mapa e ao menu.
import * as R from './batalha/regras.js';
import { CRIATURAS } from './dados/criaturas.js';
import { GOLPES } from './dados/golpes.js';
import { TIPOS } from './dados/tipos.js';
import { esc, etiqueta, nomeDe, sprite } from './dom.js';
import { cenaDeEvolucao } from './efeitos/evolucao.js';
import { som } from './som.js';

// Abre uma janela e devolve o data-v do botão apertado, ou null se a pessoa fechar com Esc.
export function janela(html, { classe = '', presa = false, aoAbrir } = {}) {
  return new Promise(ok => {
    const d = document.createElement('dialog'); d.className = 'janela ' + classe; d.innerHTML = html; document.body.append(d); let r = null;
    d.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; som('toque'); r = b.dataset.v; d.close(); });
    d.addEventListener('cancel', e => { if (presa) e.preventDefault(); }); d.addEventListener('close', () => { d.remove(); ok(r); });
    d.showModal(); aoAbrir?.(d);
  });
}
export const perguntar = async (titulo, texto, sim, nao) => (await janela(`<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="fila"><button class="vai" data-v="sim">${esc(sim)}</button><button data-v="nao">${esc(nao)}</button></div>`)) === 'sim';

const efeito = g => (g.poder ? `Poder ${g.poder}${g.carga ? ', junta força 1 turno' : ''}` : g.cura ? 'Recupera vida' : `Muda ${{ forca: 'Força', defesa: 'Defesa', agilidade: 'Agilidade' }[g.muda[1]]}`);
export const cartaoGolpe = (k, tag = 'div', extra = '') => { const g = GOLPES[k]; return `<${tag} class="golpe" ${extra} style="--c:${g.tipo ? TIPOS[g.tipo].cor : '#8a8078'}"><strong>${g.nome}</strong><span class="folego" role="img" aria-label="custa ${g.custo} de fôlego">${'<i class="on"></i>'.repeat(g.custo) || 'grátis'}</span><small>${efeito(g)}</small></${tag}>`; };

export async function escolherGolpe(b, novo) {
  const n = nomeDe(b), v = await janela(`<h2>${esc(n)} quer aprender ${GOLPES[novo].nome}</h2>${cartaoGolpe(novo)}<p>Ele já sabe quatro golpes. Qual dá lugar ao novo?</p><div class="golpes">${b.golpes.map(k => cartaoGolpe(k, 'button', `data-v="${k}" ${R.podeEsquecer(b, k) || !GOLPES[novo].custo ? '' : 'disabled title="Todo bravio guarda um golpe gratuito"'}`)).join('')}</div><button data-v="nada">Não aprender ${GOLPES[novo].nome}</button>`);
  if (v === null) return ''; // decide depois, pelo menu
  R.decidirGolpe(b, novo, v === 'nada' ? null : v); if (v === 'nada') return `${n} não aprendeu ${GOLPES[novo].nome}.`;
  som('vitoria'); return `${n} esqueceu ${GOLPES[v].nome} e aprendeu ${GOLPES[novo].nome}.`;
}

export async function evoluirComCena(b) {
  const de = CRIATURAS[b.especie], id = R.podeEvoluir(b); if (!id) return ''; R.evoluir(b); const para = CRIATURAS[id]; // a troca vale antes da cena: fechar no meio não perde nada
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; let ctl = null, aberta = true;
  await janela(`<canvas></canvas><div class="legenda"><h2>${para.nome}</h2><p>${esc(para.nota)}</p><button class="vai" data-v="ok">Continuar</button></div>`, { classe: 'evolucao', aoAbrir: d => {
    const fim = () => d.classList.add('fim'); d.querySelector('canvas').addEventListener('click', () => { ctl?.pular(); fim(); });
    cenaDeEvolucao(d.querySelector('canvas'), { de: de.id, para: id, tipo: para.tipo, rara: b.rara, fim, calmo }).then(c => { if (!aberta) return c.parar(); ctl = c; if (!calmo) som('evolucao', c.dur); }).catch(fim);
    d.addEventListener('close', () => { aberta = false; ctl?.parar(); }, { once: true });
  } });
  return `${de.nome} mudou de forma e virou ${para.nome}.`;
}
export const querEvoluir = b => perguntar(`${nomeDe(b)} está mudando`, `Ele pode virar ${CRIATURAS[R.podeEvoluir(b)].nome}. Se preferir esperar, dá para fazer isso depois, no menu do time.`, 'Deixar mudar', 'Agora não');

// Depois de uma luta: resolve golpes à espera e oferece a evolução a quem subiu de nível. Devolve frases para o resumo.
export async function resolverPendencias(time, subiram) {
  const l = [];
  for (const b of time) {
    for (const k of [...(b.quer || [])]) { const f = await escolherGolpe(b, k); if (f) l.push(f); }
    if (subiram.has(b) && R.podeEvoluir(b) && await querEvoluir(b)) l.push(await evoluirComCena(b));
  }
  return l;
}
export { etiqueta };
