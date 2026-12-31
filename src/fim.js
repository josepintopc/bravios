// Tela que fecha a demo, com o resumo da viagem.
import { CRIATURAS } from './dados/criaturas.js';
import { janela } from './decisoes.js';
import { esc, nomeDe, sprite } from './dom.js';
export function fimDaDemo(j) {
  const meus = [...j.time, ...j.quintal], especies = new Set(meus.map(b => b.especie)), n = k => j.sinais[k] || 0, linhas = [['Lutas vencidas', n('vitorias')], ['Vínculos selados', n('vinculos')], ['Espécies com você', `${especies.size} de ${Object.keys(CRIATURAS).length}`], ['Cacos na mochila', j.cacos]];
  return janela(`<h2>Os cantos voltaram</h2><div class="desfile">${j.time.map(b => `<figure><img src="${sprite(b.especie, 'frente', b.rara)}" alt="" width="128" height="112"><figcaption>${esc(nomeDe(b))}, nível ${b.nivel}</figcaption></figure>`).join('')}</div><dl class="atrib">${linhas.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p>O pote maior segue num navio, rumo à Costa dos Naufrágios. Essa história fica para o próximo capítulo.</p><p>Obrigado por jogar a demo de Bravios!</p><button class="vai" data-v="ok">Continuar explorando</button>`, { classe: 'final' });
}
