// Regras da batalha, sem nada de tela. O sorteio entra por fora (rng), então os testes conseguem repetir uma luta.
import { CRIATURAS } from '../dados/criaturas.js';
import { GOLPES } from '../dados/golpes.js';
import { ITENS } from '../dados/itens.js';
import { vantagem } from '../dados/tipos.js';

export const NIVEL_MAX = 20, TIME_MAX = 4, FOLEGO_MAX = 5, FOLEGO_INICIO = 3;
export const GUARDA = 0.3;       // fração do dano que passa pela Guarda
export const CONTRA = 1.4;       // força da resposta depois de guardar um golpe carregado
export const AFINIDADE = 1.2;    // golpe do mesmo tipo do bravio
export const CORPO = 1.8;        // vida extra para a luta durar perto de 6 turnos
export const CHANCE_RARA = 1 / 200;

const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const fator = nivel => 0.4 + 0.06 * nivel;

/* ---------- bravios ---------- */
export const xpDoNivel = n => (n <= 1 ? 0 : 7 * n * n);
export const especie = b => CRIATURAS[b.especie];

// Quatro golpes no máximo. O que não gasta fôlego nunca é esquecido, para ninguém ficar sem ter o que fazer.
function esquecer(golpes) {
  const i = golpes.findIndex(k => GOLPES[k].custo > 0);
  return golpes.splice(i, 1)[0];
}

export function golpesDoNivel(id, nivel) {
  const l = CRIATURAS[id].aprende.filter(([n]) => n <= nivel).map(([, k]) => k);
  while (l.length > 4) esquecer(l);
  return l;
}

export function criarBravio(id, nivel, { rng = Math.random, rara = rng() < CHANCE_RARA } = {}) {
  const b = { especie: id, nivel, xp: xpDoNivel(nivel), golpes: golpesDoNivel(id, nivel), rara, vida: 0 };
  b.vida = atributos(b).vida;
  return b;
}

export function atributos(b) {
  const [vida, forca, defesa, agilidade] = especie(b).base, f = fator(b.nivel);
  return { vida: Math.round(vida * f * CORPO), forca: Math.round(forca * f), defesa: Math.round(defesa * f), agilidade: Math.round(agilidade * f) };
}

// Quanto falta para o próximo nível, de 0 a 1.
export const progresso = b => (b.nivel >= NIVEL_MAX ? 1 : limita((b.xp - xpDoNivel(b.nivel)) / (xpDoNivel(b.nivel + 1) - xpDoNivel(b.nivel)), 0, 1));

// Com quatro golpes, o novo fica em `quer` até o jogador decidir. Todo bravio guarda pelo menos um golpe gratuito.
export const podeEsquecer = (b, k) => b.golpes.includes(k) && (GOLPES[k].custo > 0 || b.golpes.some(x => x !== k && GOLPES[x].custo === 0));
export function decidirGolpe(b, novo, sai) { // sai: golpe que dá lugar ao novo, ou null para não aprender
  if (!b.quer?.includes(novo)) throw Error('Este golpe não está esperando.');
  if (sai !== null) { if (!podeEsquecer(b, sai) && GOLPES[novo].custo > 0) throw Error('Este golpe não pode ser esquecido.'); b.golpes[b.golpes.indexOf(sai)] = novo; }
  b.quer = b.quer.filter(k => k !== novo); if (!b.quer.length) delete b.quer;
}
export const podeEvoluir = b => { const e = especie(b).evolui; return e && b.nivel >= e.nivel && b.vida > 0 ? e.para : null; };

// Soma experiência e devolve o que aconteceu: níveis novos, golpes novos, golpes à espera e a evolução que ficou disponível.
export function ganharXp(b, xp) {
  const r = { xp, niveis: 0, aprendeu: [], quer: [], evolui: null };
  if (b.nivel >= NIVEL_MAX) return { ...r, xp: 0 };
  b.xp += xp;
  while (b.nivel < NIVEL_MAX && b.xp >= xpDoNivel(b.nivel + 1)) {
    const antes = atributos(b).vida;
    b.nivel++; r.niveis++;
    if (b.vida > 0) b.vida += atributos(b).vida - antes;
    for (const [n, k] of especie(b).aprende) {
      if (n !== b.nivel || b.golpes.includes(k)) continue;
      if (b.golpes.length < 4) { b.golpes.push(k); r.aprendeu.push(k); } else { (b.quer ||= []).push(k); r.quer.push(k); }
    }
  }
  const e = especie(b).evolui;
  if (e && b.nivel >= e.nivel) r.evolui = e.para;
  return r;
}

