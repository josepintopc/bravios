// cura: fração da vida recuperada. acorda: serve para quem caiu. luta: pode ser usado na batalha. preco: em cacos, na venda.
export const ITENS = {
  cha: { nome: 'Chá', texto: 'Recupera 40% da vida de um bravio.', cura: 0.4, luta: true, preco: 8 },
  caldo: { nome: 'Caldo', texto: 'Recupera toda a vida de um bravio.', cura: 1, luta: true, preco: 18 },
  cafe: { nome: 'Café Forte', texto: 'Acorda um bravio caído, com metade da vida.', cura: 0.5, acorda: true, preco: 22 },
  fruta: { nome: 'Fruta', texto: 'Aumenta a confiança de um bravio solto.', preco: 6 },
  fita: { nome: 'Fita', texto: 'Sela o vínculo com um bravio que confia em você.', preco: 10 },
};
export const PILHA_MAX = 99;
