// Tipos e vantagens. Os três iniciais (barro, raio, vento) formam um ciclo fechado.
export const TIPOS = {
  barro: { nome: 'Barro', cor: '#c46a3c', fortes: ['raio'], som: 't_barro' },
  raio: { nome: 'Raio', cor: '#e0b020', fortes: ['vento', 'rio'], som: 't_raio' },
  vento: { nome: 'Vento', cor: '#5fb8c8', fortes: ['barro'], som: 't_vento' },
  mata: { nome: 'Mata', cor: '#4f9a3c', fortes: ['barro', 'rio'], som: 't_mata' },
  rio: { nome: 'Rio', cor: '#3f78c8', fortes: ['brasa'], som: 't_rio' },
  brasa: { nome: 'Brasa', cor: '#d8482c', fortes: ['mata'], som: 't_brasa' },
};
export const FORTE = 1.4, FRACO = 0.7;

// Multiplicador de um golpe do tipo `ataque` contra um bravio do tipo `defesa`. Golpe sem tipo é sempre 1.
export function vantagem(ataque, defesa) {
  if (!ataque) return 1;
  if (TIPOS[ataque].fortes.includes(defesa)) return FORTE;
  if (TIPOS[defesa].fortes.includes(ataque)) return FRACO;
  return 1;
}