export function evoluir(b) {
  const e = especie(b).evolui;
  if (!e || b.nivel < e.nivel) return false;
  const falta = atributos(b).vida - b.vida, caido = b.vida <= 0;
  b.especie = e.para;
  b.vida = caido ? 0 : Math.max(1, atributos(b).vida - falta);
  return true;
}

/* ---------- confiança ---------- */
export const TEMPERAMENTOS = {
  arisco: { nome: 'Arisco', dica: 'Prefere calma. Apanhar o assusta.', calma: 26, fruta: 18, cansaco: 20, susto: 8 },
  valente: { nome: 'Valente', dica: 'Respeita quem luta de verdade.', calma: 10, fruta: 14, cansaco: 70, susto: 0 },
  curioso: { nome: 'Curioso', dica: 'Não resiste a uma fruta.', calma: 16, fruta: 32, cansaco: 40, susto: 2 },
};
export const temperamento = b => TEMPERAMENTOS[especie(b).temperamento];

// Confiança total: o que você conquistou mais o cansaço do bicho.
export function confianca(lado) {
  const b = ativo(lado), falta = 1 - b.vida / atributos(b).vida;
  return limita(Math.round(lado.confianca + temperamento(b).cansaco * falta), 0, 100);
}
export const chanceDaFita = lado => limita(0.05 + 0.9 * (confianca(lado) / 100) ** 1.3, 0.05, 0.95);

/* ---------- luta ---------- */
const novoLado = time => ({ time, i: Math.max(0, time.findIndex(b => b.vida > 0)), folego: FOLEGO_INICIO, graus: { forca: 0, defesa: 0, agilidade: 0 }, carga: null, guarda: false, contra: false, confianca: 0 });
export const ativo = lado => lado.time[lado.i];
export const grau = n => (n >= 0 ? 1 + 0.25 * n : 1 / (1 - 0.25 * n));

export function criarBatalha({ time, rivais, selvagem = false, mochila = {}, esperto = selvagem ? 0.35 : 0.8, rng = Math.random }) {
  return { esperto, eu: novoLado(time), rival: novoLado(rivais), selvagem, mochila, rng, turno: 1, fase: 'escolher', participantes: new Set([ativo({ time, i: Math.max(0, time.findIndex(b => b.vida > 0)) })]) };
}

export const valor = (lado, k) => atributos(ativo(lado))[k] * grau(lado.graus[k]);
export const podeUsar = (lado, k) => lado.folego >= GOLPES[k].custo;

// Dano médio, sem sorteio, Guarda nem contragolpe.
export function danoBase(de, para, k) {
  const g = GOLPES[k], a = ativo(de), d = ativo(para);
  if (!g.poder) return 0;
  return g.poder * (valor(de, 'forca') / valor(para, 'defesa')) * fator(a.nivel) * vantagem(g.tipo, especie(d).tipo) * (g.tipo === especie(a).tipo ? AFINIDADE : 1);
}

// Decide o que o rival faz. `esperto` vai de 0 a 1.
export function escolherAcao(bt, quem = 'rival', esperto = bt.esperto) {
  const de = bt[quem], para = bt[quem === 'rival' ? 'eu' : 'rival'], r = bt.rng, b = ativo(de), alvo = ativo(para);
  if (de.carga) return { tipo: 'golpe', golpe: de.carga };
  if (para.carga && r() < esperto) return { tipo: 'guarda' };
  const opcoes = b.golpes.filter(k => podeUsar(de, k)).map(k => {
    const g = GOLPES[k], dano = danoBase(de, para, k);
    let nota = Math.min(dano, alvo.vida) * g.precisao;
    if (dano >= alvo.vida) nota *= 1.5;                         // termina a luta
    if (g.carga) nota *= 0.55;                                  // gasta dois turnos
    if (g.muda) { const [q, at, n] = g.muda, l = q === 'proprio' ? de : para; if (Math.abs(l.graus[at] + n) <= 2) nota += alvo.vida * 0.12 * (bt.turno < 4 ? 1.4 : 0.6); }
    if (g.cura) nota += b.vida < atributos(b).vida * 0.4 ? alvo.vida : 0;
    return { k, nota: nota * (1 - 0.6 * (1 - esperto) * r()) + 0.01 };
  }).sort((x, y) => y.nota - x.nota);
  const melhor = opcoes[0];
  if (!melhor || (de.folego < 2 && r() < 0.35 * esperto)) return { tipo: 'guarda' };
  return { tipo: 'golpe', golpe: melhor.k };
}

