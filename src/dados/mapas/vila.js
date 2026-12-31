// Letras da grade: veja a legenda em index.js
import { falaDuelo } from '../duelos.js';
import { porFase } from '../historia.js';
export default {
  id: 'vila', nome: 'Vila Candeia', cenario: 'campo', musica: 'vila', chao: 'grama', palido: 0.3,
  grade: [
    '##################################',
    '##..#.##.....###..#.##...#..##...#',
    '##...,.......................,,.##',
    '#.,......#....HHHHH.....,,.......#',
    '##.....#......HHHHH..............#',
    '#.............HHDHH,....#........#',
    '##...,..........::.s..,..........#',
    '#..............,::...,..,.....,..#',
    '##...HHHHH......::....HHHHH..,...#',
    '##...HHHHH......::....HHHHH......#',
    '#....HHDHH.....,::....HHDHH.....##',
    '#......:.,s.l.::::::.l..:,.s.....#',
    '##.....:.....::::::::.,.:......s.#',
    '##....,:::::::::HH::::::::::::::::',
    '##....,:::::::::::::::::::::::::::',
    '#............::::::::...........##',
    '#..ccccccc..l.::::::.l...........#',
    '#....,..........::...............#',
    '#.....HHHHH.....::....HHHHH...#..#',
    '##....HHHHH,...,::....HHHHH...,..#',
    '#.....HHDHH.,...::....HHDHH.~~~~.#',
    '#......:::::::::::::::::::.~~~~~~#',
    '#......:::::::::::::::::::..~~~~.#',
    '#...................,...........##',
    '#.#..#.#.##.ccccccccc####.#....###',
    '##################################',
  ],
  casas: [
    { x: 5, y: 8, cor: 'anil', emblema: 'candeia' }, { x: 22, y: 8, cor: 'ocre', emblema: 'cesto' }, { x: 14, y: 3, cor: 'rosa', emblema: 'xicara' },
    { x: 6, y: 18, cor: 'verde' }, { x: 22, y: 18, cor: 'barro' },
  ],
  objetos: [{ tipo: 'poco', x: 16, y: 13, larg: 2 }],
  saidas: [
    { x: 33, y: 13, para: 'capim', px: 1, py: 10, dir: 'direita', exige: 'bravio' }, { x: 33, y: 14, para: 'capim', px: 1, py: 11, dir: 'direita', exige: 'bravio' },
    { x: 7, y: 10, para: 'oficina', px: 5, py: 7, dir: 'cima' }, { x: 24, y: 10, para: 'venda', px: 5, py: 7, dir: 'cima' }, { x: 16, y: 5, para: 'posto', px: 6, py: 8, dir: 'cima' },
  ],
  recado: 'A trilha é longa para quem anda só. Alzira espera você na oficina, a casa azul.',
  trancadas: [
    { x: 8, y: 20, texto: j => (j.sinais.cantos ? 'Lá dentro, o relógio canta as horas, todas erradas e todas felizes.' : 'Ninguém responde. Lá dentro, um relógio parado há anos dá uma batida.') },
    { x: 24, y: 20, texto: j => (j.sinais.cantos ? 'A porta está trancada. O ronco do outro lado agora tem melodia.' : 'A porta está trancada. Alguém ronca do outro lado.') },
  ],
  placas: [
    { x: 10, y: 11, texto: 'Oficina de Alzira. Conserta-se de tudo, menos pressa.' }, { x: 27, y: 11, texto: 'Venda da Zefa. Frutas, fitas e fiado só amanhã.' },
    { x: 19, y: 6, texto: 'Posto de descanso. Bravio cansado entra primeiro.' }, { x: 31, y: 12, texto: 'A leste: Trilha do Capim. Acenda sua candeia antes de escurecer.' },
  ],
  gente: [
    { id: 'firmino', nome: 'Seu Firmino', visual: 'firmino', x: 15, y: 15, dir: 'direita', fala: porFase(
      ['Está ouvindo? Nem eu. Este poço cantava toda manhã.', 'Coisa esquecida desperta, sempre foi assim. Um balde, um pião, um poço.', 'Mas agora o canto some, e onde ele some a terra perde a cor.'],
      ['Seu companheiro ainda canta baixinho. Não deixe ele parar.', 'Conte ao poço quando voltar. Ele não responde, mas escuta.'],
      ['Potes? Alguém botou o canto em potes? Quando eu era menino, a gente guardava era doce.'],
      ['De manhã ele canta fino. De noite, grosso. Senti falta até do desafino.']) },
    { id: 'duda', nome: 'Duda', visual: 'duda', x: 11, y: 18, dir: 'baixo', passeia: 2, fala: porFase(
      ['Minha pipa soltou da linha e nunca mais voltou.', 'Se você achar um bravio arisco, não bate nele, tá? Fica quieto e acalma. Aí ele vem.'],
      j => (j.sinais.inicial === 'pipilho' ? ['Ei, eu conheço esse rabo de laço! É a minha pipa!', 'Não, pode ficar. Ela está mais feliz agora. Só deixa eu fazer carinho.'] : ['Que lindo! Ele morde? Ele canta? Ele dorme de luz acesa?', 'Arisco quer calma, viu? Não esquece.']), null,
      ['Todo mundo está cantando! Até a casa do relógio!']) },
    { id: 'damiao', nome: 'Damião', visual: 'damiao', x: 26, y: 12, dir: 'baixo', fala: porFase(
      ['Três dias de estrada, mas a carroça chegou. A Zefa já arrumou tudo na venda.', 'Leve fruta para os curiosos. Meu burro também é curioso e nunca me negou uma.'], null,
      ['Aurélio? Dividi a estrada com ele. A carroça tilintava a noite inteira, e ele pedia silêncio para ela.'],
      ['Com esse canto todo, meu burro voltou a andar no compasso.']) },
    { id: 'nando', nome: 'Nando', visual: 'nando', x: 30, y: 15, dir: 'cima', fala: porFase(
      ['Calma lá! No capim alto tem bravio solto.', 'Passe na oficina da Alzira primeiro. É a casa azul, a oeste da praça.'],
      ['Agora sim, em boa companhia! O capim alto fica logo adiante.', 'Quando o rival juntar força, use a Guarda. Foi assim que eu fiquei com só esta cicatriz.'], null,
      ['Quem diria. Eu abri o portão para quem salvou a vila.']) },
    { id: 'alzira2', nome: 'Alzira', visual: 'alzira', x: 18, y: 15, dir: 'esquerda', aparece: j => !!j.sinais.cantos, fala: () => ['A Costa dos Naufrágios fica longe, e o pote maior está lá.', 'Mas isso é outra viagem. Hoje, descanse e escute.'] },
    { id: 'tonho3', nome: 'Tonho', visual: 'tonho', x: 20, y: 15, dir: 'esquerda', duelo: 'tonho3', aparece: j => !!j.sinais.cantos, fala: falaDuelo('tonho3') },
  ],
  eventos: [{ quando: j => j.sinais.cantos && !j.sinais.fim, cena: 'festa' }],
};
