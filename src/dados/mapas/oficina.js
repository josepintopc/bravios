// Letras da grade: veja a legenda em index.js
import { porFase } from '../historia.js';
export default {
  id: 'oficina', nome: 'Oficina de Alzira', cenario: 'gruta', musica: 'casa', chao: 'casa',
  grade: [
    'WWWWWWWWWWWW',
    'WWWWWWWWWWWW',
    'WEE------EEW',
    'W---MMMM---W',
    'W----------W',
    'W---rrrr---W',
    'W---rrrr---W',
    'Wv--------vW',
    'WWWWWDWWWWWW',
  ],
  casas: [], objetos: [],
  saidas: [{ x: 5, y: 8, para: 'vila', px: 7, py: 11, dir: 'baixo' }],
  placas: [],
  despertar: [{ x: 4, y: 3, icone: 'jarro', bravio: 'moringuim' }, { x: 5, y: 3, icone: 'radio', bravio: 'griladio' }, { x: 6, y: 3, icone: 'pipa', bravio: 'pipilho' }],
  gente: [
    { id: 'alzira', nome: 'Alzira', visual: 'alzira', x: 8, y: 4, dir: 'baixo', aparece: j => !j.sinais.cantos, fala: porFase(
      ['Chegou cedo. Bom sinal para quem quer ser rondeiro.', 'Vê a bancada? Um jarro, um radinho e uma pipa. Ficaram anos esquecidos no meu sótão.', 'Ontem à noite, os três respiraram. Chegue perto e veja qual acorda para você.'],
      ['Cuide bem dele. Vínculo não é coleira, é conversa.', 'Siga a leste: o capim, depois o rio, depois a gruta. Dona Quitéria sabe por que o canto está sumindo.'],
      ['Aurélio... Conheci um menino com esse nome. A mãe dele cantava na praça.', 'Vença, mas escute. Quem guarda tanto canto tem medo de alguma coisa.']) },
  ],
};
