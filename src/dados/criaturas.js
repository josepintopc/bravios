// Espécies. base: [vida, força, defesa, agilidade]. aprende: [nível, golpe].
// temperamento diz como a confiança cresce: arisco, valente ou curioso.
const linha = (tipo, temperamento, aprende, formas) => formas.map((f, i) => ({
  tipo, temperamento, aprende, estagio: i + 1,
  evolui: formas[i + 1] ? { nivel: [9, 18][i], para: formas[i + 1].id } : null, ...f,
}));

const LINHAS = [
  linha('barro', 'valente', [[1, 'encontrao'], [1, 'caco'], [4, 'casca'], [7, 'lamacal'], [11, 'tijolada'], [16, 'soterrar']], [
    { id: 'moringuim', nome: 'Moringuim', base: [50, 45, 53, 40], nota: 'Jarro esquecido na janela. Guarda água da chuva e oferece a quem passa.' },
    { id: 'moringote', nome: 'Moringote', base: [69, 64, 75, 53], nota: 'Remenda as próprias rachaduras com ouro. Cada risco conta uma briga vencida.' },
    { id: 'moringarca', nome: 'Moringarca', base: [74, 69, 80, 53], nota: 'Guardião de cerâmica. O vapor que sai do elmo é água fervendo de raiva.' },
  ]),
  linha('raio', 'curioso', [[1, 'encontrao'], [1, 'chiado'], [4, 'sintonia'], [7, 'curto'], [11, 'coice'], [16, 'sinal']], [
    { id: 'griladio', nome: 'Griládio', base: [46, 49, 43, 50], nota: 'Radinho de pilha que criou patas. À noite toca a estação que ninguém mais ouve.' },
    { id: 'estaticante', nome: 'Estaticante', base: [60, 66, 56, 64], nota: 'Salta de telhado em telhado atrás de sinal. O peito vibra antes do coice.' },
    { id: 'trovatena', nome: 'Trovátena', base: [67, 74, 61, 70], nota: 'Torre viva. Quando abre as antenas, a tempestade muda de rumo para obedecer.' },
  ]),
  linha('vento', 'arisco', [[1, 'encontrao'], [1, 'lufada'], [4, 'linhasolta'], [7, 'corte'], [11, 'rabiola'], [16, 'vendaval']], [
    { id: 'pipilho', nome: 'Pipilho', base: [47, 47, 44, 52], nota: 'Pipa que perdeu a linha e gostou. Dorme enroscada em fio e galho alto.' },
    { id: 'rabiolao', nome: 'Rabiolão', base: [64, 66, 60, 70], nota: 'Cada laço da cauda veio de uma pipa vencida. Não devolve nenhum.' },
    { id: 'dracopipa', nome: 'Dracopipa', base: [69, 73, 64, 74], nota: 'Dragão de papel e bambu. Não queima nem molha: dobra-se e volta mais afiado.' },
  ]),
  linha('mata', 'curioso', [[1, 'encontrao'], [1, 'folhada'], [6, 'raizpresa'], [11, 'cipoada'], [16, 'matafechada']], [
    { id: 'lesmario', nome: 'Lesmário', base: [52, 43, 50, 38], nota: 'Carrega um terrário de vidro e rega o próprio jardim com o rastro.' },
    { id: 'viveirao', nome: 'Viveirão', base: [64, 58, 61, 43], nota: 'O jardim cresceu e o vidro não aguentou. Agora a mata anda.' },
  ]),
  linha('rio', 'arisco', [[1, 'encontrao'], [1, 'jorro'], [6, 'maresia'], [11, 'casco'], [16, 'naufragio']], [
    { id: 'naufraguim', nome: 'Naufraguim', base: [45, 48, 44, 48], nota: 'Barquinho de papel que afundou e voltou. Procura quem o soltou na enxurrada.' },
    { id: 'naufragor', nome: 'Naufragor', base: [64, 65, 59, 56], nota: 'Navio sem tripulação, com fome de cais. A neblina chega antes dele.' },
  ]),
  linha('brasa', 'valente', [[1, 'encontrao'], [1, 'fagulha'], [6, 'fuligem'], [11, 'martelada'], [16, 'fornalha']], [
    { id: 'lampirro', nome: 'Lampirro', base: [44, 51, 43, 47], nota: 'A barriga é uma lamparina. Acende quando alguém se perde na gruta.' },
    { id: 'besourforja', nome: 'Besourforja', base: [60, 67, 60, 47], nota: 'Bate o chifre na pedra até virar ferramenta. Aceita encomendas, cobra em carvão.' },
  ]),
];

export const CRIATURAS = Object.fromEntries(LINHAS.flat().map(c => [c.id, c]));
export const BASES = LINHAS.map(l => l[0].id); // a primeira forma de cada linha
export const INICIAIS = ['moringuim', 'griladio', 'pipilho'];
