// Tela da batalha: mostra os acontecimentos que as regras devolvem. Nenhuma conta de jogo mora aqui.
import { ajustes } from '../ajustes.js';
import { CRIATURAS } from '../dados/criaturas.js';
import { GOLPES } from '../dados/golpes.js';
import { ITENS } from '../dados/itens.js';
import { TIPOS, vantagem } from '../dados/tipos.js';
import { resolverPendencias } from '../decisoes.js';
import { esc, etiqueta, nomeDe, sprite } from '../dom.js';
import { criarPalco } from '../efeitos/palco.js';
import { musica, som, somLigado, trocarSom } from '../som.js';
import * as R from './regras.js';

const ATRIBUTO = { forca: 'Força', defesa: 'Defesa', agilidade: 'Agilidade' }, CURAS = Object.keys(ITENS).filter(k => ITENS[k].luta);
const cor = v => (v > 0.5 ? 'boa' : v > 0.22 ? 'meia' : 'pouca');

export function abrirBatalha(tela, { time, rivais, selvagem, rival = '', cenario = 'campo', mochila, aoSair, deNovo, noMapa = false, premio, visual = '', esperto, mestre = false }) {
  musica(mestre ? 'mestre' : selvagem ? 'luta' : 'duelo');
  const bt = R.criarBatalha({ time, rivais, selvagem, mochila, ...(esperto === undefined ? {} : { esperto }) }), resumo = [], subiram = new Set(), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ocupado = true, menu = 'golpes', vivo = true, pular = null;
  tela.innerHTML = `<div class="batalha"><div class="topo"><span>${selvagem ? 'Um bravio solto' : 'Duelo com ' + esc(rival)}</span><button data-som></button></div>
    <div class="arena"><div class="placa rival"></div><div class="placa eu"></div></div>
    <div class="fala" role="status" aria-live="polite"></div><div class="painel"></div></div>`;
  const $ = s => tela.querySelector(s), arena = $('.arena'), fala = $('.fala'), painel = $('.painel'), placa = { eu: $('.placa.eu'), rival: $('.placa.rival') }, mostra = { eu: [0, 1], rival: [0, 1] };
  const palco = criarPalco(arena, cenario, { calmo, ritmo: () => (ajustes.luta === 'rapida' ? 1.7 : 1) });

  const espera = ms => new Promise(ok => { const t = setTimeout(fim, ajustes.luta === 'rapida' ? ms * 0.55 : ms); function fim() { clearTimeout(t); if (pular === fim) pular = null; ok(); } pular = fim; });
  const diz = async (t, ms = 900) => { fala.textContent = t; await espera(ms); };
  const nome = q => nomeDe(R.ativo(bt[q])) + (q === 'eu' ? '' : selvagem ? ' solto' : ' rival');

  function desenharPlaca(q) {
    const b = R.ativo(bt[q]), max = R.atributos(b).vida, l = bt[q], [agora, antes] = mostra[q], v = agora / max;
    placa[q].innerHTML = `<div class="nome"><span>${esc(nomeDe(b))}${b.rara ? ' <i class="rara">✦</i>' : ''}</span><span>Nv ${b.nivel}</span></div><div class="barra ${cor(v)}" role="img" aria-label="Vida ${Math.round(v * 100)}%"><i class="lag" style="width:${antes * 100}%"></i><i class="cheia" style="width:${antes * 100}%"></i></div>
      <div class="pe">${etiqueta(CRIATURAS[b.especie].tipo)}${q === 'eu' ? `<span>${agora} de ${max}</span><span class="folego" role="img" aria-label="Fôlego ${l.folego} de ${R.FOLEGO_MAX}">${Array.from({ length: R.FOLEGO_MAX }, (_, i) => `<i class="${i < l.folego ? 'on' : ''}"></i>`).join('')}</span>` : selvagem ? `<span>${R.temperamento(b).nome}</span>` : `<span class="bolas" role="img" aria-label="${rivais.filter(x => x.vida > 0).length} de ${rivais.length} de pé">${rivais.map(x => `<i class="${x.vida > 0 ? 'on' : ''}"></i>`).join('')}</span>`}</div>
      ${q === 'eu' ? `<span class="trilho xp" aria-hidden="true"><i style="width:${R.progresso(b) * 100}%"></i></span>` : ''}${q === 'rival' && selvagem ? `<div class="confia"><span>Confiança</span><div><i style="width:${R.confianca(l)}%"></i></div><span>${R.confianca(l)}</span></div>` : ''}`;
    const barra = placa[q].querySelector('.barra'); void barra.offsetWidth; for (const i of barra.children) i.style.width = v * 100 + '%'; mostra[q][1] = v;
  }
  const ajustar = q => { const b = R.ativo(bt[q]); mostra[q] = [b.vida, b.vida / R.atributos(b).vida]; };
  const vida = (q, v) => { mostra[q][0] = v; desenharPlaca(q); };
  const chega = async (q, solto = false) => { ajustar(q); placa[q].classList.add('nova'); desenharPlaca(q); setTimeout(() => placa[q].classList.remove('nova'), 400); som('corre'); await palco.entrar(q, R.ativo(bt[q]), { solto }); };

  async function baterCena(e) {
    const g = GOLPES[e.golpe], outro = e.q === 'eu' ? 'rival' : 'eu', forte = g.custo >= 3; if (!g.poder && !e.errou) return som('aura');
    if (g.tipo) som(TIPOS[g.tipo].som);
    await palco.golpe({ de: e.q, tipo: g.tipo, forte, perto: !!g.perto, errou: !!e.errou, aoBater() {
      if (!vivo) return; if (e.errou) { som('miss'); return palco.numero(outro, 'Errou', 'fraco'); }
      som(e.guardou ? 'escudo' : forte ? 'forte' : 'golpe'); vida(outro, e.vida); placa[outro].classList.remove('treme'); void placa[outro].offsetWidth; placa[outro].classList.add('treme'); palco.numero(outro, e.dano, e.vant > 1 && !e.guardou ? 'forte' : e.vant < 1 || e.guardou ? 'fraco' : '');
    } });
  }

  async function contar(ev) {
    for (const e of ev) {
      if (!vivo) return; const g = GOLPES[e.golpe];
      if (e.t === 'golpe') {
        await diz(`${nome(e.q)} usou ${g.nome}!`, 380); await baterCena(e); if (!vivo) return;
        if (e.errou) await diz('Passou longe.', 700);
        else if (g.poder) { const l = [e.contra && 'Contragolpe!', e.guardou && 'A Guarda segurou 70%.', !e.guardou && e.vant > 1 && 'Foi muito forte!', !e.guardou && e.vant < 1 && 'Fez pouco efeito.'].filter(Boolean); if (l.length) await diz(l.join(' '), 850); }
      } else if (e.t === 'carrega') { palco.carga(e.q, true); som('carga'); desenharPlaca(e.q); await diz(`${nome(e.q)} está juntando força: ${g.nome}! ${e.q === 'rival' ? 'Hora da Guarda.' : ''}`, 1500); }
      else if (e.t === 'guarda') { palco.carga(e.q, false); som('guarda'); palco.guarda(e.q); palco.numero(e.q, 'Guarda', 'bom'); await diz(`${nome(e.q)} ficou em Guarda.`, 750); }
      else if (e.t === 'grau') { som(e.graus > 0 ? 'item' : 'miss'); if (e.graus) { palco.grau(e.q, e.graus > 0); palco.numero(e.q, ATRIBUTO[e.atributo] + (e.graus > 0 ? ' ▲' : ' ▼'), e.graus > 0 ? 'bom' : 'fraco'); } await diz(e.graus ? `${ATRIBUTO[e.atributo]} de ${nome(e.q)} ${e.graus > 0 ? 'subiu' : 'caiu'}.` : `${ATRIBUTO[e.atributo]} de ${nome(e.q)} não muda mais.`, 850); }
      else if (e.t === 'cura') { som('cura'); palco.cura(e.q); vida(e.q, e.vida); palco.numero(e.q, '+' + e.valor, 'bom'); await diz(`${nome(e.q)} recuperou ${e.valor} de vida.`, 850); }
      else if (e.t === 'entra') { if (e.q === 'eu') await palco.sair('eu'); fala.textContent = e.q === 'eu' ? `Vai, ${nome('eu')}!` : `${rival} chamou ${nomeDe(R.ativo(bt.rival))}.`; await chega(e.q); await espera(350); }
      else if (e.t === 'confianca') { som(e.gesto === 'fruta' ? 'item' : 'aura'); fala.textContent = `${e.gesto === 'fruta' ? 'Você ofereceu uma fruta.' : 'Você falou baixinho e esperou.'} Confiança: ${e.total}.`; await palco.gesto(e.gesto); desenharPlaca('rival'); palco.numero('rival', `+${e.ganho}`, 'bom'); await espera(650); }
      else if (e.t === 'fita') { som('carga'); fala.textContent = 'Você estende a Fita...'; await palco.fita(e.ok); if (!vivo) return; if (e.ok) { som('fanfarra'); palco.numero('rival', 'Vínculo!', 'forte'); await diz(`${nomeDe(R.ativo(bt.rival))} aceitou a Fita!`, 1200); } else { som('miss'); desenharPlaca('rival'); await diz('A Fita se soltou. Ele ainda desconfia.', 1000); } }
      else if (e.t === 'fuga') await diz(e.ok ? 'Você saiu de fininho.' : 'Não deu para fugir!', 900);
      else if (e.t === 'cai') { som('cai'); fala.textContent = `${nome(e.q)} não aguenta mais.`; await palco.cair(e.q); await espera(420); }
      else if (e.t === 'xp') {
        const n = nomeDe(e.bravio); if (!e.xp) continue; resumo.push(`${n} ganhou ${e.xp} de experiência.`);
        if (e.bravio === R.ativo(bt.eu)) desenharPlaca('eu'); if (e.niveis) { subiram.add(e.bravio); som('vitoria'); resumo.push(`${n} chegou ao nível ${e.bravio.nivel}.`); if (e.bravio === R.ativo(bt.eu)) { ajustar('eu'); desenharPlaca('eu'); palco.grau('eu', true); } await diz(`${n} subiu para o nível ${e.bravio.nivel}!`, 1000); }
        for (const k of e.aprendeu) { resumo.push(`${n} aprendeu ${GOLPES[k].nome}.`); await diz(`${n} aprendeu ${GOLPES[k].nome}!`, 1000); }
      }
    }
  }

  async function encerrar() {
    musica(null);
    if (bt.fase === 'vitoria') { som('vitoria'); if (premio) resumo.push(...premio(R.ativo(bt.rival))); } else if (bt.fase === 'derrota') som('derrota');
    resumo.push(...await resolverPendencias(time, subiram)); if (!vivo) return; if (R.ativo(bt.eu).vida > 0) palco.por('eu', R.ativo(bt.eu)); ajustar('eu'); desenharPlaca('eu');
    if (noMapa && bt.fase === 'fuga') return fechar(sair);
    const t = { vitoria: 'Vitória!', derrota: 'Desta vez não deu', vinculo: 'Vínculo selado!', fuga: 'Você se afastou' }[bt.fase];
    fala.textContent = t; painel.innerHTML = `<div class="fim"><h2>${t}</h2>${bt.fase === 'vinculo' ? `<p>${esc(nomeDe(R.ativo(bt.rival)))} agora anda com você. ${esc(CRIATURAS[R.ativo(bt.rival).especie].nota)}</p>` : ''}${resumo.length ? `<ul>${resumo.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}<div class="fila">${noMapa ? '<button class="vai" data-sair>Continuar</button>' : '<button class="vai" data-denovo>Lutar de novo</button><button data-sair>Voltar</button>'}</div></div>`;
    painel.querySelector('button').focus({ preventScroll: true });
  }

  /* ---------- comandos ---------- */
  const botaoGolpe = (k, i) => {
    const g = GOLPES[k], falta = R.impedimento(bt, { tipo: 'golpe', golpe: k }), v = vantagem(g.tipo, CRIATURAS[R.ativo(bt.rival).especie].tipo);
    const texto = g.poder ? `Poder ${g.poder}${v > 1 ? ', forte aqui' : v < 1 ? ', fraco aqui' : ''}${g.carga ? ', junta força 1 turno' : ''}` : g.muda ? (g.muda[0] === 'proprio' ? `Sua ${ATRIBUTO[g.muda[1]]} sobe` : `${ATRIBUTO[g.muda[1]]} do rival cai`) : 'Recupera vida';
    return `<button class="golpe" data-golpe="${k}" ${falta ? 'disabled' : ''} style="--c:${g.tipo ? TIPOS[g.tipo].cor : '#8a8078'}"><strong><span class="n">${i + 1}. </span>${g.nome}</strong><span class="folego" role="img" aria-label="custa ${g.custo} de fôlego">${'<i class="on"></i>'.repeat(g.custo) || 'grátis'}</span><small>${falta || texto}</small></button>`;
  };
  const acao = (tipo, titulo, texto) => { const m = R.impedimento(bt, { tipo }); return `<button data-acao="${tipo}" ${m ? 'disabled' : ''} title="${esc(m)}">${titulo}<small>${texto}</small></button>`; };
  function comandos() {
    if (!vivo) return; const obrigado = bt.fase === 'trocar';
    if (obrigado || menu === 'time') {
      fala.textContent = obrigado ? 'Quem entra agora?' : 'Trocar gasta o turno.';
      painel.innerHTML = `<div class="escolha">${time.map((b, i) => { const m = R.impedimento(bt, { tipo: 'trocar', i }); return `<button data-troca="${i}" ${m ? 'disabled' : ''}><img src="${sprite(b.especie, 'frente', b.rara)}" alt="" width="64" height="56"><span>${esc(nomeDe(b))} Nv ${b.nivel} ${etiqueta(CRIATURAS[b.especie].tipo)}</span><span>${b.vida} de ${R.atributos(b).vida}</span></button>`; }).join('')}${obrigado ? '' : '<button data-volta style="display:block">Voltar</button>'}</div>`;
    } else if (menu === 'mochila') {
      fala.textContent = 'Usar um item gasta o turno.';
      painel.innerHTML = `<div class="escolha">${CURAS.filter(k => bt.mochila[k] > 0).map(k => { const m = R.impedimento(bt, { tipo: k }); return `<button data-acao="${k}" ${m ? 'disabled' : ''} style="grid-template-columns:1fr auto"><span>${ITENS[k].nome} ×${bt.mochila[k]}<small style="display:block">${m || ITENS[k].texto}</small></span></button>`; }).join('')}<button data-volta style="display:block">Voltar</button></div>`;
    } else {
      const m = bt.mochila; fala.textContent = bt.rival.carga ? `${nome('rival')} vai soltar ${GOLPES[bt.rival.carga].nome}!` : selvagem ? R.temperamento(R.ativo(bt.rival)).dica : `O que ${nomeDe(R.ativo(bt.eu))} vai fazer?`;
      painel.innerHTML = `<div class="golpes">${R.ativo(bt.eu).golpes.map(botaoGolpe).join('')}</div><div class="acoes" style="margin-top:8px">${acao('guarda', 'Guarda', '+2 de fôlego')}${selvagem ? acao('calma', 'Acalmar', '1 de fôlego') + acao('fruta', ITENS.fruta.nome, `tem ${m.fruta || 0}`) + acao('fita', ITENS.fita.nome, `${Math.round(R.chanceDaFita(bt.rival) * 100)}%, tem ${m.fita || 0}`) : ''}<button data-menu="mochila" ${CURAS.some(k => m[k] > 0) ? '' : 'disabled'}>Mochila<small>curar</small></button><button data-menu="time" ${time.some((_, i) => !R.impedimento(bt, { tipo: 'trocar', i })) ? '' : 'disabled'}>Time<small>trocar</small></button>${selvagem ? acao('fugir', 'Sair', 'da luta') : ''}</div>`;
    }
  }
  async function turno(a) {
    if (ocupado) return; ocupado = true; painel.inert = true; menu = 'golpes';
    try {
      await contar(bt.fase === 'trocar' ? R.substituir(bt, a.i) : R.jogarTurno(bt, a));
      while (vivo && bt.fase === 'escolher' && bt.eu.carga) { desenharPlaca('eu'); await contar(R.jogarTurno(bt, { tipo: 'golpe', golpe: bt.eu.carga })); } // quem juntou força age sozinho
      if (!vivo) return; desenharPlaca('eu'); desenharPlaca('rival');
      if (['vitoria', 'derrota', 'vinculo', 'fuga'].includes(bt.fase)) await encerrar(); else comandos();
    } finally { painel.inert = false; ocupado = false; }
  }
  const fechar = f => { vivo = false; palco.fechar(); removeEventListener('keydown', teclas); tela.firstElementChild?.removeEventListener('click', clique); f(); };
  const sair = () => aoSair(bt.fase, R.ativo(bt.rival)), somTexto = () => { $('[data-som]').textContent = somLigado() ? 'Som ligado' : 'Som desligado'; };
  function clique(e) {
    if (e.target.closest('.arena, .fala')) return pular?.();
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('som' in d) { trocarSom(); return somTexto(); }
    if (ocupado) return; som('toque');
    if ('sair' in d) return fechar(sair); if ('denovo' in d) return fechar(deNovo);
    if (d.golpe) return turno({ tipo: 'golpe', golpe: d.golpe }); if (d.acao) return turno({ tipo: d.acao }); if (d.troca) return turno({ tipo: 'trocar', i: +d.troca });
    if (d.menu) { menu = d.menu; comandos(); } if ('volta' in d) { menu = 'golpes'; comandos(); }
  }
  function teclas(e) { if (e.ctrlKey || e.altKey || e.metaKey || !/^[1-4]$/.test(e.key) || document.querySelector('dialog[open]')) return; painel.querySelectorAll('.golpe')[+e.key - 1]?.click(); }
  tela.firstElementChild.addEventListener('click', clique); addEventListener('keydown', teclas); somTexto();

  (async () => {
    await palco.preparar([...time, ...rivais].map(b => [b.especie, b.rara])); if (!vivo) return; const r = R.ativo(bt.rival);
    if (visual) { fala.textContent = `${rival} quer um duelo!`; const sai = await palco.treinador(visual); await espera(1000); if (!vivo) return; fala.textContent = `${rival} chamou ${nomeDe(r)}.`; sai(); }
    else fala.textContent = selvagem ? `Um ${nomeDe(r)} apareceu!${r.rara ? ' E tem uma cor rara!' : ''}` : `${rival} chamou ${nomeDe(r)}.`;
    await chega('rival', selvagem); if (!vivo) return; if (r.rara) som('estrela'); await espera(550); fala.textContent = `Vai, ${nome('eu')}!`; await chega('eu'); if (!vivo) return; await espera(150); ocupado = false; comandos();
  })();
}
