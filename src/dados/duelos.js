// Duelos contra gente. time: lista de [espécie, nível], ou função que recebe a partida.
// desafio: antes da luta. vitoria: o que dizem quando você ganha. depois: conversa dali em diante.
const outro = (j, passo) => { const l = ['moringuim', 'pipilho', 'griladio'], i = Math.max(0, l.indexOf(j.sinais.inicial)); return l[(i + passo) % 3]; }; // na lista, cada um perde para o seguinte
const cresce = (id, n) => (n >= 9 ? { moringuim: 'moringote', pipilho: 'rabiolao', griladio: 'estaticante' }[id] : id);

export const DUELOS = {
  tonho1: { nome: 'Tonho', visual: 'tonho', esperto: 0.35, time: j => [[outro(j, 2), 4]],
    desafio: ['Ei, você! Alzira deu bravio até para você? Então a fila andou mesmo.', 'Eu cheguei ontem e já sou o melhor aprendiz da vila. Quer ver? Vai ser rápido.'],
    vitoria: ['Foi rápido, sim. Só que para o lado errado.', 'Vou na frente. Quem falar primeiro com a Dona Quitéria resolve esse sumiço e fica com a fama.'], depois: ['Ainda aqui? Eu já estou lá na frente.'] },
  rita: { nome: 'Rita', visual: 'rita', esperto: 0.35, time: () => [['lesmario', 4]],
    desafio: ['Psiu! Meu lesmário acabou de acordar e nunca lutou com ninguém.', 'Me ajuda a treinar? Prometo que ele só morde folha.'],
    vitoria: ['Ele adorou! Olha, até brotou uma folha nova.'], depois: ['Quando ele cansa, eu rego. Funciona com gente também.'] },
  gil: { nome: 'Gil', visual: 'gil', esperto: 0.45, time: () => [['lampirro', 4], ['lesmario', 5]],
    desafio: ['Conto lampirro para dormir. Ontem contei dois. Antes eram vinte.', 'Se eles estão calados de medo, preciso ficar mais forte. Venha!'],
    vitoria: ['Certo. Forte eu não sou, mas corajoso ninguém tira.'], depois: ['Ontem ouvi passos na trilha, de madrugada. E barulho de louça, muita louça.'] },
  sonia: { nome: 'Sônia', visual: 'sonia', esperto: 0.5, time: () => [['naufraguim', 6], ['naufraguim', 7]],
    desafio: ['Cuidado com a margem! Ah, você também anda com bravio. Melhor ainda.', 'Rede vazia, tarde comprida. Vamos ver quem afunda primeiro.'],
    vitoria: ['Afundei bonito. Vai pela ponte, que pela água você não passa.'], depois: ['Passou um homem de chapéu redondo e carroça coberta. Nem deu bom-dia.'] },
  davi: { nome: 'Davi', visual: 'davi', esperto: 0.5, time: () => [['pipilho', 6], ['lampirro', 7]],
    desafio: ['Aposto que a sua candeia apaga antes da minha.', 'Regra da casa: quem perde carrega a lenha. Preparado?'],
    vitoria: ['Lá vou eu buscar lenha outra vez.'], depois: ['Na gruta, guarde o fôlego. Quem gasta tudo no começo apanha no fim.'] },
  tonho2: { nome: 'Tonho', visual: 'tonho', esperto: 0.6, time: j => [['lesmario', 6], [outro(j, 1), 8]],
    desafio: ['Demorou, hein? Eu já podia ter entrado. Só estava... admirando a porta.', 'Tá bom, é escuro lá dentro. Mas de você eu não tenho medo. Desta vez me preparei!'],
    vitoria: ['De novo! Eu escolhi o tipo certo e tudo!', 'Quer saber? Vai você. Alguém precisa vigiar a entrada. Do lado de fora.'], depois: ['Estou vigiando. É um trabalho importante.'] },
  otavio: { nome: 'Otávio', visual: 'otavio', esperto: 0.6, time: () => [['lampirro', 8], ['besourforja', 9]],
    desafio: ['Alto lá! Neste salão, quem chega sem barulho leva susto ou leva duelo.', 'Susto você já levou.'],
    vitoria: ['Pode passar. E bata palma da próxima vez.'], depois: ['Tem uma parede de barro novo mais para cima. Barro novo, numa gruta velha. Estranho, não?'] },
  nair: { nome: 'Nair', visual: 'nair', esperto: 0.6, time: () => [['naufraguim', 8], ['viveirao', 10]],
    desafio: ['Eu estudo os cantos. Anoto cada um neste caderno. A última página está em branco.', 'Um duelo me ajuda a pensar. Você se importa?'],
    vitoria: ['Obrigada. Já sei: os cantos não morreram. Eu ouço um zumbido abafado atrás da pedra.'], depois: ['Encoste o ouvido na rocha, lá em cima. Parece alguém cantando de boca fechada.'] },
  quiteria: { nome: 'Dona Quitéria', visual: 'quiteria', esperto: 0.85, cenario: 'forja', mestre: true, pergunta: ['Aceita a prova da mestra?', 'Estou pronto', 'Ainda não'], time: () => [['lampirro', 9], ['moringuim', 8], ['moringote', 10]],
    desafio: ['Então é você que Alzira mandou. Pelo barulho dos passos, achei que fosse alguém maior.', 'Eu sei coisas sobre esse silêncio. Mas o que eu sei pesa, e só entrego a quem aguenta.', 'O forno está no ponto. Meu barro já quebrou e voltou mais forte. E o seu time?'],
    vitoria: [], depois: ['A espátula abre barro novo. A parede fica no lado oeste da gruta, depois da curva.', 'Eu fiz os potes, criança. Ajudar você é o jeito que tenho de consertar.'] },
  aurelio: { nome: 'Aurélio', visual: 'aurelio', esperto: 0.8, cenario: 'salao', mestre: true, time: () => [['rabiolao', 11], ['estaticante', 9], ['naufragor', 13]],
    desafio: ['Fale baixo, por favor. Você está num lugar de guardar.', 'Minha mãe cantava uma canção que só ela sabia. Um dia ela se foi, e eu esqueci o fim.', 'Nunca mais um canto vai se perder. Aqui, em quarenta potes, ninguém esquece nada.', 'Você quer soltar tudo para o vento levar? Não posso deixar.'],
    vitoria: [], depois: [] },
  tonho3: { nome: 'Tonho', visual: 'tonho', esperto: 0.8, pergunta: ['Topa um duelo com o Tonho?', 'Agora mesmo', 'Outra hora'], repete: true, time: j => [['viveirao', 13], ['besourforja', 12], [cresce(outro(j, 1), 13), 13]],
    desafio: ['Você salvou a vila e eu vigiei a porta. Trabalho em equipe!', 'Mas treinei a semana inteira. Que tal um duelo de verdade?'],
    vitoria: ['Um dia eu ganho. Pode anotar no caderno da Nair.'], depois: [] },
};
export const venceu = (j, id) => !!j.sinais['venceu_' + id];
export const timeDe = (id, j) => { const t = DUELOS[id].time; return typeof t === 'function' ? t(j) : t; };
export const falaDuelo = id => j => (venceu(j, id) && !DUELOS[id].repete ? DUELOS[id].depois : DUELOS[id].desafio);
