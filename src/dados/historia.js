// O fio da história: em que ponto a partida está, o próximo passo e as cenas.
// Uma cena recebe `c`, que sabe falar, esperar, tocar som, viajar e mostrar os cantos. Quem desenha é mapa/tela.js.
export const fase = j => (j.sinais.cantos ? 3 : j.sinais.venceu_quiteria ? 2 : j.time.length ? 1 : 0);
// Falas por fase: 0 sem bravio, 1 com bravio, 2 depois da mestra, 3 cantos de volta. Lista que falta repete a anterior.
export const porFase = (...l) => j => { for (let i = Math.min(fase(j), l.length - 1); i >= 0; i--) if (l[i]) return typeof l[i] === 'function' ? l[i](j) : l[i]; return l.find(Boolean); };

export function objetivo(j) {
  const s = j.sinais;
  if (!j.time.length) return 'Fale com Alzira na oficina, a casa azul a oeste da praça.';
  if (s.fim) return 'A demo terminou. Explore, complete o time e tente vencer o Tonho de novo.';
  if (s.cantos) return 'Os cantos estão livres. Volte à Vila Candeia.';
  if (s.venceu_quiteria) return 'Use a espátula na parede de barro novo, a oeste da gruta.';
  if (s.venceu_tonho2) return 'Atravesse a Gruta do Oleiro e encontre Dona Quitéria.';
  return 'Siga a leste pela Trilha do Capim, cruze o rio e procure a Gruta do Oleiro.';
}

export const ABERTURA = ['Faz três noites que a Vila Candeia dorme em silêncio.', 'Nenhum bravio canta. O poço calou, e as cores da vila amanheceram mais fracas.', 'Alzira mandou chamar você. A oficina dela é a casa azul.'];

export const CENAS = {
  async aposQuiteria(c) {
    await c.falar('Dona Quitéria', ['Quebrei. E olha que sou eu quem faz os potes por aqui.', 'Sente. Um caldo para você, água fresca para eles.']); c.curar();
    await c.falar('Dona Quitéria', ['No mês passado, um caixeiro-viajante comprou quarenta potes meus. Aurélio, o nome.', 'Pagou bem e pediu tampa que não deixasse passar nem suspiro. Eu não perguntei para quê.', 'Depois disso os bravios calaram. Ele guardou os cantos, criança. Nos meus potes.', 'Ele fechou uma passagem no lado oeste da gruta com barro novo. Leve minha espátula: ela abre.']);
    c.som('fanfarra'); await c.falar('', ['Você recebeu a Espátula de Quitéria!']); c.j.sinais.ouviu_quiteria = true; c.salvar();
  },
  async cantosLivres(c) {
    await c.falar('Aurélio', ['Você ouve? Estão cantando de dentro dos potes. Todos ao mesmo tempo.', 'Eu guardei os cantos e perdi a música. Que coleção mais triste.', 'Solte. Solte antes que eu mude de ideia.']);
    await c.quebrarPotes(); c.j.sinais.cantos = true; c.salvar(); await c.esperar(1200);
    await c.falar('Aurélio', ['Aquele ali, o último. Era ela. Era o fim da canção.', 'Um dos potes não está aqui. O maior. Eu o vendi a um navio, na Costa dos Naufrágios.', 'Vou atrás dele. Desta vez, para abrir.']);
    c.some('aurelio'); c.j.sinais.aurelio_foi = true; c.salvar(); await c.esperar(500);
    await c.falar('', ['Os cantos sobem pela gruta, atravessam o rio e correm para casa. Você corre atrás.']);
    await c.viajar({ mapa: 'vila', x: 14, y: 15, dir: 'direita' });
  },
  async festa(c) {
    c.cantar(17, 13, 14); await c.esperar(900);
    await c.falar('Seu Firmino', ['Escute! O poço! O poço está cantando!', 'Setenta anos ouvindo essa água, e hoje parece a primeira vez.']);
    c.cantar(17, 13, 10);
    await c.falar('Alzira', ['Rondeiro não é quem manda nos bravios. É quem escuta quando todo mundo desistiu de ouvir.', 'Você já não é aprendiz. A trilha é sua.']);
    await c.falar('Tonho', ['Eu vigiei a entrada o tempo todo. Só para constar.']);
    c.j.sinais.fim = true; c.salvar(); await c.fim();
  },
};
