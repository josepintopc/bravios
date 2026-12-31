// Letras da grade: veja a legenda em index.js
import { falaDuelo, venceu } from '../duelos.js';
export default {
  id: 'salao', nome: 'Salão dos Potes', cenario: 'salao', musica: 'gruta', chao: 'gruta', escuro: true,
  grade: [
    '%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%',
    '%%%PPPPPPPPPPP%%%',
    '%%P___________P%%',
    '%P__P_______P__P%',
    '%P_____________P%',
    '%P__l_______l__P%',
    '%P_____________P%',
    '%%P_P_______P_P%%',
    '%%%___________%%%',
    '%%%%%_______%%%%%',
    '%%%%%%%___%%%%%%%',
    '%%%%%%%%D%%%%%%%%',
  ],
  casas: [], objetos: [],
  saidas: [{ x: 8, y: 12, para: 'gruta', px: 9, py: 11, dir: 'baixo' }],
  placas: [],
  gente: [{ id: 'aurelio', nome: 'Aurélio', visual: 'aurelio', x: 8, y: 4, dir: 'cima', duelo: 'aurelio', area: [1, 2, 15, 7], aparece: j => !j.sinais.aurelio_foi, fala: falaDuelo('aurelio') }],
  eventos: [{ quando: j => venceu(j, 'aurelio') && !j.sinais.aurelio_foi, cena: 'cantosLivres' }],
};
