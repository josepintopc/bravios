// Músicas do Bravios, compostas para este jogo. Cada voz é uma linha de notas: nome, oitava e duração em semicolcheias (a4/4).
// O traço é pausa. bat: x zabumba grave, o zabumba aguda, h triângulo, s caixa. A volta toda se repete.
// O "canto" (ré lá sol si ré si fá# lá) é o tema dos bravios: aparece inteiro na vila só depois que os cantos voltam.
export const TEMAS = {
  // Vila Candeia: valsinha em sol. canto: true marca as vozes que somem enquanto os cantos estão presos.
  vila: { bpm: 104, compasso: 12, vozes: [
    { som: 'flauta', vol: 0.3, canto: true, notas: `b4/4 d5/2 b4/2 a4/4  g4/6 e4/2 g4/4  c5/4 e5/2 c5/2 b4/4  a4/8 -/4  b4/4 d5/2 g5/2 f#5/4  e5/6 d5/2 b4/4  c5/2 b4/2 a4/4 f#4/4  g4/10 -/2
      d4/4 a4/4 g4/4  b4/4 d5/8  b4/4 f#4/4 a4/4  g4/8 -/4  d4/4 a4/4 g4/4  b4/4 d5/4 g5/4  e5/4 d5/4 a4/4  g4/10 -/2` },
    { som: 'viola', vol: 0.2, notas: `-/4 g4/4 d4/4  -/4 g4/4 e4/4  -/4 g4/4 e4/4  -/4 a4/4 f#4/4  -/4 g4/4 d4/4  -/4 g4/4 e4/4  -/4 e4/4 d4/4  -/4 d4/4 b3/4
      -/4 f#4/4 d4/4  -/4 g4/4 d4/4  -/4 f#4/4 d4/4  -/4 g4/4 d4/4  -/4 f#4/4 d4/4  -/4 g4/4 d4/4  -/4 e4/4 d4/4  -/4 d4/4 b3/4` },
    { som: 'baixo', vol: 0.3, notas: `g2/12 e2/12 c3/12 d3/12 g2/12 e2/12 a2/6 d3/6 g2/12  d3/12 g2/12 d3/12 g2/12 d3/12 g2/12 a2/6 d3/6 g2/12` },
  ] },
  // Trilhas: baião em ré, com o dó natural que dá o sotaque.
  trilha: { bpm: 100, compasso: 16, bat: 'x..x..o.x..x..o.', bat2: 'h.hhh.hhh.hhh.hh', vozes: [
    { som: 'sanfona', vol: 0.17, notas: `d4/3 f#4/3 a4/2 c5/3 b4/3 a4/2  b4/3 a4/3 f#4/2 a4/8  g4/3 b4/3 d5/2 c5/3 b4/3 g4/2  a4/12 -/4  d5/3 c5/3 a4/2 b4/3 c5/3 d5/2  e5/3 d5/3 b4/2 g4/8  f#4/3 a4/3 c5/2 b4/3 g4/3 e4/2  d4/12 -/4` },
    { som: 'viola', vol: 0.13, notas: `d4/2 a3/2 f#4/2 a3/2 d4/2 a3/2 f#4/2 a3/2  d4/2 a3/2 f#4/2 a3/2 d4/2 a3/2 f#4/2 a3/2  d4/2 b3/2 g4/2 b3/2 d4/2 b3/2 g4/2 b3/2  e4/2 a3/2 a4/2 e4/2 c#4/2 a3/2 e4/2 a3/2  d4/2 a3/2 f#4/2 a3/2 d4/2 a3/2 f#4/2 a3/2  d4/2 b3/2 g4/2 b3/2 d4/2 b3/2 g4/2 b3/2  d4/2 a3/2 f#4/2 a3/2 e4/2 b3/2 g4/2 b3/2  d4/2 a3/2 f#4/2 a3/2 d4/2 a3/2 f#4/2 a3/2` },
    { som: 'baixo', vol: 0.32, notas: `d2/6 a2/2 d3/4 a2/4  d2/6 a2/2 d3/4 a2/4  g2/6 d3/2 g2/4 b2/4  a2/6 e2/2 a2/4 e2/4  d2/6 a2/2 d3/4 a2/4  g2/6 d3/2 g2/4 b2/4  d2/6 a2/2 e2/4 g2/4  d2/6 a2/2 d2/8` },
  ] },
  // Beira do rio: arpejos que correm e uma flauta comprida, em mi menor.
  rio: { bpm: 80, compasso: 12, vozes: [
    { som: 'viola', vol: 0.19, notas: `e3/2 b3/2 e4/2 g4/2 e4/2 b3/2  c3/2 g3/2 c4/2 e4/2 c4/2 g3/2  g3/2 b3/2 d4/2 g4/2 d4/2 b3/2  d3/2 a3/2 d4/2 f#4/2 d4/2 a3/2  e3/2 b3/2 e4/2 g4/2 e4/2 b3/2  c3/2 g3/2 c4/2 e4/2 c4/2 g3/2  a3/2 c4/2 e4/2 a4/2 e4/2 c4/2  b3/2 d#4/2 f#4/2 b4/2 f#4/2 d#4/2` },
    { som: 'flauta', vol: 0.24, notas: `b4/12  g4/8 e4/4  d5/8 b4/4  a4/12  g4/4 b4/4 e5/4  e5/8 c5/4  c5/4 a4/4 e5/4  d#5/8 b4/4  -/12  -/12  b4/4 d5/4 g5/4  f#5/8 d5/4  e5/12  c5/8 g4/4  a4/8 c5/4  b4/12` },
    { som: 'baixo', vol: 0.26, notas: `e2/12 c2/12 g2/12 d2/12 e2/12 c2/12 a2/12 b2/12` },
  ] },
  // Gruta: poucas notas, muito eco. O canto dos bravios passa ao longe, em menor.
  gruta: { bpm: 66, compasso: 16, eco: 0.5, vozes: [
    { som: 'sino', vol: 0.17, notas: `a4/6 -/10  -/4 e5/4 -/8  c5/6 -/6 b4/4  -/16  -/8 a4/4 e4/4  -/16  d4/4 a4/4 g4/8  -/16` },
    { som: 'fole', vol: 0.09, notas: `a2/32 f2/32 d2/32 e2/32` }, { som: 'baixo', vol: 0.16, notas: `a1/8 -/24  f2/8 -/24  d2/8 -/24  e2/8 -/24` },
  ] },
  // Dentro de casa: a viola sozinha, perto do fogão.
  casa: { bpm: 88, compasso: 16, vozes: [
    { som: 'viola', vol: 0.24, notas: `g3/2 d4/2 b4/4 a4/2 g4/2 d4/4  c4/2 g4/2 e5/4 d5/2 c5/2 g4/4  a3/2 e4/2 c5/4 b4/2 a4/2 e4/4  d4/2 a4/2 f#4/4 a4/8  g3/2 d4/2 b4/4 d5/2 b4/2 g4/4  e4/2 b4/2 g4/4 b4/4 e4/4  a3/2 e4/2 c5/4 d4/2 f#4/2 a4/4  g3/2 d4/2 g4/4 b3/8` },
    { som: 'baixo', vol: 0.2, notas: `g2/16 c3/16 a2/16 d3/16 g2/16 e2/16 a2/8 d3/8 g2/16` },
  ] },
  // Bravio solto: corrida em lá menor.
  luta: { bpm: 148, compasso: 16, bat: 'x..xs..xx..xs.o.', bat2: 'h.h.h.h.h.h.h.hh', vozes: [
    { som: 'sanfona', vol: 0.15, notas: `a4/3 c5/3 e5/2 d5/3 c5/3 b4/2  c5/6 a4/2 e4/8  f4/3 a4/3 c5/2 b4/3 a4/3 g4/2  a4/6 g4/2 e4/8  a4/3 c5/3 e5/2 g5/3 e5/3 d5/2  f5/6 e5/2 c5/8  d5/3 c5/3 a4/2 b4/3 g#4/3 e4/2  a4/12 -/4` },
    { som: 'apito', vol: 0.06, notas: `e4/2 a4/2 e4/2 a4/2 e4/2 a4/2 e4/2 a4/2  e4/2 a4/2 e4/2 a4/2 e4/2 a4/2 e4/2 a4/2  c4/2 f4/2 c4/2 f4/2 c4/2 f4/2 c4/2 f4/2  c4/2 e4/2 c4/2 e4/2 c4/2 e4/2 c4/2 e4/2  e4/2 a4/2 e4/2 a4/2 e4/2 a4/2 e4/2 a4/2  c4/2 f4/2 c4/2 f4/2 c4/2 f4/2 c4/2 f4/2  d4/2 a4/2 d4/2 a4/2 d4/2 g#4/2 d4/2 g#4/2  e4/2 a4/2 e4/2 a4/2 e4/2 a4/2 e4/2 a4/2` },
    { som: 'baixo', vol: 0.34, notas: `a2/2 a2/2 e2/2 a2/2 a2/2 a2/2 e2/2 g2/2  a2/2 a2/2 e2/2 a2/2 a2/2 a2/2 e2/2 g2/2  f2/2 f2/2 c3/2 f2/2 f2/2 f2/2 c3/2 f2/2  c3/2 c3/2 g2/2 c3/2 c3/2 c3/2 g2/2 b2/2  a2/2 a2/2 e2/2 a2/2 a2/2 a2/2 e2/2 g2/2  f2/2 f2/2 c3/2 f2/2 f2/2 f2/2 c3/2 f2/2  d2/2 d2/2 a2/2 d2/2 e2/2 e2/2 b2/2 e2/2  a2/2 a2/2 e2/2 a2/2 a2/4 -/4` },
  ] },
  // Duelo de rondeiros: um xote apressado, em ré dórico.
  duelo: { bpm: 136, compasso: 16, bat: 'x...s.x.x...s...', bat2: 'h.hhh.h.h.hhh.h.', vozes: [
    { som: 'sanfona', vol: 0.16, notas: `d5/4 a4/2 b4/2 c5/4 a4/4  f4/4 g4/2 a4/2 d4/8  g4/4 b4/2 d5/2 c5/4 b4/4  a4/12 -/4  d5/4 e5/2 f5/2 e5/4 c5/4  a4/4 c5/2 d5/2 b4/8  c5/4 a4/2 f4/2 g4/4 e4/4  d4/12 -/4` },
    { som: 'viola', vol: 0.12, notas: `-/4 d4/2 f4/2 -/4 d4/2 f4/2  -/4 d4/2 f4/2 -/4 d4/2 f4/2  -/4 d4/2 g4/2 -/4 d4/2 g4/2  -/4 c4/2 e4/2 -/4 c4/2 e4/2  -/4 d4/2 f4/2 -/4 c4/2 e4/2  -/4 c4/2 f4/2 -/4 d4/2 g4/2  -/4 c4/2 f4/2 -/4 c4/2 e4/2  -/4 d4/2 f4/2 -/4 d4/2 f4/2` },
    { som: 'baixo', vol: 0.34, notas: `d2/4 a2/4 d2/4 a2/4  d2/4 a2/4 d2/4 c3/4  g2/4 d3/4 g2/4 d3/4  a2/4 e2/4 a2/4 c3/4  d2/4 a2/4 c3/4 g2/4  f2/4 c3/4 g2/4 d3/4  f2/4 c3/4 c3/4 g2/4  d2/4 a2/4 d2/8` },
  ] },
  // Mestra Quitéria e Aurélio: o canto dos bravios em menor, preso num compasso pesado.
  mestre: { bpm: 126, compasso: 16, bat: 'x.x.s..xx.x.s.oo', bat2: 'h...h...h...h.h.', vozes: [
    { som: 'sanfona', vol: 0.17, notas: `d4/4 a4/4 g4/4 a#4/4  d5/6 a#4/2 f4/4 a4/4  d4/4 a4/4 g4/4 a#4/4  a4/12 -/4  d5/4 f5/4 e5/4 d5/4  a#4/6 d5/2 g4/8  a4/4 g4/4 f4/4 e4/4  d4/12 -/4` },
    { som: 'apito', vol: 0.06, notas: `d4/2 f4/2 a4/2 f4/2 d4/2 g4/2 a#4/2 g4/2  d4/2 f4/2 a#4/2 f4/2 d4/2 f4/2 a4/2 f4/2  d4/2 f4/2 a4/2 f4/2 d4/2 g4/2 a#4/2 g4/2  c#4/2 e4/2 a4/2 e4/2 c#4/2 e4/2 a4/2 e4/2  d4/2 f4/2 a4/2 f4/2 d4/2 f4/2 a4/2 f4/2  d4/2 g4/2 a#4/2 g4/2 d4/2 g4/2 a#4/2 g4/2  d4/2 f4/2 a4/2 f4/2 c#4/2 e4/2 a4/2 e4/2  d4/2 f4/2 a4/2 f4/2 d4/2 f4/2 a4/2 f4/2` },
    { som: 'baixo', vol: 0.36, notas: `d2/3 d2/3 d2/2 g2/3 g2/3 g2/2  a#2/3 a#2/3 a#2/2 d2/3 d2/3 d2/2  d2/3 d2/3 d2/2 g2/3 g2/3 g2/2  a2/3 a2/3 a2/2 a2/3 e2/3 a2/2  d2/3 d2/3 d2/2 d2/3 d2/3 d2/2  g2/3 g2/3 g2/2 g2/3 g2/3 g2/2  d2/3 d2/3 d2/2 a2/3 a2/3 a2/2  d2/3 d2/3 d2/2 d2/8` },
  ] },
  // Tela inicial: o canto, devagar.
  inicio: { bpm: 72, compasso: 16, eco: 0.3, vozes: [
    { som: 'flauta', vol: 0.24, notas: `d4/4 a4/4 g4/4 b4/4  d5/8 b4/8  f#4/4 a4/12  -/16  d4/4 a4/4 g4/4 b4/4  d5/4 g5/4 f#5/4 d5/4  e5/4 d5/4 a4/8  g4/12 -/4` },
    { som: 'viola', vol: 0.18, notas: `d3/2 a3/2 d4/2 a3/2 g3/2 d4/2 g4/2 d4/2  g3/2 d4/2 b4/2 d4/2 g3/2 d4/2 g4/2 d4/2  d3/2 a3/2 f#4/2 a3/2 d3/2 a3/2 d4/2 a3/2  d3/2 a3/2 f#4/2 a3/2 d4/8  d3/2 a3/2 d4/2 a3/2 g3/2 d4/2 g4/2 d4/2  g3/2 d4/2 b4/2 d4/2 d3/2 a3/2 f#4/2 a3/2  a3/2 e4/2 a4/2 e4/2 d3/2 a3/2 f#4/2 a3/2  g3/2 d4/2 b4/2 d4/2 g4/8` },
    { som: 'baixo', vol: 0.24, notas: `d2/8 g2/8 g2/16 d2/16 d2/16 d2/8 g2/8 g2/8 d2/8 a2/8 d2/8 g2/16` },
  ] },
};
