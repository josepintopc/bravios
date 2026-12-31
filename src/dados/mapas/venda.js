// Letras da grade: veja a legenda em index.js
export default {
  id: 'venda', nome: 'Venda da Zefa', cenario: 'gruta', musica: 'casa', chao: 'casa',
  grade: [
    'WWWWWWWWWWWW',
    'WWWWWWWWWWWW',
    'WEEEE--EEEEW',
    'W----------W',
    'WBBBBBBBBBBW',
    'W----------W',
    'W---rrrr---W',
    'Wvv-rrrr--vW',
    'WWWWWDWWWWWW',
  ],
  casas: [], objetos: [],
  saidas: [{ x: 5, y: 8, para: 'vila', px: 24, py: 11, dir: 'baixo' }],
  placas: [],
  gente: [
    { id: 'zefa', nome: 'Zefa', visual: 'zefa', x: 5, y: 3, dir: 'baixo', acao: 'loja', fala: () => ['Entre, entre! A carroça chegou e a prateleira está cheia.', 'Aqui eu troco mercadoria por caco. O que sobra das suas lutas vira panela boa.'] },
  ],
};
