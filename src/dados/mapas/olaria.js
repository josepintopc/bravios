// Letras da grade: veja a legenda em index.js
import { falaDuelo, venceu } from '../duelos.js';
export default {
  id: 'olaria', nome: 'Olaria da Mestra', cenario: 'gruta', musica: 'casa', chao: 'casa',
  grade: [
    'WWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWW',
    'WEEE--FFF---EEEW',
    'W--------------W',
    'W--------------W',
    'W--M--------M--W',
    'W--M--rrr---M--W',
    'W-----rrr------W',
    'W-----rrr------W',
    'W-----rrr-----vW',
    'Wvv----------vvW',
    'WWWWWWWDWWWWWWWW',
  ],
  casas: [], objetos: [],
  saidas: [{ x: 7, y: 11, para: 'gruta', px: 18, py: 3, dir: 'baixo' }],
  placas: [],
  gente: [
    { id: 'quiteria', nome: 'Dona Quitéria', visual: 'quiteria', x: 7, y: 4, dir: 'baixo', duelo: 'quiteria', fala: j => (j.sinais.cantos ? ['Ouvi daqui. Quarenta potes quebrados, e nunca fiquei tão contente com louça no chão.', 'Agora faço só pote de boca larga. Para o canto entrar e sair quando quiser.'] : falaDuelo('quiteria')(j)) },
  ],
  eventos: [{ quando: j => venceu(j, 'quiteria') && !j.sinais.ouviu_quiteria, cena: 'aposQuiteria' }],
};
