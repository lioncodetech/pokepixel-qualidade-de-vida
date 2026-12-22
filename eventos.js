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
//   arq.get {} → { inGuild, state: { enabled, open, week, rules, weekly_locked, expedition?, … } }
//     o Arquipélago Laranja, medido em 18/12/2026 (sexta) na PokeCartel. `enabled: false` é o texto
//     do jogo "O Arquipélago Laranja ainda não está aberto" — vale para o servidor, não é a guilda.
//     `open` é a janela do evento (`rules.weekdays` [5,6,0], de `open_hour` a `close_hour`).
//     `expedition` só existe quando alguém da guilda abre a da semana: `status` ('lobby' é a sala
//     de espera), `joined`, `live`, `attempts_left` (de `rules.attempts`, 5). `weekly_locked`: já
//     foi com outra guilda nesta semana. O servidor empurra o mesmo formato em `arq.updated`.
//     Largar a expedição gasta 1 `arquipelago_ticket` de quem larga; a quantidade vem do
//     `inventory` do `state.sync`. Aqui só se LÊ e se avisa: entrar, largar e a loja ficam no jogo.
//
// LIDO NO CÓDIGO DO JOGO em 22/12/2026, ainda NÃO medido numa conta:
//
//   battlepass.passes {} → { passes: [{ season: { id, name }, tiers: [{ free_claimable,
//     premium_claimable }] }] } · battlepass.quests { pass_id } → { data: [{ completed, claimed }] }
//     battlepass.claimAll { pass_id } → { claimed, tier_rewards, season_quests }   ("Resgatar tudo")
//   pvp.missions {} → { missions: [{ id, completed, claimed }] } · pvp.missionClaimAll { key } → { claimed }
//   journey.status {} → { enrolled, completed, expired, can_claim, next_day } · journey.claim { day, key }
//     a Jornada de 7 dias, só de conta nova. A chave é a que o jogo usa: journey:<treinador>:<dia>.
//   breeding.state {} → { now, slots: [{ eggId, ready, readyAt }] } · breeding.collect { eggId } →
//     { creature, … }. O filhote é travado logo a seguir, para a venda automática não o levar.
//   votewheel.state {} → { wheels: [{ id, name, tickets }] } · votewheel.spin { wheel, count, idempotencyKey }
//   tcg.open { item_id, count, idempotency_key }   pacote 'tcg_pack_<coleção>[_loja]' da mochila
//
// Nada aqui destrói, e a raid não cobra entrada. Só duas linhas consomem alguma coisa, e o nome
// delas diz o quê: o ticket de voto (que só serve para a roleta) e o pacote de cartas PRESO à conta
// (o que se pode vender não é aberto).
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

  /** Há algo a resgatar neste passe? Níveis liberados (grátis ou premium) e missões. Pura. */
  const passePronto = (passe, quests) =>
    (passe?.tiers || []).filter((t) => t?.free_claimable === true || t?.premium_claimable === true).length +
    (quests?.data || []).filter(pronta).length;

  /** Os ovos prontos para recolher, pela hora do servidor. Pura. */
  const ovosProntos = (creche) => {
    const agora = Number(creche?.now) || 0;
    return (creche?.slots || [])
      .filter((s) => s?.eggId && (s.ready === true || (agora > 0 && Number(s.readyAt) > 0 && Number(s.readyAt) <= agora)))
      .map((s) => s.eggId);
  };

  /** O dia da Jornada de 7 dias a coletar agora, ou 0. Pura. */
  const diaDaJornada = (s) =>
    s?.enrolled === true && !s.completed && !s.expired && s.can_claim === true ? Number(s.next_day) || 0 : 0;

  /**
   * Os pacotes de cartas que se podem abrir: só pilhas INTEIRAS presas à conta. Numa pilha mista
   * não se sabe qual o jogo gastaria primeiro, e o que se vende é da pessoa decidir. Pura.
   */
  const pacotesPresos = (inventario) =>
    (inventario || [])
      .filter((x) => /^tcg_pack_[a-z0-9-]+(_loja)?$/i.test(String(x?.itemId)) && !x.locked && Number(x.qty) > 0 && Number(x.untradable) >= Number(x.qty))
      .map((x) => ({ itemId: x.itemId, qty: Number(x.qty) }));

  /** O máximo de giros ou de pacotes numa rodada: a vez não pode ficar presa numa pilha de 500. */
  const POR_RODADA = 20;

  const DIAS_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  /**
   * O Arquipélago Laranja numa frase, e se vale um aviso. Pura. `chave` muda quando a situação
   * muda e leva a semana: o aviso sai uma vez por situação nova, não a cada leitura.
   */
  const lerArquipelago = (resposta, tickets) => {
    const st = resposta?.state;
    if (!resposta || resposta.inGuild !== true) return { chave: 'sem-guilda', texto: 'sem guilda', avisar: false };
    if (!st || st.enabled !== true) return { chave: 'desligado', texto: 'o jogo ainda não abriu o evento', avisar: false };
    const regras = st.rules || {};
    const dias = (Array.isArray(regras.weekdays) ? regras.weekdays : []).map((d) => DIAS_CURTOS[d]).filter(Boolean).join(', ');
    const semana = String(st.week || '');
    if (st.open !== true) return { chave: `fechado:${semana}`, texto: `liberado; abre ${dias || 'nos dias do evento'}`, avisar: false };
    if (st.weekly_locked === true)
      return { chave: `travado:${semana}`, texto: 'aberto, mas você já foi com outra guilda nesta semana', avisar: false };
    const n = Number(tickets);
    const ticket = !Number.isFinite(n)
      ? ''
      : n > 0
        ? ` · ${n} ticket(s)`
        : ' · nenhum ticket (Vendedora ou Loja de Fragmentos)';
    const exp = st.expedition;
    if (!exp) return { chave: `aberto:${semana}`, texto: `aberto agora; a guilda ainda não abriu a expedição${ticket}`, avisar: true };
    const tentativas = Number.isFinite(Number(exp.attempts_left)) ? Number(exp.attempts_left) : Number(regras.attempts) || 0;
    if (exp.joined === true)
      return { chave: `dentro:${semana}`, texto: `você está na expedição · ${tentativas} tentativa(s)${ticket}`, avisar: false };
    if (exp.live === true)
      return { chave: `ilha:${semana}`, texto: `a guilda está numa ilha agora · ${tentativas} tentativa(s)${ticket}`, avisar: true };
    if (tentativas <= 0) return { chave: `acabou:${semana}`, texto: 'as tentativas da semana acabaram', avisar: false };
    const sala = exp.status === 'lobby' ? 'a guilda abriu a expedição: entre pela janela do Arquipélago' : `expedição: ${exp.status || 'aberta'}`;
    return { chave: `exp:${semana}:${exp.status || ''}`, texto: `${sala} · ${tentativas} tentativa(s)${ticket}`, avisar: true };
  };

  /** Quantos tickets do Arquipélago há na mochila, pelo `state.sync`. Pura. */
  const ticketsDoArquipelago = (st, id = 'arquipelago_ticket') =>
    (st?.inventory || []).filter((x) => x && x.itemId === id).reduce((n, x) => n + (Number(x.qty) || 0), 0);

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
    { id: 'passe', nome: 'Passe de Batalha e missões de PvP', horarios: '10:20-10:30, 23:20-23:30', dias: '' },
    { id: 'ovos', nome: 'Recolher ovos prontos da Creche', horarios: '09:20-09:30, 15:20-15:30, 21:20-21:30', dias: '' },
    { id: 'novatos', nome: 'Jornada de 7 dias (conta nova)', horarios: '11:00-11:10', dias: '' },
    { id: 'votos', nome: 'Gastar os tickets de voto na roleta', horarios: '22:20-22:30', dias: '' },
    { id: 'pacotes', nome: 'Abrir pacotes de cartas presos à conta', horarios: '22:35-22:45', dias: '' },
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
        linha.id === 'extras' ? l.missoes === true || l.metas === true : ['daily', 'weekly', 'monthly'].includes(linha.id) && l.tarefas === true;
      agendas[linha.id] = {
        ligado: g ? g.ligado === true : antes,
        horarios: typeof g?.horarios === 'string' ? g.horarios.slice(0, 200) : linha.horarios,
        dias: typeof g?.dias === 'string' ? g.dias.slice(0, 200) : linha.dias,
        ultima: Number(g?.ultima) || 0,
      };
    }
    return {
      diario: l.diario === true,
      chefe: l.chefe === true,
      arquipelago: l.arquipelago === true,
      // A última situação já avisada (carimbo desta máquina, como o `ultima`): não viaja.
      arqAvisado: typeof l.arqAvisado === 'string' ? l.arqAvisado.slice(0, 80) : '',
      agendas,
    };
  };

  /**
   * O maior atraso que o `setTimeout` aceita (~24,8 dias). Acima disto ele dispara NA HORA — e
   * "último dia do mês" pode estar a 30 dias. Esperas maiores dormem em pedaços.
   */
  const LIMITE_DO_RELOGIO = 2 ** 31 - 1;

  if (typeof module === 'object' && module)
    module.exports = {
      tarefas,
      periodosProntos,
      metasProntas,
      questsProntas,
      coletaPronta,
      guildaPronta,
      passePronto,
      ovosProntos,
      diaDaJornada,
      pacotesPresos,
      POR_RODADA,
      lerArquipelago,
      ticketsDoArquipelago,
      INSTALACOES,
      LINHAS,
      migrar,
      LIMITE_DO_RELOGIO,
    };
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

    /**
     * A caçada de onde se saiu para a raid. No fim dela o jogo deixa o treinador na arena; quem o
     * devolve é o relógio de minuto. Guardada, para atravessar um F5, e vale 3 horas.
     */
    const CHAVE_VOLTA = 'lioncode:eventos:volta';
    let volta = globalThis.PPX.lerChave(CHAVE_VOLTA, null);
    if (!volta?.lugar?.mapId || Date.now() - Number(volta.desde || 0) > 3 * 3600000) volta = null;
    const guardarVolta = (v) => {
      volta = v;
      globalThis.PPX.gravarChave(CHAVE_VOLTA, v);
    };
    const voltarDaRaid = async (feito) => {
      try {
        if (await globalThis.PPX.lugares.voltar(volta.lugar, dizer)) feito.push('voltei da raid para a caçada');
        guardarVolta(null);
      } catch (e) {
        // Três tentativas, uma por minuto: uma recusa que não passa não pode virar um laço.
        const tentativas = (Number(volta.tentativas) || 0) + 1;
        guardarVolta(tentativas >= 3 ? null : { ...volta, tentativas });
        throw new Error(`voltar para a caçada depois da raid: ${e.message}`);
      }
    };

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'eventos', titulo: 'Eventos', largura: 310, canto: { right: '16px', bottom: '16px' } });
    corpo.innerHTML = `
      <label><input type="checkbox" data-c="diario"> Resgatar o presente diário</label>
      <label><input type="checkbox" data-c="chefe"> Entrar na raid do World Boss quando abrir</label>
      <label><input type="checkbox" data-c="arquipelago"> Avisar quando o Arquipélago Laranja abrir</label>
      <div class="nota" data-arq></div>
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

    // ------------------------------------------------------------- Arquipélago Laranja (só lê)

    /** O cartão do aviso: fica na tela até a pessoa fechar, porque o painel pode estar minimizado. */
    const cartao = document.createElement('div');
    cartao.id = 'lioncode-aviso-arquipelago';
    cartao.style.cssText =
      'position:fixed;z-index:2147483001;top:12px;left:50%;transform:translateX(-50%);max-width:420px;display:none;' +
      'gap:8px;align-items:flex-start;background:#3a2410;color:#ffe2c2;border:1px solid #ff8a00;border-radius:8px;' +
      'padding:8px 10px;font:12px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4)';
    cartao.innerHTML = '<div style="flex:1"><b>Arquipélago Laranja</b><br><span data-t></span></div><button type="button" title="Fechar" style="border:0;background:none;color:inherit;font-size:16px;cursor:pointer">×</button>';
    cartao.querySelector('button').addEventListener('click', () => (cartao.style.display = 'none'));
    document.documentElement.append(cartao);

    let arqLendo = false;
    const verArquipelago = async (empurrado) => {
      if (!cfg.arquipelago) return ($('[data-arq]').textContent = '');
      if (arqLendo) return;
      arqLendo = true;
      try {
        const r = empurrado || (await jogo.chamar('arq.get'));
        const aberto = r?.inGuild === true && r?.state?.enabled === true && r.state.open === true;
        // A mochila só se lê com o evento aberto: antes disso o ticket não muda nada.
        const tickets = aberto ? ticketsDoArquipelago(await jogo.chamar('state.sync'), r.state.rules?.ticket_item_id) : NaN;
        const v = lerArquipelago(r, tickets);
        $('[data-arq]').textContent = `Arquipélago: ${v.texto}.`;
        if (v.avisar && v.chave !== cfg.arqAvisado) {
          cartao.querySelector('[data-t]').textContent = `${v.texto[0].toUpperCase()}${v.texto.slice(1)}.`;
          cartao.style.display = 'flex';
          dizer(`Arquipélago: ${v.texto}.`);
        }
        if (v.chave !== cfg.arqAvisado) {
          cfg.arqAvisado = v.chave;
          gravar();
        }
      } catch (e) {
        $('[data-arq]').textContent = `Arquipélago: não consegui ler (${e.message}).`;
      } finally {
        arqLendo = false;
      }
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

    const chave = () => globalThis.crypto.randomUUID();

    /** O "Resgatar tudo" de cada passe ativo e o das missões de PvP. */
    const resgatarPasse = async (feito) => {
      for (const passe of (await jogo.chamar('battlepass.passes'))?.passes || []) {
        const pass_id = passe?.season?.id;
        if (!pass_id || !passePronto(passe, await jogo.chamar('battlepass.quests', { pass_id }))) continue;
        const r = await jogo.chamar('battlepass.claimAll', { pass_id });
        if (Number(r?.claimed) > 0) feito.push(`${r.claimed} recompensa(s) do passe ${passe.season.name || ''}`.trim());
      }
      if (((await jogo.chamar('pvp.missions'))?.missions || []).some(pronta)) {
        const r = await jogo.chamar('pvp.missionClaimAll', { key: chave() });
        if (Number(r?.claimed) > 0) feito.push(`${r.claimed} missão(ões) de PvP`);
      }
    };

    /** Recolhe os ovos prontos e trava cada filhote, para a venda e os Shards não o levarem. */
    const recolherOvos = async (feito) => {
      for (const eggId of ovosProntos(await jogo.chamar('breeding.state'))) {
        const c = (await jogo.chamar('breeding.collect', { eggId }))?.creature;
        feito.push(`ovo recolhido${c?.speciesId ? ` (${c.speciesId})` : ''}`);
        if (!c?.id) throw new Error('recolhi um ovo, mas o jogo não disse qual Pokémon nasceu: trave-o na mochila');
        await jogo.chamar('pokemon.travar', { creatureId: c.id }).catch((e) => {
          throw new Error(`o filhote nasceu mas não ficou travado (${e.message}): trave-o na mochila`);
        });
      }
    };

    const coletarJornada = async (feito) => {
      const day = diaDaJornada(await jogo.chamar('journey.status'));
      if (!day) return;
      const treinador = (await jogo.chamar('state.sync'))?.trainer?.id;
      if (!treinador) throw new Error('o jogo não disse quem é o treinador');
      await jogo.chamar('journey.claim', { day, key: `journey:${treinador}:${day}` });
      feito.push(`dia ${day} da Jornada`);
    };

    const girarVotos = async (feito) => {
      let giros = 0;
      try {
        for (const roda of (await jogo.chamar('votewheel.state'))?.wheels || [])
          for (let n = Math.floor(Number(roda.tickets) || 0); n > 0 && giros < POR_RODADA; n -= 1) {
            await jogo.chamar('votewheel.spin', { wheel: roda.id, count: 1, idempotencyKey: chave() });
            giros += 1;
          }
      } finally {
        if (giros) feito.push(`${giros} giro(s) na roleta de votos`);
      }
    };

    const abrirPacotes = async (feito) => {
      let abertos = 0;
      try {
        for (const p of pacotesPresos((await jogo.chamar('state.sync'))?.inventory))
          for (let n = p.qty; n > 0 && abertos < POR_RODADA; n -= 1) {
            await jogo.chamar('tcg.open', { item_id: p.itemId, count: 1, idempotency_key: chave() });
            abertos += 1;
          }
      } finally {
        if (abertos) feito.push(`${abertos} pacote(s) de cartas`);
      }
    };

    const RESGATES = {
      coleta: coletar,
      guilda: resgatarGuilda,
      extras: resgatarExtras,
      passe: resgatarPasse,
      ovos: recolherOvos,
      novatos: coletarJornada,
      votos: girarVotos,
      pacotes: abrirPacotes,
    };
    const resgatar = (id, feito) => (RESGATES[id] ? RESGATES[id](feito) : resgatarTarefas(id, feito));

    /** Faz as `ids` pedidas, uma vez, com a vez. `minuto` são o presente e a raid, de minuto em minuto. */
    const rodar = async ({ ids = [], minuto = false, avisarVazio = false } = {}) => {
      if (ocupado) return false;
      ocupado = true;
      let soltar = null;
      try {
        const lidos = minuto ? await ler() : null;
        const fazer = minuto ? tarefas({ cfg, ...lidos }) : [];
        const raidAcabou = Boolean(volta && lidos && !globalThis.PPX.lugares.naRaid(lidos.chefe?.raid));
        if (!fazer.length && !ids.length && !raidAcabou) return true;
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return false;
        const feito = [];
        const falhas = [];
        if (fazer.includes('diario')) {
          const r = await jogo.chamar('daily.claim');
          feito.push(`presente do dia${r?.reward?.display_name ? ` (${r.reward.display_name})` : ''}`);
        }
        // Um resgate que falha não leva os outros com ele.
        for (const id of ids)
          await resgatar(id, feito).catch((e) => falhas.push(`${LINHAS.find((l) => l.id === id)?.nome || id}: ${e.message}`));
        if (raidAcabou && !fazer.includes('chefe')) await voltarDaRaid(feito);
        if (fazer.includes('chefe')) {
          const lugar = (await globalThis.PPX.lugares.atual().catch(() => null))?.lugar;
          if (lugar) guardarVolta({ lugar, desde: Date.now() });
          const r = await jogo.chamar('worldboss.entrar');
          feito.push(`raid do World Boss${r?.avisos?.length ? ` (${r.avisos.at(-1)})` : ''}`);
        }
        if (falhas.length) dizer(`${feito.length ? `Feito: ${feito.join(', ')}. ` : ''}Não consegui: ${falhas.join('; ')}.`, true);
        else if (feito.length) dizer(`Feito: ${feito.join(', ')}.`);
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
        if (el.dataset.c === 'arquipelago') return void verArquipelago();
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
        arquipelago: cfg.arquipelago,
        agendas: Object.fromEntries(Object.entries(cfg.agendas).map(([id, { ligado, horarios, dias }]) => [id, { ligado, horarios, dias }])),
      }),
      aplicar: (d) => {
        const novo = migrar(d);
        for (const id of Object.keys(novo.agendas)) novo.agendas[id].ultima = cfg.agendas[id].ultima;
        novo.arqAvisado = cfg.arqAvisado;
        Object.assign(cfg, novo);
        gravar();
        for (const el of corpo.querySelectorAll('[data-c]')) el.checked = cfg[el.dataset.c];
        void verArquipelago();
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
      if (cfg.diario || cfg.chefe || volta) void rodar({ minuto: true });
    }, 60000);
    void ler().catch(() => {});

    // O Arquipélago: o servidor empurra `arq.updated` quando algo muda; a leitura de 5 em 5
    // minutos cobre o que não vier empurrado (a abertura da sexta, por exemplo).
    jogo.ouvir?.('arq.updated', (dados) => {
      if (cfg.arquipelago && dados && typeof dados === 'object') void verArquipelago(dados);
    });
    setInterval(() => void verArquipelago(), 5 * 60000);
    setTimeout(() => void verArquipelago(), 5000);
  });
})();