// Joga um turno. Muda `bt` e devolve a lista de acontecimentos, na ordem, para a tela contar.
export function jogarTurno(bt, acao, acaoRival) {
  if (bt.fase !== 'escolher') throw Error('A batalha não está esperando uma ação: ' + bt.fase);
  const ev = [], { eu, rival, rng } = bt;
  if (eu.carga) acao = { tipo: 'golpe', golpe: eu.carga };
  const motivo = impedimento(bt, acao);
  if (motivo) throw Error(motivo);
  acaoRival ||= escolherAcao(bt);
  eu.guarda = rival.guarda = false;

  const peso = a => ({ fugir: 4, trocar: 3, cha: 3, caldo: 3, calma: 3, fruta: 3, fita: 3, guarda: 2, golpe: 0 })[a.tipo];
  const ordem = [['eu', acao], ['rival', acaoRival]].map(([q, a]) => ({ q, a, p: peso(a), v: valor(bt[q], 'agilidade') * (0.9 + rng() * 0.2) })).sort((x, y) => y.p - x.p || y.v - x.v);

  for (const { q, a } of ordem) {
    if (bt.fase !== 'escolher' || ativo(bt[q]).vida <= 0) break;
    agir(bt, q, a, ev);
    if (ativo(eu).vida <= 0 || ativo(rival).vida <= 0) { resolverQuedas(bt, ev); break; }
  }
  if (bt.fase === 'escolher' || bt.fase === 'trocar') {
    for (const q of ['eu', 'rival']) { const l = bt[q]; l.folego = Math.min(FOLEGO_MAX, l.folego + (l.guarda ? 2 : 1)); l.guarda = false; }
    bt.turno++;
  }
  return ev;
}

// Por que esta ação não pode ser feita agora? '' quando pode.
export function impedimento(bt, a) {
  const { eu, mochila } = bt;
  if (a.tipo === 'golpe') return !ativo(eu).golpes.includes(a.golpe) ? 'Seu bravio não conhece este golpe.' : !eu.carga && !podeUsar(eu, a.golpe) ? 'Falta fôlego.' : '';
  if (a.tipo === 'trocar') return !eu.time[a.i] || eu.time[a.i].vida <= 0 || a.i === eu.i ? 'Este bravio não pode entrar.' : '';
  if (['calma', 'fruta', 'fita', 'fugir'].includes(a.tipo) && !bt.selvagem) return 'Isto só funciona com bravios soltos.';
  if (a.tipo === 'calma') return eu.folego < 1 ? 'Falta fôlego.' : '';
  if (ITENS[a.tipo] && !(mochila[a.tipo] > 0)) return `Você não tem ${ITENS[a.tipo].nome}.`;
  if (ITENS[a.tipo]?.luta) return ativo(eu).vida >= atributos(ativo(eu)).vida ? 'A vida já está cheia.' : '';
  return '';
}

function agir(bt, q, a, ev) {
  const de = bt[q], para = bt[q === 'eu' ? 'rival' : 'eu'], b = ativo(de), r = bt.rng;
  if (a.tipo === 'golpe') return golpear(bt, q, a.golpe, ev);
  if (a.tipo === 'guarda') { de.guarda = true; de.carga = null; return ev.push({ t: 'guarda', q }); }
  if (a.tipo === 'trocar') { entrar(bt, q, a.i); return ev.push({ t: 'entra', q, i: a.i }); }
  if (ITENS[a.tipo]?.luta) {
    bt.mochila[a.tipo]--; const antes = b.vida; b.vida = Math.min(atributos(b).vida, b.vida + Math.round(atributos(b).vida * ITENS[a.tipo].cura));
    return ev.push({ t: 'cura', q, valor: b.vida - antes, vida: b.vida, item: a.tipo });
  }
  if (a.tipo === 'calma' || a.tipo === 'fruta') {
    if (a.tipo === 'calma') de.folego--; else bt.mochila.fruta--;
    const ganho = Math.round(temperamento(ativo(para))[a.tipo] * (0.85 + r() * 0.3));
    para.confianca = limita(para.confianca + ganho, 0, 100);
    return ev.push({ t: 'confianca', gesto: a.tipo, ganho, total: confianca(para) });
  }
  if (a.tipo === 'fita') {
    bt.mochila.fita--; const chance = chanceDaFita(para), ok = r() < chance;
    ev.push({ t: 'fita', ok, chance });
    if (ok) { bt.fase = 'vinculo'; ev.push({ t: 'fim', como: 'vinculo' }); } else para.confianca = Math.max(0, para.confianca - 8);
    return;
  }
  if (a.tipo === 'fugir') {
    const ok = r() < limita(0.55 + 0.5 * (valor(de, 'agilidade') / valor(para, 'agilidade') - 1) + 0.1 * bt.turno, 0.3, 1);
    ev.push({ t: 'fuga', ok });
    if (ok) { bt.fase = 'fuga'; ev.push({ t: 'fim', como: 'fuga' }); }
  }
}

