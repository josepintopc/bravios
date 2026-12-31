// custo: fôlego gasto. perto: encosta no rival. carga: anuncia num turno e bate no seguinte.
// muda: [quem, atributo, graus]. cura: fração da vida recuperada.
const g = (nome, tipo, poder, custo, extra = {}) => ({ nome, tipo, poder, custo, precisao: 0.95, ...extra });

export const GOLPES = {
  encontrao: g('Encontrão', null, 10, 0, { perto: true }),
  careta: g('Careta', null, 0, 1, { precisao: 1, muda: ['rival', 'defesa', -1] }),
  remendo: g('Remendo', null, 0, 3, { precisao: 1, cura: 0.35 }),

  caco: g('Caco Afiado', 'barro', 13, 1),
  casca: g('Casca Dura', 'barro', 0, 1, { precisao: 1, muda: ['proprio', 'defesa', 1] }),
  lamacal: g('Lamaçal', 'barro', 20, 2, { muda: ['rival', 'agilidade', -1] }),
  tijolada: g('Tijolada', 'barro', 34, 3, { perto: true, precisao: 0.9 }),
  soterrar: g('Soterrar', 'barro', 60, 4, { carga: true }),

  chiado: g('Chiado', 'raio', 13, 1),
  sintonia: g('Sintonia', 'raio', 0, 1, { precisao: 1, muda: ['proprio', 'forca', 1] }),
  curto: g('Curto-Circuito', 'raio', 23, 2),
  coice: g('Coice Elétrico', 'raio', 34, 3, { perto: true, precisao: 0.9 }),
  sinal: g('Sinal Máximo', 'raio', 60, 4, { carga: true }),

  lufada: g('Lufada', 'vento', 13, 1),
  linhasolta: g('Linha Solta', 'vento', 0, 1, { precisao: 1, muda: ['proprio', 'agilidade', 1] }),
  corte: g('Corte de Papel', 'vento', 23, 2, { perto: true }),
  rabiola: g('Chicote de Rabiola', 'vento', 34, 3, { perto: true, precisao: 0.9 }),
  vendaval: g('Vendaval', 'vento', 60, 4, { carga: true }),

  folhada: g('Folhada', 'mata', 13, 1),
  raizpresa: g('Raiz Presa', 'mata', 20, 2, { muda: ['rival', 'agilidade', -1] }),
  cipoada: g('Cipoada', 'mata', 34, 3, { perto: true, precisao: 0.9 }),
  matafechada: g('Mata Fechada', 'mata', 60, 4, { carga: true }),

  jorro: g('Jorro', 'rio', 13, 1),
  maresia: g('Maresia', 'rio', 20, 2, { muda: ['rival', 'forca', -1] }),
  casco: g('Batida de Casco', 'rio', 34, 3, { perto: true, precisao: 0.9 }),
  naufragio: g('Naufrágio', 'rio', 60, 4, { carga: true }),

  fagulha: g('Fagulha', 'brasa', 13, 1),
  fuligem: g('Fuligem', 'brasa', 20, 2, { muda: ['rival', 'defesa', -1] }),
  martelada: g('Martelada Quente', 'brasa', 34, 3, { perto: true, precisao: 0.9 }),
  fornalha: g('Fornalha', 'brasa', 60, 4, { carga: true }),
};
