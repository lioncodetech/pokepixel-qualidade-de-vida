// Eventos: resgata o presente diário, as tarefas diárias/semanais/mensais, as quests da Jornada e
// as metas de captura, e entra na raid do World Boss quando ela abre — refeito para o jogo novo
// (14/12/2026; tarefas e metas em 17/12/2026).
//
// O QUE O JOGO NOVO DIZ, medido na conta do dono:
//
//   daily.status → { can_claim, claimed_today, current_day, cycle_days, next_reset_at, days[] }
//   daily.claim {} → { reward, status }           o "Presente diário" (28 dias)
//
//   dailyTasks.list {} → { enabled, tasks[], earned_today, daily_cap: 100,
//                          weekly: { tasks[], earned_week, weekly_cap: 500 },
//                          monthly: { tasks[], earned_month, monthly_cap: 600 }, rewards[] }
//     cada tarefa: { id, name, kind, target, progress, points, completed, claimed }
//   dailyTasks.claimAll { period, weekly } → { claimed, points, earned_today, period }
//     o mesmo pedido do botão "Resgatar" de cada aba. Medido: period 'daily' resgatou 4 tarefas,
//     80 pontos. As recompensas por pontos (Safari Ticket aos 100 do dia, caixas e cartas da
//     semana e do mês) o jogo entrega sozinho ao chegar nos pontos; não há o que pedir.
//
//   quests.list {} → { data: [{ id, name, type, target, progress, completed, claimed, … }] }
//   quests.claimAll {} → { claimed }               as quests da Jornada ("Alcance o nível 75")
//
//   goals.list {} → { data: [{ species_id, capture_tiers[], kill_tiers[] }] }   251 espécies
//   goals.claimAll {} → …                          as metas de captura e de derrota por espécie
//
//   worldboss.state → { agenda[], raid: { available, participating, queuePosition, bossName, … } }
//   entrar na raid é pelo store do World Boss (ver `jogo-main.js`, ação `worldboss.entrar`), que
//   leva o treinador para a arena na tela, como o botão do jogo.
//
//   profession.facility.view { facility: 'farm' | 'mine' } → { data: { stored, stored_items[],
//     capacity, storage_hours: 12, special[], … } }
//   profession.facility.collect { qty: 0, facility, request_id } → { data: { facility, received[] } }
//     o botão "pegar tudo" da Fazenda e da Mina (qty 0 é tudo; é o que o botão do jogo manda).
//     Medido em 17/12/2026: 71× Grão Dourado, e a fazenda ficou com 0 guardado.
//   profession.facility.collect_special { facility, request_id } → o mesmo, para os achados raros.
//
//   guild.get {} → { guild, missions[], shop[], donations[], myPoints, role, … }   (sem "data")
//     guild é null para quem não está em guilda. Cada missão: { id, kind, target, progress, points,
//     exp, reset: 'daily' | 'weekly', requiredLevel, claimed, canClaim } — medido em 17/12/2026 na
//     PokeCartel (nível 2): 3 diárias (10.000 derrotas, 500 capturas, 500 de contribuição) e 2
//     semanais (50 andares de dungeon, 5.000 de contribuição).
//   guild.claimAll {} → …   o "Resgatar todas" da aba de missões. Medido: resgatou as 2 prontas, +1.700 pts.
//   guild.donate { optionId } GASTA (dólares ou diamantes) e guild.buy gasta pontos da guilda:
//     ficam fora da ponte.
//
// Nada aqui gasta nem destrói: resgatar é de graça, e a raid não cobra entrada. FAZER as tarefas
// (ginásio, despertar, shards, EV…) fica de fora de propósito — cada uma gasta ou destrói alguma
// coisa, e o dono decidiu, em 17/12/2026, só resgatar por enquanto.
(() => {
  'use strict';

  /** O que fazer agora, pelo que o jogo disse. Pura. */
  const tarefas = ({ cfg, diario, chefe }) => {
    const fazer = [];
    if (cfg.diario && diario?.enabled && diario.can_claim) fazer.push('diario');
    if (cfg.chefe && chefe?.raid?.available && !chefe.raid.participating && !(chefe.raid.queuePosition > 0)) fazer.push('chefe');
    return fazer;
  };

  const pronta = (t) => t && t.completed === true && t.claimed !== true;

  /** As abas das tarefas com algo concluído e não resgatado, na ordem do jogo. Pura. */
  const periodosProntos = (lista) => {
    if (!lista || lista.enabled === false) return [];
    const abas = [
      ['daily', lista],
      ['weekly', lista.weekly],
      ['monthly', lista.monthly],
    ];
    return abas.filter(([, aba]) => aba && aba.enabled !== false && (aba.tasks || []).some(pronta)).map(([p]) => p);
  };

  /** Quantas metas por espécie (captura e derrota) estão prontas para resgatar. Pura. */
  const metasProntas = (metas) =>
    (metas?.data || []).reduce(
      (soma, especie) =>
        soma +
        Object.entries(especie || {})
          .filter(([k, v]) => k.endsWith('_tiers') && Array.isArray(v))
          .reduce((n, [, v]) => n + v.filter(pronta).length, 0),
      0,
    );

  /** O que há para pegar numa instalação (Fazenda ou Mina), pelo que o jogo disse. Pura. */
  const coletaPronta = (vista) => {
    const d = vista?.data || vista || {};
    return { comum: Number(d.stored) > 0, especial: Array.isArray(d.special) && d.special.length > 0 };
  };

  /** As instalações das profissões, como o jogo as chama. */
  const INSTALACOES = [
    ['farm', 'Fazenda'],
    ['mine', 'Mina'],
  ];

  /** Quantas missões da guilda estão prontas (o jogo diz `canClaim`); zero sem guilda. Pura. */
  const guildaPronta = (resposta) => {
    const d = resposta?.data || resposta || {};
    if (!d.guild) return 0;
    return (Array.isArray(d.missions) ? d.missions : []).filter((m) => m && m.canClaim === true && m.claimed !== true).length;
  };

  /** Quantas quests da Jornada estão prontas para resgatar. Pura. */
  const questsProntas = (quests) => (quests?.data || []).filter(pronta).length;

  /**
   * Os resgates com agenda própria (17/12/2026, pedido do dono): cada um com as suas janelas de
   * horário — quantas quiser, "10:00-10:10, 15:00-15:10, 23:00-23:10" — e os seus dias, pelo
   * calendário partilhado (`agenda.js`): vazio é todo dia, "dom" uma vez por semana, "último" uma
   * vez por mês. Uma rodada por janela, num instante sorteado dentro dela.
   *
   * Os padrões caem antes da virada de cada contagem, medida em 17/12/2026: o dia vira à
   * meia-noite de Brasília, a semana na segunda (por isso domingo 23h) e o mês no dia 1.
   */
  const LINHAS = [
    { id: 'daily', nome: 'Tarefas diárias', horarios: '10:00-10:10, 15:00-15:10, 23:00-23:10', dias: '' },
    { id: 'weekly', nome: 'Tarefas semanais', horarios: '23:00-23:10', dias: 'dom' },
    { id: 'monthly', nome: 'Tarefas mensais', horarios: '23:00-23:10', dias: 'último' },
    { id: 'extras', nome: 'Jornada e metas de espécie', horarios: '10:00-10:10, 23:00-23:10', dias: '' },
    // A Fazenda e a Mina guardam até 12 horas de produção (nível 1): de 12 em 12 horas, nada se perde.
    { id: 'coleta', nome: 'Fazenda e Mina (pegar tudo)', horarios: '09:00-09:10, 21:00-21:10', dias: '' },
    // As missões da guilda contam derrotas e capturas do dia: perto do fim do dia já estão cheias.
    { id: 'guilda', nome: 'Missões da guilda', horarios: '15:00-15:10, 23:00-23:10', dias: '' },
  ];

  /**
   * A configuração guardada, completa. Pura. Quem vinha da versão de dez em dez minutos (caixas
   * `tarefas`, `missoes`, `metas`) chega com as mesmas coisas ligadas, já nos horários padrão.
   */
  const migrar = (lido = {}) => {
    const l = lido && typeof lido === 'object' ? lido : {};
    const agendas = {};
    for (const linha of LINHAS) {
      const g = l.agendas?.[linha.id];
      const antes =
        linha.id === 'coleta' || linha.id === 'guilda' ? false : linha.id === 'extras' ? l.missoes === true || l.metas === true : l.tarefas === true;
      agendas[linha.id] = {
        ligado: g ? g.ligado === true : antes,
        horarios: typeof g?.horarios === 'string' ? g.horarios.slice(0, 200) : linha.horarios,
        dias: typeof g?.dias === 'string' ? g.dias.slice(0, 200) : linha.dias,
        ultima: Number(g?.ultima) || 0,
      };
    }
    return { diario: l.diario === true, chefe: l.chefe === true, agendas };
  };

  /**
   * O maior atraso que o `setTimeout` aceita (~24,8 dias). Acima disto ele dispara NA HORA — e
   * "último dia do mês" pode estar a 30 dias. Esperas maiores dormem em pedaços.
   */
  const LIMITE_DO_RELOGIO = 2 ** 31 - 1;

  if (typeof module === 'object' && module)
    module.exports = { tarefas, periodosProntos, metasProntas, questsProntas, coletaPronta, guildaPronta, INSTALACOES, LINHAS, migrar, LIMITE_DO_RELOGIO };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'eventos', nome: 'Eventos', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const CHAVE = 'lioncode:eventos:v2';
    const MINHA_VEZ = 'eventos';
    const { jogo, escapar } = globalThis.PPX;
    const agenda = globalThis.PPX.agenda;
    const cfg = migrar(globalThis.PPX.lerChave(CHAVE, null));
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    const NOMES = { daily: 'diárias', weekly: 'semanais', monthly: 'mensais' };
    let ocupado = false;
    let pontos = '';

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'eventos', titulo: 'Eventos', largura: 310, canto: { right: '16px', bottom: '16px' } });
    corpo.innerHTML = `
      <label><input type="checkbox" data-c="diario"> Resgatar o presente diário</label>
      <label><input type="checkbox" data-c="chefe"> Entrar na raid do World Boss quando abrir</label>
      <div class="nota" style="margin-top:6px"><b>Resgates com horário</b>: uma vez dentro de cada janela,
        nos dias escolhidos. Várias janelas separadas por vírgula.</div>
      ${LINHAS.map(
        (l) => `
      <div data-linha="${l.id}" style="border-top:1px solid var(--ppx-borda);padding-top:4px;margin-top:4px">
        <label><input type="checkbox" data-ligado> ${escapar(l.nome)}</label>
        <label>Horários <input data-horarios placeholder="${escapar(l.horarios)}" style="width:190px"></label>
        <div class="nota" data-proxima></div>
      </div>`,
      ).join('')}
      <div class="nota" data-resumo>…</div>
      <div class="botoes"><button class="b" data-agora>Resgatar tudo agora</button></div>`;
    const $ = (s) => corpo.querySelector(s);
    const linhaEl = (id) => corpo.querySelector(`[data-linha="${id}"]`);

    // ------------------------------------------------------------- leitura

    const resumoDosPontos = (l) =>
      l
        ? `Tarefas: hoje ${l.earned_today ?? 0}/${l.daily_cap ?? 100} · semana ${l.weekly?.earned_week ?? 0}/${l.weekly?.weekly_cap ?? 500} · mês ${l.monthly?.earned_month ?? 0}/${l.monthly?.monthly_cap ?? 600} pts`
        : '';

    const ler = async () => {
      const [diario, chefe] = [await jogo.chamar('daily.status'), await jogo.chamar('worldboss.state')];
      const proxChefe = (chefe?.agenda || [])[0];
      $('[data-resumo]').innerHTML =
        `Presente: dia ${diario?.current_day ?? '?'}/${diario?.cycle_days ?? 28} · ${diario?.can_claim ? '<b>pronto</b>' : 'já resgatado'}<br>` +
        (pontos ? `${pontos}<br>` : '') +
        `World Boss: ${
          chefe?.raid?.available
            ? `<b>${escapar(chefe.raid.bossName || 'aberto')}</b>${chefe.raid.participating ? ' · você está nele' : ''}`
            : proxChefe
              ? `próximo ${escapar(JSON.stringify(proxChefe).slice(0, 60))}`
              : 'nenhum marcado'
        }`;
      return { diario, chefe };
    };

    // ------------------------------------------------------------- resgates (já com a vez)

    const resgatarTarefas = async (period, feito) => {
      const lista = await jogo.chamar('dailyTasks.list');
      if (periodosProntos(lista).includes(period)) {
        const r = await jogo.chamar('dailyTasks.claimAll', { period, weekly: period === 'weekly' });
        if (Number(r?.claimed) > 0) feito.push(`${r.claimed} tarefa(s) ${NOMES[period]} (+${Number(r.points) || 0} pts)`);
        pontos = resumoDosPontos(await jogo.chamar('dailyTasks.list'));
      } else pontos = resumoDosPontos(lista);
    };

    const resgatarExtras = async (feito) => {
      if (questsProntas(await jogo.chamar('quests.list'))) {
        const r = await jogo.chamar('quests.claimAll');
        if (Number(r?.claimed) > 0) feito.push(`${r.claimed} quest(s) da Jornada`);
      }
      const prontas = metasProntas(await jogo.chamar('goals.list'));
      if (prontas) {
        await jogo.chamar('goals.claimAll');
        // A resposta do jogo não foi medida: quem diz o que saiu é a lista lida de novo.
        const sobrou = metasProntas(await jogo.chamar('goals.list'));
        if (sobrou < prontas) feito.push(`${prontas - sobrou} meta(s) de espécie`);
      }
    };

    const pedido = () => ({ request_id: globalThis.crypto.randomUUID() });
    const recebido = (r) =>
      (r?.data?.received || r?.received || []).map((x) => `${Number(x.qty) || 0}× ${x.name || x.item_id}`).join(', ');

    /** O "pegar tudo" da Fazenda e da Mina: o comum (qty 0 é tudo) e, se houver, os achados raros. */
    const coletar = async (feito) => {
      for (const [facility, nome] of INSTALACOES) {
        const pronta = coletaPronta(await jogo.chamar('profession.facility.view', { facility }));
        const veio = [];
        if (pronta.comum) veio.push(recebido(await jogo.chamar('profession.facility.collect', { qty: 0, facility, ...pedido() })));
        if (pronta.especial) veio.push(recebido(await jogo.chamar('profession.facility.collect_special', { facility, ...pedido() })));
        const texto = veio.filter(Boolean).join(', ');
        if (texto) feito.push(`${nome}: ${texto}`);
      }
    };

    /** As missões da guilda prontas, pelo "Resgatar todas" do jogo. Sem guilda, não faz nada. */
    const resgatarGuilda = async (feito) => {
      const antes = await jogo.chamar('guild.get');
      const prontas = guildaPronta(antes);
      if (!prontas) return;
      await jogo.chamar('guild.claimAll');
      // Quem diz o que saiu é a guilda lida de novo: as missões que deixaram de estar prontas.
      const depois = await jogo.chamar('guild.get');
      const ficou = new Set(((depois?.data || depois)?.missions || []).filter((m) => m.claimed === true).map((m) => m.id));
      const saiu = ((antes?.data || antes)?.missions || []).filter((m) => m.canClaim === true && m.claimed !== true && ficou.has(m.id));
      if (saiu.length) feito.push(`${saiu.length} missão(ões) da guilda (+${saiu.reduce((n, m) => n + (Number(m.points) || 0), 0)} pts)`);
    };

    const resgatar = (id, feito) =>
      id === 'coleta'
        ? coletar(feito)
        : id === 'guilda'
          ? resgatarGuilda(feito)
          : id === 'extras'
            ? resgatarExtras(feito)
            : resgatarTarefas(id, feito);

    /** Faz as `ids` pedidas, uma vez, com a vez. `minuto` são o presente e a raid, de minuto em minuto. */
    const rodar = async ({ ids = [], minuto = false, avisarVazio = false } = {}) => {
      if (ocupado) return false;
      ocupado = true;
      let soltar = null;
      try {
        const lidos = minuto ? await ler() : null;
        const fazer = minuto ? tarefas({ cfg, ...lidos }) : [];
        if (!fazer.length && !ids.length) return true;
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return false;
        const feito = [];
        if (fazer.includes('diario')) {
          const r = await jogo.chamar('daily.claim');
          feito.push(`presente do dia${r?.reward?.display_name ? ` (${r.reward.display_name})` : ''}`);
        }
        for (const id of ids) await resgatar(id, feito);
        if (fazer.includes('chefe')) {
          const r = await jogo.chamar('worldboss.entrar');
          feito.push(`raid do World Boss${r?.avisos?.length ? ` (${r.avisos.at(-1)})` : ''}`);
        }
        if (feito.length) dizer(`Feito: ${feito.join(', ')}.`);
        else if (avisarVazio) dizer('Nada novo para resgatar.');
        await ler();
        return true;
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
        return true;
      } finally {
        if (soltar) soltar();
        ocupado = false;
      }
    };

    // ------------------------------------------------------------- agendas

    const relogios = {};
    const editores = {};
    const quando = (t) => {
      const d = new Date(t);
      const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      return d.toDateString() === new Date().toDateString()
        ? `hoje às ${hora}`
        : `${d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })} às ${hora}`;
    };

    const agendar = (id) => {
      clearTimeout(relogios[id]);
      const g = cfg.agendas[id];
      const nota = linhaEl(id).querySelector('[data-proxima]');
      if (!g.ligado) return (nota.textContent = 'Desligado.');
      const ms = agenda?.esperaDaAgenda({ horarios: g.horarios, dias: g.dias }, g.ultima);
      if (ms == null) return (nota.textContent = 'Ligado, mas sem horário válido.');
      nota.textContent = `Próximo resgate ${quando(Date.now() + ms)}.`;
      // Acima do limite do relógio, dorme um pedaço e refaz a conta; senão dispararia já.
      relogios[id] = setTimeout(() => (ms > LIMITE_DO_RELOGIO ? agendar(id) : void disparar(id)), Math.min(ms, LIMITE_DO_RELOGIO));
    };

    const disparar = async (id) => {
      // Ocupado com outra rodada: tenta daqui a meio minuto, ainda dentro da janela de 10 minutos.
      const g = cfg.agendas[id];
      if (ocupado) {
        relogios[id] = setTimeout(() => void disparar(id), 30000);
        return;
      }
      g.ultima = Date.now();
      gravar();
      await rodar({ ids: [id] });
      agendar(id);
    };

    for (const l of LINHAS) {
      const el = linhaEl(l.id);
      const g = cfg.agendas[l.id];
      const editor = agenda?.montarControles({ resumoDe: (dias) => agenda.resumo({ dias, horarios: cfg.agendas[l.id].horarios }) });
      editores[l.id] = editor;
      if (editor) {
        el.querySelector('[data-horarios]').closest('label').after(editor.el);
        editor.escrever(g.dias);
        editor.usarDias(true);
        editor.campo.addEventListener('change', () => {
          g.dias = editor.campo.value;
          gravar();
          agendar(l.id);
        });
      }
      const ligado = el.querySelector('[data-ligado]');
      const horarios = el.querySelector('[data-horarios]');
      ligado.checked = g.ligado;
      horarios.value = g.horarios;
      ligado.addEventListener('change', () => {
        if (ligado.checked && !agenda?.valida({ modo: 'horarios', horarios: g.horarios, dias: g.dias })) {
          ligado.checked = false;
          return dizer(`${l.nome}: os horários ou os dias não foram entendidos.`, true);
        }
        g.ligado = ligado.checked;
        gravar();
        agendar(l.id);
      });
      horarios.addEventListener('change', () => {
        g.horarios = horarios.value.trim().slice(0, 200);
        gravar();
        editor?.resumir();
        agendar(l.id);
      });
      agendar(l.id);
    }

    for (const el of corpo.querySelectorAll('[data-c]')) {
      el.checked = cfg[el.dataset.c] === true;
      el.addEventListener('change', () => {
        cfg[el.dataset.c] = el.checked;
        gravar();
        if (el.checked) void rodar({ minuto: true });
      });
    }
    // O botão resgata na hora o que estiver ligado, sem gastar a janela de hoje das agendas.
    $('[data-agora]').addEventListener('click', () =>
      void rodar({ ids: LINHAS.map((l) => l.id).filter((id) => cfg.agendas[id].ligado), minuto: true, avisarVazio: true }),
    );

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'eventos',
      nome: 'Eventos',
      // A última rodada de cada agenda é desta máquina; o resto é escolha da pessoa.
      coletar: () => ({
        diario: cfg.diario,
        chefe: cfg.chefe,
        agendas: Object.fromEntries(Object.entries(cfg.agendas).map(([id, { ligado, horarios, dias }]) => [id, { ligado, horarios, dias }])),
      }),
      aplicar: (d) => {
        const novo = migrar(d);
        for (const id of Object.keys(novo.agendas)) novo.agendas[id].ultima = cfg.agendas[id].ultima;
        Object.assign(cfg, novo);
        gravar();
        for (const el of corpo.querySelectorAll('[data-c]')) el.checked = cfg[el.dataset.c];
        for (const l of LINHAS) {
          const el = linhaEl(l.id);
          el.querySelector('[data-ligado]').checked = cfg.agendas[l.id].ligado;
          el.querySelector('[data-horarios]').value = cfg.agendas[l.id].horarios;
          editores[l.id]?.escrever(cfg.agendas[l.id].dias);
          agendar(l.id);
        }
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    // O presente e a raid: um minuto basta — a raid abre com uma preparação, e o presente vale o
    // dia todo. Os resgates com horário têm os seus próprios relógios, acima.
    setInterval(() => {
      if (cfg.diario || cfg.chefe) void rodar({ minuto: true });
    }, 60000);
    void ler().catch(() => {});
  });
})();