function golpear(bt, q, k, ev) {
  const de = bt[q], outro = q === 'eu' ? 'rival' : 'eu', para = bt[outro], g = GOLPES[k], r = bt.rng, b = ativo(de), alvo = ativo(para);
  if (g.carga && de.carga !== k) { de.folego -= g.custo; de.carga = k; return ev.push({ t: 'carrega', q, golpe: k }); }
  if (!g.carga) de.folego -= g.custo;
  const carregado = de.carga === k; de.carga = null;
  if (r() >= g.precisao) { de.contra = false; return ev.push({ t: 'golpe', q, golpe: k, errou: true }); }
  const e = { t: 'golpe', q, golpe: k, dano: 0, vant: 1, guardou: false, contra: false };
  ev.push(e);
  if (g.poder) {
    let d = danoBase(de, para, k) * (0.9 + r() * 0.2);
    e.vant = vantagem(g.tipo, especie(alvo).tipo);
    if (de.contra) { d *= CONTRA; e.contra = true; de.contra = false; }
    if (para.guarda) { d *= GUARDA; e.guardou = true; if (carregado) para.contra = true; }
    e.dano = Math.min(alvo.vida, Math.max(1, Math.round(d)));
    alvo.vida -= e.dano;
    if (bt.selvagem && q === 'eu') para.confianca = Math.max(0, para.confianca - temperamento(alvo).susto);
  }
  e.vida = alvo.vida;
  if (g.muda && alvo.vida > 0) {
    const [quem, at, n] = g.muda, lado = quem === 'proprio' ? de : para, antes = lado.graus[at];
    lado.graus[at] = limita(antes + n, -2, 2);
    ev.push({ t: 'grau', q: quem === 'proprio' ? q : outro, atributo: at, graus: lado.graus[at] - antes });
  }
  if (g.cura) { const antes = b.vida; b.vida = Math.min(atributos(b).vida, b.vida + Math.round(atributos(b).vida * g.cura)); ev.push({ t: 'cura', q, valor: b.vida - antes, vida: b.vida }); }
}

function entrar(bt, q, i) {
  const l = bt[q];
  Object.assign(l, { i, graus: { forca: 0, defesa: 0, agilidade: 0 }, carga: null, guarda: false, contra: false });
  if (q === 'eu') bt.participantes.add(l.time[i]);
}

export const xpDaVitoria = (rival, selvagem) => Math.round((rival.nivel * 7 + 10) * (selvagem ? 1 : 1.25) * (1 + 0.25 * (especie(rival).estagio - 1)));

function resolverQuedas(bt, ev) {
  const { eu, rival } = bt;
  if (ativo(rival).vida <= 0) {
    ev.push({ t: 'cai', q: 'rival' });
    const xp = xpDaVitoria(ativo(rival), bt.selvagem), quem = [...bt.participantes].filter(b => b.vida > 0);
    for (const b of quem) ev.push({ t: 'xp', bravio: b, ...ganharXp(b, Math.max(1, Math.round(xp / quem.length * limita((ativo(rival).nivel / b.nivel) ** 1.5, 0.25, 1.3)))) }); // rival bem mais fraco ensina pouco
    bt.participantes = new Set(quem);
    const i = rival.time.findIndex(b => b.vida > 0);
    if (i < 0) { bt.fase = 'vitoria'; ev.push({ t: 'fim', como: 'vitoria' }); return; }
    entrar(bt, 'rival', i); rival.folego = Math.max(rival.folego, 2); ev.push({ t: 'entra', q: 'rival', i });
  }
  if (ativo(eu).vida <= 0) {
    ev.push({ t: 'cai', q: 'eu' }); bt.participantes.delete(ativo(eu));
    if (eu.time.some(b => b.vida > 0)) bt.fase = 'trocar'; else { bt.fase = 'derrota'; ev.push({ t: 'fim', como: 'derrota' }); }
  }
}

// Depois de uma queda, escolhe quem entra. Não gasta turno.
export function substituir(bt, i) {
  if (bt.fase !== 'trocar') throw Error('Ninguém precisa entrar agora.');
  const motivo = impedimento(bt, { tipo: 'trocar', i });
  if (motivo) throw Error(motivo);
  entrar(bt, 'eu', i); bt.fase = 'escolher';
  return [{ t: 'entra', q: 'eu', i }];
}
