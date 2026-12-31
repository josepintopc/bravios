// Letras da grade: veja a legenda em index.js
export default {
  id: 'posto', nome: 'Posto de Descanso', cenario: 'gruta', musica: 'casa', chao: 'casa',
  grade: [
    'WWWWWWWWWWWWW',
    'WWWWWWWWWWWWW',
    'WEE-HH----EEW',
    'W-----------W',
    'W-----------W',
    'W---rrrrr---W',
    'WHHHrrrrrHHHW',
    'W---rrrrr---W',
    'Wv---------vW',
    'WWWWWWDWWWWWW',
  ],
  casas: [],
  objetos: [{ tipo: 'fogao', x: 4, y: 2, larg: 2 }, { tipo: 'rede', x: 1, y: 6, larg: 3 }, { tipo: 'rede', x: 9, y: 6, larg: 3 }],
  saidas: [{ x: 6, y: 9, para: 'vila', px: 16, py: 6, dir: 'baixo' }],
  placas: [],
  gente: [
    { id: 'cida', nome: 'Tia Cida', visual: 'cida', x: 6, y: 3, dir: 'baixo', acao: 'descanso', fala: () => ['Tire a poeira do sapato e sente. O café acabou de passar.', 'Aqui bravio cansado entra primeiro, e ninguém paga por uma rede.'] },
    { id: 'joca', nome: 'Joca', visual: 'joca', x: 10, y: 4, dir: 'baixo', acao: 'quintal', fala: () => ['Quando seu time enche, os outros vêm para o meu quintal.', 'Eu dou água, conto história e não deixo ninguém ser esquecido de novo.'] },
  ],
};
