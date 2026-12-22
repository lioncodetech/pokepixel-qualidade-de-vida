// Guerra (Torneio das Guildas) e Masmorra da guilda: a parte de cada membro (22/12/2026).
//
// LIDO NO CÓDIGO E NOS TEXTOS DO JOGO em 22/12/2026, ainda NÃO medido numa conta:
//
//   GUERRA. gvg.home → { enabled, paused, phase, registration }; fases: registration → preparation →
//   attacks → grace → scoring. O líder ou sub-líder inscreve a guilda; cada membro inscreve 6 Pokémon
//   de espécies diferentes, que ficam RESERVADOS até os ataques abrirem.
//     gvg.guild.entry → { entry: { guildId, canEnroll, enrolled, meRegistered } }
//     gvg.prep.state → { prep: { phase, status, titulares[{ trainerId, mons }], suggestions[{ trainerId,
//       gym, creatureIds }], gyms[{ gym, owners[], slots[{ trainerId, mon }] }] } }
//       cada titular põe 3 dos 6 em até 2 ginásios, com no máximo 2 donos cada
//     gvg.war → { war: { phase, paused, status, titular, attacksLeft, theirGyms[{ gym, bestStars,
//       attacks, live }], myAttempts[{ gym, status }] } }; o ataque vira uma partida de PvP (`guildWar`)
//
//   MASMORRA. dungeon.get → { run, rules, canStart }; run: { status, floor, participants[{ trainerId }] }
//     cada membro entra na sala com um Pokémon da equipe; só líder ou sub-líder inicia. Não tem fim:
//     sobe andares até a guilda cair. O selo do chefe e a troca de andar têm temporizador próprio.
//
// O QUE NUNCA FAZ: chamar a guilda (manda aviso aos outros), comprar na loja do torneio, mudar a
// prioridade ou as sugestões da liderança, desfazer o que já foi posto, e sair de uma expedição viva.
(() => {
  'use strict';

  const DEVOLVIDA = new Set(['returned', 'returned_after_close', 'cancelled_countdown']);

  /** O próximo trio a pôr na defesa: `{ gym, creatureIds }`, ou null. A sugestão da liderança vem antes. Pura. */
  const proximoTrio = (prep, eu) => {
    if (!eu || prep?.phase !== 'preparation' || prep.status !== 'paired') return null;
    const meu = (prep.titulares || []).find((t) => t.trainerId === eu);
    const gyms = prep.gyms || [];
    if (!meu || gyms.filter((g) => (g.owners || []).includes(eu)).length >= 2) return null;
    const usados = new Set(gyms.flatMap((g) => (g.slots || []).filter((s) => s.trainerId === eu).map((s) => s.mon?.id)));
    const livres = (meu.mons || []).map((m) => m.id).filter((id) => !usados.has(id));
    const vagos = gyms.filter((g) => !(g.owners || []).includes(eu) && (g.owners || []).length < 2);
    const sugestao = (prep.suggestions || []).find(
      (s) => s.trainerId === eu && s.creatureIds?.length === 3 && s.creatureIds.every((id) => livres.includes(id)) && vagos.some((g) => g.gym === s.gym),
    );
    if (sugestao) return { gym: sugestao.gym, creatureIds: [...sugestao.creatureIds] };
    if (livres.length < 3 || !vagos.length) return null;
    const alvo = [...vagos].sort((a, b) => (a.owners || []).length - (b.owners || []).length || a.gym - b.gym)[0];
    return { gym: alvo.gym, creatureIds: livres.slice(0, 3) };
  };

  /** O ginásio a atacar, `{ gym }` ou `{ motivo }`: o que ainda tem mais estrelas por ganhar. Pura. */
  const proximoAtaque = (war) => {
    if (!war) return { motivo: 'sem confronto nesta rodada' };
    if (war.phase !== 'attacks' || war.paused || war.status !== 'frozen') return { motivo: 'os ataques não estão abertos' };
    if (!war.titular) return { motivo: 'só os titulares atacam' };
    if (!(Number(war.attacksLeft) > 0)) return { motivo: 'seus ataques acabaram' };
    const feitos = new Set((war.myAttempts || []).filter((a) => !DEVOLVIDA.has(a.status)).map((a) => a.gym));
    const alvo = (war.theirGyms || [])
      .filter((g) => !feitos.has(g.gym))
      .sort((a, b) => (Number(a.bestStars) || 0) - (Number(b.bestStars) || 0) || Number(Boolean(a.live)) - Number(Boolean(b.live)) || a.gym - b.gym)[0];
    return alvo ? { gym: alvo.gym } : { motivo: 'nenhum ginásio por atacar' };
  };

  /** O que fazer na masmorra: `{ fazer: 'entrar' | 'esperar' | 'seguir' | 'fechar' }` ou `{ motivo }`. Pura. */
  const planoMasmorra = (d, eu) => {
    if (!d?.rules || !eu) return { motivo: 'indisponível' };
    const { run } = d;
    if (!run) return { fazer: 'entrar' };
    const gente = run.participants || [];
    const dentro = gente.some((p) => p.trainerId === eu);
    if (run.status === 'running') return dentro ? { fazer: 'seguir' } : { motivo: 'a expedição começou sem você' };
    if (run.status !== 'lobby') return { fazer: 'fechar' };
    if (dentro) return { fazer: 'esperar' };
    const max = Number(d.rules.waves?.maxParticipants ?? d.rules.maxParticipants) || Infinity;
    return gente.length >= max ? { motivo: 'a sala está cheia' } : { fazer: 'entrar' };
  };

  if (typeof module === 'object' && module) module.exports = { proximoTrio, proximoAtaque, planoMasmorra };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'guilda', nome: 'Guerra e Masmorra', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const { jogo, rodadas } = globalThis.PPX;
    const euSou = async () => (await jogo.chamar('state.sync'))?.trainer?.id;
    const lerWar = async () => (await jogo.chamar('gvg.war'))?.war;

    // ------------------------------------------------------------- guerra

    const inscrever = async (cfg, so) => {
      let e = (await jogo.chamar('gvg.guild.entry'))?.entry;
      if (!e?.guildId) return 'Guerra: sem guilda';
      if (e.meRegistered) return 'Guerra: você já está inscrito';
      if (!e.enrolled && !(e.canEnroll && cfg.inscreverGuilda)) return 'Guerra: a guilda ainda não foi inscrita pela liderança';
      const ids = await rodadas.idsDoTime(cfg.timeGuerra);
      if (ids.length !== 6) return `Guerra: a inscrição pede seis Pokémon (o time tem ${ids.length})`;
      if (so) return 'Guerra: inscrição aberta, pronta para enviar o time';
      if (!e.enrolled) {
        await jogo.chamar('gvg.guild.enroll');
        e = (await jogo.chamar('gvg.guild.entry'))?.entry;
        if (!e?.enrolled) throw new Error('Guerra: o jogo não confirmou a inscrição da guilda');
      }
      await jogo.chamar('gvg.register', { creatureIds: ids });
      if (!(await jogo.chamar('gvg.guild.entry'))?.entry?.meRegistered) throw new Error('Guerra: o jogo não confirmou a sua inscrição');
      return 'Guerra: time inscrito';
    };

    const preparar = async (so) => {
      const eu = await euSou();
      const lerPrep = async () => (await jogo.chamar('gvg.prep.state'))?.prep;
      let trio = proximoTrio(await lerPrep(), eu);
      if (!trio) return 'Guerra: nada a pôr na defesa';
      if (so) return `Guerra: posso defender o ginásio ${trio.gym}`;
      const postos = [];
      for (let i = 0; i < 2 && trio; i += 1) {
        await jogo.chamar('gvg.prep.place', trio);
        postos.push(trio.gym);
        trio = proximoTrio(await lerPrep(), eu);
      }
      return `Guerra: defesa posta no(s) ginásio(s) ${postos.join(' e ')}`;
    };

    const atacar = async (cfg, so, dizer) => {
      let alvo = proximoAtaque(await lerWar());
      if (!alvo.gym) return `Guerra: ${alvo.motivo}`;
      const creatureIds = await rodadas.idsDoTime(cfg.timeGuerra);
      if (creatureIds.length !== 6) return `Guerra: o ataque pede seis Pokémon (o time tem ${creatureIds.length})`;
      const aberta = async () => {
        const m = (await jogo.chamar('pvp.state'))?.match;
        return m && !['completed', 'cancelled'].includes(m.status) ? m : null;
      };
      if (await aberta()) return 'Guerra: há uma partida aberta no jogo';
      if (so) return `Guerra: posso atacar o ginásio ${alvo.gym}`;
      const feitos = [];
      for (let i = 0; i < 2 && alvo.gym; i += 1) {
        await jogo.chamar('gvg.attack', { gym: alvo.gym, creatureIds, requestId: globalThis.crypto.randomUUID() });
        let m = null;
        for (let j = 0; j < 15 && !m; j += 1) {
          m = await aberta();
          if (!m) await rodadas.espera(2000);
        }
        if (!m?.guildWar) throw new Error(`Guerra: o ataque ao ginásio ${alvo.gym} não abriu a luta`);
        const r = await rodadas.seguirPartida(m, `Ataque ao ginásio ${alvo.gym}`, dizer);
        feitos.push(`ginásio ${alvo.gym}: ${!r ? 'devolvido' : r.won ? 'vitória' : r.draw ? 'empate' : 'derrota'}`);
        // Devolvido pelo servidor volta a ficar livre: tentar já de novo podia repetir sem fim.
        if (!r) break;
        alvo = proximoAtaque(await lerWar());
      }
      return `Guerra: ${feitos.join(', ')}`;
    };

    const guerra = async (cfg, so, dizer) => {
      const h = await jogo.chamar('gvg.home');
      if (!h?.enabled) return 'Guerra: o torneio não está ativo';
      if (h.paused) return 'Guerra: o torneio está pausado';
      if (h.phase === 'registration') return inscrever(cfg, so);
      if (h.phase === 'preparation') return preparar(so);
      if (h.phase === 'attacks') return atacar(cfg, so, dizer);
      return 'Guerra: nada a fazer nesta fase';
    };

    // ------------------------------------------------------------- masmorra

    const lerMasmorra = () => jogo.chamar('dungeon.get');

    const masmorra = async (cfg, dizer, falhas) => {
      const eu = await euSou();
      let d = await lerMasmorra();
      let p = planoMasmorra(d, eu);
      if (p.fazer === 'fechar') {
        d = await jogo.chamar('dungeon.leave');
        p = planoMasmorra(await lerMasmorra(), eu);
      }
      if (p.fazer === 'entrar') {
        const melhor = (await rodadas.equipe()).filter((c) => !(Number(c.hp) <= 0)).sort((a, b) => (Number(b.level) || 0) - (Number(a.level) || 0))[0];
        if (!melhor) return 'Masmorra: nenhum Pokémon de pé na equipe';
        await jogo.chamar('dungeon.join', { creatureId: melhor.id });
        d = await lerMasmorra();
        p = planoMasmorra(d, eu);
      }
      if (p.motivo) return `Masmorra: ${p.motivo}`;

      const limite = Date.now() + cfg.espera * 60000;
      let iniciei = false;
      while (p.fazer === 'esperar') {
        const n = d.run?.participants?.length || 0;
        if (cfg.iniciar && d.canStart && !iniciei && n >= cfg.minimo) {
          iniciei = true;
          await jogo.chamar('dungeon.start');
        } else if (Date.now() >= limite) {
          await jogo.chamar('dungeon.leave');
          return `Masmorra: ninguém iniciou em ${cfg.espera} min; saí da sala`;
        } else {
          dizer(`Masmorra: na sala, ${n} membro(s)…`);
          await rodadas.espera(5000);
        }
        d = await lerMasmorra();
        p = planoMasmorra(d, eu);
      }
      if (p.fazer !== 'seguir') return `Masmorra: ${p.motivo || 'a sala fechou'}`;

      const lugar = (await globalThis.PPX.lugares.atual().catch(() => null))?.lugar || null;
      if (lugar) await jogo.chamar('cacada.sair');
      let andar = Number(d.run.floor) || 1;
      let erros = 0;
      let viva = true;
      try {
        await jogo.chamar('masmorra.entrar').catch((e) => falhas.push(`mostrar a masmorra: ${e.message}`));
        const ate = Date.now() + 3 * 3600000;
        while (p.fazer === 'seguir') {
          if (Date.now() > ate) throw new Error('Masmorra: passou de 3 horas; deixei-a no jogo');
          andar = Number(d.run.floor) || andar;
          dizer(`Masmorra: andar ${andar}…`);
          await rodadas.espera(8000);
          try {
            d = await lerMasmorra();
            p = planoMasmorra(d, eu);
            erros = 0;
          } catch (e) {
            erros += 1;
            if (erros >= 5) throw e;
          }
        }
        viva = false;
      } finally {
        // Só volta à caçada se a expedição acabou: com ela viva, sair seria abandonar a guilda.
        if (!viva) {
          // O próprio jogo fecha a expedição e volta ao salão em ~3 s; viajar antes disputaria a tela.
          await rodadas.espera(6000);
          const fim = await lerMasmorra().catch(() => null);
          if (planoMasmorra(fim, eu).fazer === 'fechar') await jogo.chamar('dungeon.leave').catch(() => {});
          if (lugar) await globalThis.PPX.lugares.voltar(lugar, dizer).catch((e) => falhas.push(`voltar para a caçada: ${e.message}`));
        }
      }
      return `Masmorra: a expedição foi até o andar ${andar}`;
    };

    rodadas.montar({
      id: 'guilda',
      nome: 'Guerra e Masmorra',
      chave: 'lioncode:guilda:v1',
      canto: { left: '360px', top: '40px' },
      campos: {
        guerra: { tipo: 'sim', rotulo: 'Guerra das guildas' },
        timeGuerra: { tipo: 'time', rotulo: 'Time da guerra' },
        inscreverGuilda: { tipo: 'sim', rotulo: 'Inscrever a guilda, se eu for da liderança' },
        masmorra: { tipo: 'sim', rotulo: 'Masmorra da guilda' },
        espera: { tipo: 'numero', rotulo: 'Minutos esperando na sala', padrao: 5, min: 1, max: 30 },
        iniciar: { tipo: 'sim', rotulo: 'Iniciar, se eu for da liderança' },
        minimo: { tipo: 'numero', rotulo: 'Iniciar com quantos membros', padrao: 2, min: 1, max: 50 },
      },
      nota: 'Os seis inscritos na guerra ficam reservados até os ataques abrirem. Na masmorra vai o Pokémon de maior nível da equipe.',
      exemplo: '21:00-21:10',
      rotuloAgora: 'Fazer agora',
      pedirVez: (dizer) => globalThis.PPX.esperarAVez('guilda', dizer),
      ler: async ({ cfg }) => {
        if (!cfg.guerra && !cfg.masmorra) return 'Marque a Guerra, a Masmorra ou as duas.';
        const partes = [];
        if (cfg.guerra) partes.push(await guerra(cfg, true));
        if (cfg.masmorra) {
          const p = planoMasmorra(await lerMasmorra(), await euSou());
          partes.push(`Masmorra: ${p.motivo || { entrar: 'posso entrar na sala', esperar: 'você está na sala', seguir: 'você está na expedição', fechar: 'a última expedição acabou' }[p.fazer]}`);
        }
        return `${partes.join('; ')}.`;
      },
      fazer: async ({ cfg, dizer, feito, falhas }) => {
        if (!cfg.guerra && !cfg.masmorra) return dizer('Marque a Guerra, a Masmorra ou as duas.', true);
        const tentar = (promessa) => promessa.then((t) => feito.push(t), (e) => falhas.push(e.message));
        if (cfg.guerra) await tentar(guerra(cfg, false, dizer));
        if (cfg.masmorra) await tentar(masmorra(cfg, dizer, falhas));
      },
    });
  });
})();
