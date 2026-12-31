// Mapas do jogo. Cada letra da grade é um bloco de 16 por 16 pontos.
//   .  grama         ,  grama com flor     :  caminho         "  capim alto (tem bravio)
//   #  árvore        o  pedra              c  cerca           l  lampião       s  placa
//   ~  água          =  ponte              H  casa ou objeto grande            D  porta ou passagem
//   %  rocha         _  chão da gruta      i  cogumelo de luz                  v  vaso
//   P  pote com canto preso
//   W  parede        -  assoalho           r  tapete          M  bancada       E  estante       F  forno
//   B  balcão (dá para conversar com quem está atrás dele)
// Depois de mudar uma grade, rode `npm run arte` para refazer o chão e `npm run teste` para conferir as passagens.
import capim from './capim.js';
import gruta from './gruta.js';
import oficina from './oficina.js';
import olaria from './olaria.js';
import posto from './posto.js';
import rio from './rio.js';
import salao from './salao.js';
import venda from './venda.js';
import vila from './vila.js';

export const MAPAS = { vila, capim, rio, gruta, oficina, olaria, venda, posto, salao };
export const INICIO = { mapa: 'vila', x: 13, y: 14, dir: 'baixo' };
