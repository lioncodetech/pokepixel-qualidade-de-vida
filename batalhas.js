// Elite 4 e Battle Tower: as batalhas com tentativa GRÁTIS, com o time escolhido, e a volta para a
// caçada no fim (22/12/2026, pedido do dono: "se der para automatizar, automatize").
//
// LIDO NO CÓDIGO E NOS TEXTOS DO JOGO em 22/12/2026, ainda NÃO medido numa conta:
//
//   gym.overview { region } → { overview: { locked, leagueOpensAt, regions, league } }
//     league: { state, unlocked, badges, required, runPosition, freeAttempt, nextCost,
//               unlockedDifficulties, v3: { nemesisBlocked[] } }
//     state   'collecting' (faltam insígnias) · 'ready' · 'active' (no meio dos membros) ·
//             'retry_pending' (perdeu; recomeçar é PAGO) · 'weekly_won'
//     há uma tentativa grátis por semana em cada região; a semana vira na segunda, 00h de Brasília.
//   league.start { region, difficulty, pay } e league.next { region } → { battle }
//
//   tower.infinite.state { around } → { tower: { enabled, battleOpen, attempt: { floor } | null,
//     attempts: { freeUsed, freeTotal, extraPurchased, left } } }
//   tower.infinite.start { requestId } → { tower } · tower.infinite.challenge {} → { battle }
//     começar e vencer não gastam nada; a DERROTA gasta uma das tentativas grátis do mês (e só
//     depois as compradas). A escalada fica guardada entre uma rodada e outra.
//
//   A luta é a mesma do ginásio: gym.ready, gym.current, gym.ack (ver `gym.js`).
//
// O QUE ESTA FERRAMENTA NUNCA FAZ: pagar. Só começa com `freeAttempt === true`; `league.retry` e as
// compras da Torre nem passam na ponte; e uma tentativa que a pessoa comprou não é gasta aqui.
(() => {
  'use strict';

  const DIFICULDADES = [
    ['casual', 'Casual'],
    ['hard', 'Difícil'],
    ['nightmare', 'Pesadelo'],
  ];
  const FIM = new Set(['completed', 'cancelled']);
  const ANDARES = { min: 1, max: 100, padrao: 10 };

  /**
   * O que fazer na Elite 4 de uma região: `{ fazer: 'comecar' | 'continuar' }` ou `{ motivo }`. Pura.
   * `semTime`: o time certo ainda não está montado, então a restrição do Pesadelo não conta.
   */
  const planoLiga = (o, dificuldade, { semTime = false } = {}) => {
    const l = o?.league;
    if (!l || o.enabled === false) return { motivo: 'indisponível' };
    if (o.locked) return { motivo: 'região fechada' };
    if (l.state === 'weekly_won') return { motivo: 'já vencida nesta semana' };
    if (Number(o.leagueOpensAt) > 0) return { motivo: 'abre na próxima segunda' };
    if (l.unlocked !== true || l.state === 'collecting') return { motivo: `faltam insígnias (${l.badges ?? '?'}/${l.required ?? '?'})` };
    if (l.state === 'active') return { fazer: 'continuar' };
    if (l.state !== 'ready' || l.freeAttempt !== true) return { motivo: 'a tentativa grátis da semana acabou' };
    if (l.unlockedDifficulties?.[dificuldade] === false) return { motivo: 'dificuldade ainda não liberada' };
    if (!semTime && dificuldade === 'nightmare' && l.v3?.nemesisBlocked?.length) return { motivo: 'o time tem o tipo proibido no Pesadelo' };
    return { fazer: 'comecar' };
  };

  /** O que fazer na Torre: `{ fazer: 'comecar' | 'subir', andar }` ou `{ motivo }`. Pura. */
  const planoTorre = (t) => {
    if (!t || t.enabled !== true) return { motivo: 'a Torre sem fim não está ativa no jogo' };
    if (t.battleOpen) return { motivo: 'há uma luta em andamento' };
    const gratis = Number(t.attempts?.freeTotal) - Number(t.attempts?.freeUsed);
    // Sem tentativa grátis, uma derrota gastaria uma comprada com diamantes.
    if (!(gratis > 0)) return { motivo: 'as tentativas grátis do mês acabaram' };
    return t.attempt ? { fazer: 'subir', andar: (Number(t.attempt.floor) || 0) + 1 } : { fazer: 'comecar', andar: 1 };
  };

  const andaresValidos = (n) => Math.min(ANDARES.max, Math.max(ANDARES.min, Math.floor(Number(n)) || ANDARES.padrao));

  if (typeof module === 'object' && module) module.exports = { planoLiga, planoTorre, andaresValidos, DIFICULDADES };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'batalhas', nome: 'Elite 4 e Torre', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const CHAVE = 'lioncode:batalhas:v1';
    const MINHA_VEZ = 'batalhas';
    const { jogo, escapar } = globalThis.PPX;
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const PADRAO = {
      liga: false,
      torre: false,
      time: '',
      dificuldade: 'casual',
      andares: ANDARES.padrao,
      auto: { ligado: false, horarios: '', dias: '', ultima: 0 },
    };
    const lido = globalThis.PPX.lerChave(CHAVE, null) || {};
    const cfg = { ...PADRAO, ...lido, auto: { ...PADRAO.auto, ...(lido.auto || {}) } };
    cfg.andares = andaresValidos(cfg.andares);
    if (!DIFICULDADES.some(([d]) => d === cfg.dificuldade)) cfg.dificuldade = 'casual';
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    let ocupado = false;

    // ------------------------------------------------------------- leitura

    const visaoDe = async (region) => (await jogo.chamar('gym.overview', { region }))?.overview;

    /** As regiões que o jogo tem E que a conta abriu, como no `gym.js`. */
    const regioes = async () => {
      const f = (await jogo.chamar('features.get'))?.features || {};
      const existem = Object.keys(f)
        .filter((k) => k.startsWith('gym.') && f[k] === true)
        .map((k) => k.slice(4));
      if (!existem.length) return [];
      const abertas = (await visaoDe(existem[0]))?.regions;
      return abertas ? existem.filter((r) => abertas[r] === true) : existem;
    };
    const lerTorre = async () => (await jogo.chamar('tower.infinite.state', { around: 0 }))?.tower;

    /** O que há para fazer, e em palavras o que não há. */
    const planejar = async (opcoes) => {
      const ligas = [];
      const notas = [];
      if (cfg.liga)
        for (const region of await regioes()) {
          const p = planoLiga(await visaoDe(region), cfg.dificuldade, opcoes);
          if (p.fazer) ligas.push(region);
          else notas.push(`Elite 4 de ${region}: ${p.motivo}`);
        }
      let torre = false;
      if (cfg.torre) {
        const p = planoTorre(await lerTorre());
        torre = Boolean(p.fazer);
        if (!torre) notas.push(`Torre: ${p.motivo}`);
      }
      return { ligas, torre, notas };
    };

    // ------------------------------------------------------------- as lutas (já com a vez)

    /** Leva uma luta até o fim e fecha-a. Uma leitura perdida não larga a luta a meio. */
    const ateOFim = async (inicial, nome, dizer) => {
      let battle = inicial;
      if (!battle?.id) throw new Error(`${nome}: o jogo não abriu a luta`);
      const { id } = battle;
      if (battle.status === 'preparing') {
        const equipe = (await jogo.chamar('team.slots'))?.team || [];
        battle = (await jogo.chamar('gym.ready', { battleId: id, ids: equipe.map((c) => c.id) }))?.battle || battle;
      }
      const ate = Date.now() + 15 * 60000;
      let erros = 0;
      while (battle && !FIM.has(battle.status)) {
        if (Date.now() > ate) throw new Error(`${nome}: a luta passou de 15 minutos; deixei-a no jogo`);
        dizer(`${nome}: em luta…`);
        try {
          battle = (await jogo.chamar('gym.current'))?.battle || null;
          erros = 0;
        } catch (e) {
          erros += 1;
          if (erros >= 5) throw e;
        }
        if (battle && !FIM.has(battle.status)) await espera(4000);
      }
      await jogo.chamar('gym.ack', { battleId: id }).catch(() => {});
    };

    /** A Elite 4 de uma região, membro a membro, até vencer ou perder. Devolve a frase do que houve. */
    const fazerLiga = async (region, dizer) => {
      const nome = `Elite 4 de ${region}`;
      let posicao = 0;
      // Quatro membros e o campeão; as voltas a mais são só um teto.
      for (let i = 0; i < 8; i += 1) {
        const o = await visaoDe(region);
        if (o?.league?.state === 'weekly_won') return `${nome}: vencida`;
        const p = planoLiga(o, cfg.dificuldade);
        // Depois da primeira luta só se CONTINUA: outra tentativa é outra rodada.
        if (!p.fazer || (i > 0 && p.fazer !== 'continuar')) return i > 0 ? `${nome}: perdeu` : `${nome}: ${p.motivo}`;
        const agora = Number(o.league.runPosition) || 0;
        if (i > 0 && agora <= posicao) return `${nome}: parou no membro ${agora}`;
        posicao = agora;
        const { battle } =
          (p.fazer === 'continuar'
            ? await jogo.chamar('league.next', { region })
            : await jogo.chamar('league.start', { region, difficulty: cfg.dificuldade, pay: 'gold' })) || {};
        await ateOFim(battle, nome, dizer);
      }
      return `${nome}: parei depois de 8 lutas`;
    };

    /** Sobe a Torre até `cfg.andares` andares, ou até a primeira derrota. */
    const subirTorre = async (dizer) => {
      let vencidos = 0;
      for (; vencidos < cfg.andares; vencidos += 1) {
        let p = planoTorre(await lerTorre());
        if (p.fazer === 'comecar') {
          await jogo.chamar('tower.infinite.start', { requestId: globalThis.crypto.randomUUID() });
          p = planoTorre(await lerTorre());
        }
        if (p.fazer !== 'subir') return `Torre: ${vencidos} andar(es); parei: ${p.motivo || 'a escalada não abriu'}`;
        const { battle } = (await jogo.chamar('tower.infinite.challenge')) || {};
        await ateOFim(battle, `Torre, ${p.andar}º andar`, dizer);
        // Vencer deixa a escalada no andar vencido; perder encerra-a.
        if (!((Number((await lerTorre())?.attempt?.floor) || 0) >= p.andar)) return `Torre: ${vencidos} andar(es), perdeu no ${p.andar}º`;
      }
      return `Torre: ${vencidos} andar(es) vencido(s)`;
    };

    /** A rodada inteira. Pede a vez, luta, e devolve o time e a caçada como estavam. */
    const rodada = async (dizer) => {
      if (ocupado) return;
      if (!cfg.liga && !cfg.torre) return dizer('Marque a Elite 4, a Torre ou as duas.', true);
      ocupado = true;
      desenhar();
      let soltar = null;
      let voltarPara = null;
      let timeAntes = null;
      const feito = [];
      const falhas = [];
      try {
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        const fora = await globalThis.PPX.lugares.foraPorque();
        if (fora) return dizer(`Não comecei: você está ${fora}.`, true);
        const aberta = (await jogo.chamar('gym.current'))?.battle;
        if (aberta && !FIM.has(aberta.status)) return dizer('Não comecei: há uma luta em andamento.', true);
        if (aberta?.id) await jogo.chamar('gym.ack', { battleId: aberta.id }).catch(() => {});

        const plano = await planejar({ semTime: Boolean(cfg.time) });
        if (!plano.ligas.length && !plano.torre) return dizer(`Nada a fazer. ${plano.notas.join('; ')}.`);
        if (cfg.time) {
          timeAntes = ((await jogo.chamar('team.slots'))?.team || []).map((c) => c.id);
          dizer(`Montando o time ${cfg.time}…`);
          await globalThis.PPX.times.usar(cfg.time, dizer);
        }
        const onde = await globalThis.PPX.lugares.atual().catch(() => null);
        if (onde?.lugar) {
          voltarPara = onde.lugar;
          await jogo.chamar('cacada.sair');
        }
        for (const region of plano.ligas)
          await fazerLiga(region, dizer).then(
            (t) => feito.push(t),
            (e) => falhas.push(e.message),
          );
        if (plano.torre)
          await subirTorre(dizer).then(
            (t) => feito.push(t),
            (e) => falhas.push(e.message),
          );
      } catch (e) {
        falhas.push(e.message);
      } finally {
        try {
          if (timeAntes) await globalThis.PPX.times.usar({ nome: 'o time de antes', ids: timeAntes }, dizer);
        } catch (e) {
          falhas.push(`devolver o time: ${e.message}`);
        }
        try {
          if (voltarPara) await globalThis.PPX.lugares.voltar(voltarPara, dizer);
        } catch (e) {
          falhas.push(`voltar para a caçada: ${e.message}`);
        }
        if (feito.length || falhas.length)
          dizer(`${feito.length ? `${feito.join('; ')}.` : ''}${falhas.length ? ` Não consegui: ${falhas.join('; ')}.` : ''}`.trim(), falhas.length > 0);
        if (soltar) soltar();
        ocupado = false;
        desenhar();
      }
    };

    // ------------------------------------------------------------- o painel

    const { corpo, dizer } = globalThis.PPX.painel({
      id: 'batalhas',
      titulo: 'Elite 4 e Torre',
      largura: 290,
      canto: { left: '320px', top: '140px' },
    });
    corpo.innerHTML = `
      <label><input type="checkbox" data-liga> Elite 4 (uma grátis por semana e região)</label>
      <label>Dificuldade <select data-dif>${DIFICULDADES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
      <label><input type="checkbox" data-torre> Battle Tower</label>
      <label>Andares por rodada <input type="number" data-andares min="${ANDARES.min}" max="${ANDARES.max}" style="width:60px"></label>
      <label>Time <select data-time></select></label>
      <div class="nota">Só tentativas grátis; nunca paga. Perder gasta a tentativa: na Elite 4 a da semana,
        na Torre uma das do mês. Escolha o time mais forte.</div>
      <div class="botoes"><button class="b" data-ler>Ler</button><button class="b" data-agora>Lutar agora</button></div>
      <div class="nota" style="margin-top:6px">Sozinho, uma vez por janela</div>
      <label>Horários <input data-horarios placeholder="13:00-13:20" style="width:150px"></label>
      <div class="botoes"><button class="b" data-auto></button></div>
      <div class="nota" data-proxima></div>`;
    const $ = (s) => corpo.querySelector(s);

    const editorDias = globalThis.PPX.agenda?.montarControles({
      resumoDe: (dias) => globalThis.PPX.agenda.resumo({ dias, horarios: cfg.auto.horarios }),
    });
    if (editorDias) {
      $('[data-horarios]').parentElement.after(editorDias.el);
      editorDias.escrever(cfg.auto.dias);
      editorDias.campo.addEventListener('change', () => {
        cfg.auto.dias = editorDias.campo.value;
        gravar();
        agendar();
      });
    }

    const desenhar = () => {
      const times = globalThis.PPX.timesGuardados?.() || [];
      $('[data-time]').innerHTML =
        `<option value="">a equipe que estiver</option>` +
        times.map((t) => `<option value="${escapar(t.nome)}">${escapar(t.nome)}</option>`).join('');
      $('[data-time]').value = times.some((t) => t.nome === cfg.time) ? cfg.time : '';
      $('[data-liga]').checked = cfg.liga;
      $('[data-torre]').checked = cfg.torre;
      $('[data-dif]').value = cfg.dificuldade;
      $('[data-andares]').value = cfg.andares;
      $('[data-horarios]').value = cfg.auto.horarios;
      $('[data-auto]').textContent = cfg.auto.ligado ? 'Desligar' : 'Ligar';
      $('[data-agora]').disabled = ocupado;
      $('[data-ler]').disabled = ocupado;
    };

    let relogio = 0;
    const agendar = () => {
      clearTimeout(relogio);
      const ms = cfg.auto.ligado
        ? (globalThis.PPX.agenda?.esperaDaAgenda({ horarios: cfg.auto.horarios, dias: cfg.auto.dias }, cfg.auto.ultima) ?? null)
        : null;
      // O setTimeout não aceita mais de ~24,8 dias (dispararia já): esperas maiores dormem em pedaços.
      const LIMITE = 2 ** 31 - 1;
      if (ms !== null)
        relogio = setTimeout(
          () => {
            if (ms > LIMITE) return agendar();
            cfg.auto.ultima = Date.now();
            gravar();
            void rodada(dizer).finally(agendar);
          },
          Math.min(ms, LIMITE),
        );
      $('[data-proxima]').textContent = !cfg.auto.ligado
        ? 'Desligado.'
        : ms === null
          ? 'Ligado, mas sem horário válido.'
          : `Próximo: ${new Date(Date.now() + ms).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.`;
    };

    $('[data-ler]').addEventListener('click', async () => {
      if (!cfg.liga && !cfg.torre) return dizer('Marque a Elite 4, a Torre ou as duas.', true);
      try {
        const { ligas, torre, notas } = await planejar({ semTime: Boolean(cfg.time) });
        const ha = [...ligas.map((r) => `Elite 4 de ${r}`), ...(torre ? ['Torre'] : [])];
        dizer(`${ha.length ? `Pronto para lutar: ${ha.join(', ')}.` : 'Nada a fazer.'}${notas.length ? ` ${notas.join('; ')}.` : ''}`);
      } catch (e) {
        dizer(`Não consegui ler: ${e.message}`, true);
      }
    });
    $('[data-agora]').addEventListener('click', () => void rodada(dizer));
    $('[data-auto]').addEventListener('click', () => {
      cfg.auto.ligado = !cfg.auto.ligado;
      gravar();
      desenhar();
      agendar();
    });
    corpo.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-liga]')) cfg.liga = t.checked;
      else if (t.matches('[data-torre]')) cfg.torre = t.checked;
      else if (t.matches('[data-time]')) cfg.time = t.value;
      else if (t.matches('[data-dif]')) cfg.dificuldade = t.value;
      else if (t.matches('[data-andares]')) t.value = cfg.andares = andaresValidos(t.value);
      else if (t.matches('[data-horarios]')) cfg.auto.horarios = t.value.trim().slice(0, 200);
      else return;
      gravar();
      agendar();
    });

    const botoes = globalThis.PPX.config?.montarBotoes({
      id: 'batalhas',
      nome: 'Elite 4 e Torre',
      // O time é um nome do Times desta conta e não viaja; o carimbo também não.
      coletar: () => ({
        liga: cfg.liga,
        torre: cfg.torre,
        dificuldade: cfg.dificuldade,
        andares: cfg.andares,
        horarios: cfg.auto.horarios,
        dias: cfg.auto.dias,
      }),
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a rodada terminar antes de importar');
        cfg.liga = d?.liga === true;
        cfg.torre = d?.torre === true;
        cfg.dificuldade = DIFICULDADES.some(([v]) => v === d?.dificuldade) ? d.dificuldade : 'casual';
        cfg.andares = andaresValidos(d?.andares);
        cfg.auto = { ...cfg.auto, ligado: false, horarios: String(d?.horarios ?? '').slice(0, 200), dias: String(d?.dias ?? '').slice(0, 200) };
        editorDias?.escrever(cfg.auto.dias);
        gravar();
        desenhar();
        agendar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    desenhar();
    agendar();
  });
})();
