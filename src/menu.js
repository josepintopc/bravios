// Painéis do jogo: menu (time, mochila, partida), venda e quintal. Abrem por cima do mapa.
import * as R from './batalha/regras.js';
import { CRIATURAS } from './dados/criaturas.js';
import { GOLPES } from './dados/golpes.js';
import { objetivo } from './dados/historia.js';
import { ITENS } from './dados/itens.js';
import { cartaoGolpe, escolherGolpe, evoluirComCena, perguntar, querEvoluir } from './decisoes.js';
import { esc, etiqueta, nomeDe, sprite } from './dom.js';
import * as P from './partida.js';
import { htmlAjustes, ligarAjustes } from './ajustes.js';
import { som, somLigado, trocarSom } from './som.js';

const cor = f => (f > 0.5 ? '#2f9e5b' : f > 0.2 ? '#e0a020' : '#d0402c');
export const barraVida = b => { const m = R.atributos(b).vida; return `<span class="trilho" role="img" aria-label="Vida ${b.vida} de ${m}"><i style="width:${b.vida / m * 100}%;background:${cor(b.vida / m)}"></i></span>`; };
const barraXp = b => `<span class="trilho xp" role="img" aria-label="Experiência: ${Math.round(R.progresso(b) * 100)}% do nível"><i style="width:${R.progresso(b) * 100}%"></i></span>`;
const linha = (b, attr, extra = '') => `<button class="membro ${b.vida ? '' : 'caido'}" ${attr}><img src="${sprite(b.especie, 'frente', b.rara)}" alt="" width="64" height="56"><span><b>${esc(nomeDe(b))}${b.rara ? ' ✦' : ''}</b> Nv ${b.nivel}${barraVida(b)}<small>${b.vida ? `${b.vida} de ${R.atributos(b).vida}` : 'Caído'}</small></span>${extra}</button>`;

// tela: 'menu', 'loja' ou 'quintal'. Devolve 'inicio' se a pessoa pediu para sair do jogo.
export function abrirPainel(j, { tela = 'menu', salvar }) {
  return new Promise(ok => {
    const d = document.createElement('dialog'); d.className = 'painelao'; document.body.append(d); ligarAjustes(d);
    let aba = 'time', sel = 0, item = '', aviso = '', ocupado = false, saida;
    const cabeca = t => `<header><h2>${t}</h2><span class="cacos">${j.cacos} ${j.cacos === 1 ? 'caco' : 'cacos'}</span><button data-fechar>Fechar</button></header>`;

    const verTime = () => {
      if (!j.time.length) return '<p class="vazio">Você ainda anda só. Alzira espera na oficina, a casa azul.</p>';
      sel = Math.min(sel, j.time.length - 1); const b = j.time[sel], c = CRIATURAS[b.especie], a = R.atributos(b), t = R.temperamento(b), para = R.podeEvoluir(b);
      return `<div class="duas"><div class="lista">${j.time.map((x, i) => linha(x, `data-sel="${i}" aria-pressed="${i === sel}"`, x.quer || R.podeEvoluir(x) ? '<em class="ponto" title="Tem novidade">!</em>' : '')).join('')}<div class="fila"><button data-ordem="-1" ${sel ? '' : 'disabled'}>Passar para a frente</button><button data-ordem="1" ${sel < j.time.length - 1 ? '' : 'disabled'}>Passar para trás</button></div><small>Quem está no topo da lista começa a luta.</small></div>
        <div class="ficha2"><div class="rosto"><img src="${sprite(b.especie, 'frente', b.rara)}" alt="" width="128" height="112"><div><h3>${esc(c.nome)} ${etiqueta(c.tipo)}</h3><p>Nível ${b.nivel}, ${t.nome.toLowerCase()}</p>${barraXp(b)}<small>${b.nivel >= R.NIVEL_MAX ? 'Nível máximo desta versão' : `Faltam ${R.xpDoNivel(b.nivel + 1) - b.xp} de experiência`}</small></div></div>
        ${(b.quer || []).map(k => `<button class="vai" data-golpe-novo="${k}">Decidir: aprender ${GOLPES[k].nome}</button>`).join('')}${para ? `<button class="vai" data-evoluir>Mudar para ${CRIATURAS[para].nome}</button>` : ''}
        <dl class="atrib">${[['Vida', `${b.vida} de ${a.vida}`], ['Força', a.forca], ['Defesa', a.defesa], ['Agilidade', a.agilidade]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="golpes">${b.golpes.map(k => cartaoGolpe(k)).join('')}</div><p class="nota">${esc(c.nota)}</p></div></div>`;
    };
    const especial = () => (j.sinais.espatula ? '<div class="coisa"><span><b>Espátula de Quitéria</b><small>Abre paredes de barro novo.</small></span><small>Objeto especial</small></div>' : '');
    const verMochila = () => {
      const l = Object.keys(ITENS).filter(k => P.quantos(j, k)); if (!l.length) return especial() + '<p class="vazio">A mochila está vazia. Zefa troca cacos por mercadoria na vila.</p>';
      if (item && P.quantos(j, item)) return `<p>Usar <b>${ITENS[item].nome}</b> em quem? ${ITENS[item].texto}</p><div class="lista">${j.time.map((b, i) => { const m = P.motivoUsar(j, item, b); return linha(b, `data-alvo="${i}" ${m ? 'disabled' : ''}`, m ? `<small>${m}</small>` : ''); }).join('')}</div><button data-item="">Voltar</button>`;
      item = ''; return `<div class="lista">${especial()}${l.map(k => `<div class="coisa"><span><b>${ITENS[k].nome}</b> ×${P.quantos(j, k)}<small>${ITENS[k].texto}</small></span>${ITENS[k].cura ? `<button data-item="${k}" ${j.time.length ? '' : 'disabled'}>Usar</button>` : '<small>Para usar na luta</small>'}</div>`).join('')}</div>`;
    };
    const verPartida = () => `<div class="lista"><p class="vazio"><b>Próximo passo</b><br>${objetivo(j)}</p><p>O jogo salva sozinho ao trocar de área, depois de cada luta e ao fechar este menu.</p><button class="vai" data-salvar>Salvar agora</button>${htmlAjustes()}<button data-som>${somLigado() ? 'Desligar todo o som' : 'Ligar o som'}</button><button data-inicio>Salvar e voltar ao início</button></div>`;
    const verLoja = () => `<p>Cada luta vencida deixa cacos. Aqui eles viram mercadoria.</p><div class="lista">${Object.entries(ITENS).map(([k, i]) => `<div class="coisa"><span><b>${i.nome}</b> ${i.preco} cacos<small>${i.texto} Você tem ${P.quantos(j, k)}.</small></span><span class="fila">${[1, 5].map(n => { const m = P.motivoComprar(j, k, n); return `<button data-compra="${k}" data-n="${n}" ${m ? `disabled title="${m}"` : ''}>${n === 1 ? 'Comprar' : 'Levar 5'}</button>`; }).join('')}</span></div>`).join('')}</div>`;
    const verQuintal = () => `<p>Quem fica no quintal descansa e recupera a vida. No time cabem ${R.TIME_MAX}.</p><div class="duas"><div class="lista"><h3>Com você (${j.time.length} de ${R.TIME_MAX})</h3>${j.time.map((b, i) => { const m = P.motivoGuardar(j, i); return linha(b, `data-guardar="${i}" ${m ? 'disabled' : ''}`, `<small>${m || 'Deixar aqui'}</small>`); }).join('')}</div><div class="lista"><h3>No quintal (${j.quintal.length})</h3>${j.quintal.map((b, i) => linha(b, `data-levar="${i}" ${j.time.length >= R.TIME_MAX ? 'disabled' : ''}`, `<small>${j.time.length >= R.TIME_MAX ? 'Time cheio' : 'Levar'}</small>`)).join('') || '<p class="vazio">Ninguém por aqui ainda.</p>'}</div></div>`;

    function ver(foco) {
      const rolagem = d.scrollTop, corpo = tela === 'loja' ? cabeca('Venda da Zefa') + verLoja() : tela === 'quintal' ? cabeca('Quintal') + verQuintal() : cabeca('Menu') + `<nav class="fila abas">${[['time', 'Time'], ['mochila', 'Mochila'], ['partida', 'Partida']].map(([k, t]) => `<button data-aba="${k}" aria-pressed="${aba === k}">${t}</button>`).join('')}</nav>` + { time: verTime, mochila: verMochila, partida: verPartida }[aba]();
      d.innerHTML = corpo + `<p class="aviso" role="status">${esc(aviso)}</p>`; aviso = ''; d.scrollTop = rolagem; (foco && d.querySelector(foco + ':not(:disabled)') || d.querySelector('[data-fechar]')).focus({ preventScroll: true });
    }
    d.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || ocupado || b.dataset.ajuste) return; const q = b.dataset; som('toque'); let foco = Object.entries(q).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}="${v}"]`).join('');
      if ('fechar' in q) { salvar(); return d.close(); } if ('inicio' in q) { salvar(); saida = 'inicio'; return d.close(); }
      if (q.aba) { aba = q.aba; item = ''; } if (q.sel) sel = +q.sel;
      if (q.ordem) { const n = sel + +q.ordem; if (P.trocarOrdem(j, sel, n)) sel = n; }
      if ('item' in q) { item = q.item; foco = '[data-alvo]'; }
      if (q.alvo) { const alvo = j.time[+q.alvo], n = P.usar(j, item, alvo); if (n) { som('cura'); aviso = `${nomeDe(alvo)} recuperou ${n} de vida.`; } }
      if (q.compra && P.comprar(j, q.compra, +q.n)) { som('bits'); aviso = `Você levou ${q.n} de ${ITENS[q.compra].nome}. Restam ${j.cacos} cacos.`; }
      if (q.guardar) { const n = nomeDe(j.time[+q.guardar]); if (P.guardar(j, +q.guardar)) { som('item'); aviso = `${n} ficou no quintal.`; } } if (q.levar) { const n = nomeDe(j.quintal[+q.levar]); if (P.levar(j, +q.levar)) { som('item'); aviso = `${n} voltou para o time.`; } }
      if ('salvar' in q) aviso = salvar() ? 'Partida salva neste aparelho.' : 'Não consegui salvar. O navegador pode estar bloqueando o armazenamento.'; if ('som' in q) trocarSom();
      if (q.golpeNovo || 'evoluir' in q) { ocupado = true; const x = j.time[sel]; aviso = q.golpeNovo ? await escolherGolpe(x, q.golpeNovo) : await querEvoluir(x) ? await evoluirComCena(x) : ''; ocupado = false; if (!d.isConnected) return; }
      salvar(); ver(foco); // cada mudança já fica salva, mesmo que a página feche em seguida
    });
    d.addEventListener('close', () => { d.remove(); salvar(); ok(saida); }); ver(); d.showModal(); d.querySelector('[data-fechar]').focus();
  });
}
export { perguntar };
