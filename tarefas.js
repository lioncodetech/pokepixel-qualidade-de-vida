// Tarefas: FAZ as tarefas diárias, semanais e mensais e as missões da guilda que dá para fazer sem
// equipe — pedido do dono em 17/12/2026. Resgatar continua com os Eventos; aqui só se faz.
//
// O QUE O JOGO NOVO DIZ, medido na conta do dono em 17/12/2026:
//
//   Forja (craft_item: "Crie 5 itens na Profissão", 30 na semana)
//     profession.craft.list { profession_id: 'blacksmith' } → { data: { recipes[], gold, … } }
//     profession.craft.make { recipe_id, times, request_id } → { data: { consumed[], outputs[],
//       successes, failures, … } }
//     A receita `forjar_stone_elemental` gasta 10 Fragmentos de Pedra (os da Mina) e NENHUM
//     dólar, e sai uma Stone elemental sorteada. Medido: 1 forja → a diária foi a 1/5 e a semanal
//     a 1/30. MAS a forja falha (30% de acerto no nível 1, 40% no 2…), a falha gasta os 10
//     Fragmentos e NÃO conta: na primeira rodada sem teto foram ~63 tentativas, 633 Fragmentos,
//     para 17 acertos. Por isso há um teto de tentativas por rodada.
//
//   Shards (shard_sacrifice: "Transforme 5 Pokémon em Shards")
//     awakening.sacrifice { creature_ids, idempotency_key } → { shards: { "120": 5 }, removed[],
//       gold } — NÃO SE DESFAZ. Medido: 5 Pidgeys comuns → 5 Shards de 120 e +$450; a diária foi
//     a 5/5. O dono autorizou só comuns repetidos, e o melhor de cada espécie sempre fica.
//
//   Giros (awakening_spin: "Faça 3 giros de Despertar")
//     awakening.shardSpin { target_cents, food_cents, count, idempotency_key, async: true }
//       → { status: 'queued' }, e awakening.refineStatus { mode: 'continuous', idempotency_key }
//       → { status: 'done', result: { gains[], from_cents, to_cents, food_used, gold_spent } }.
//     É o "refinar Shard" do jogo: um Shard come outro e sobe. Não mexe em Pokémon e não gasta
//     dólar (gold_spent 0). Medido: 1 giro 120+120 → 123, e a diária foi a 1/3. A tarefa conta
//     PEDIDOS, não giros: um pedido de `count: 2` levou a 2/3, não a 3/3. Por isso um giro por pedido.
//     O inventário de Shards vem em awakening.preview { creature_id } → { shards: [{ cents, qty }] }.
//
//   Doação à guilda (missões de contribuição) — só em dólar, pela ação `guild.doarDolares` da
//     ponte, que confere a opção na lista do jogo e recusa diamante. Só acima da reserva do dono.
//
//   Safari (safari_run: "3 corridas no Safari" na semana) — safari.overview → { data: { tickets,
//     regions[{ id, open }] } }; safari.solo { region } abre uma corrida de 30 min. A confirmar no
//     jogo: em 17/12/2026 a conta não tinha ticket (vem aos 100 pontos do dia).
//
// O QUE FICA DE FORA, e por quê: Ginásio, Elite Four e PvP pedem equipe (o Ginásio do dia já faz
// quando houver); PokéBomber e Tactics são partidas ao vivo contra outras pessoas; a Creche pede
// Ditto e 48 h por ovo; EV Workout pede 10 Stones do mesmo tipo; o Mercado não entra na extensão.
(() => {
  'use strict';

  const RECEITA = 'forjar_stone_elemental';
  const FRAGMENTO = 'prof_stone_fragment';
  /** Nunca mais que isto de Pokémon numa rodada, aconteça o que acontecer com a conta. */
  const TETO_SACRIFICIO = 10;

  /** Quanto falta da tarefa `kind` mais atrasada entre diária, semanal e mensal. Pura. */
  const faltando = (lista, kind) => {
    if (!lista || lista.enabled === false) return 0;
    const abas = [lista, lista.weekly, lista.monthly].filter((a) => a && a.enabled !== false);
    let falta = 0;
    for (const aba of abas)
      for (const t of aba.tasks || [])
        if (t && t.kind === kind && t.claimed !== true && t.completed !== true)
          falta = Math.max(falta, Math.max(0, (Number(t.target) || 0) - (Number(t.progress) || 0)));
    return falta;
  };

  /** Quantas forjas cabem: o que falta, o que a receita deixa e os Fragmentos acima do guardado. Pura. */
  const forjasPossiveis = ({ falta, receita, guardar = 0, teto = 100 }) => {
    if (!receita || receita.unlocked === false || receita.craftable === false) return 0;
    const gasto = (receita.inputs || []).find((i) => i.item_id === FRAGMENTO);
    if (!gasto || (receita.inputs || []).length !== 1 || Number(receita.gold_cost) > 0) return 0;
    const porFragmento = Math.floor((Number(gasto.owned) - Math.max(0, Number(guardar) || 0)) / Number(gasto.qty));
    return Math.max(0, Math.min(Number(falta) || 0, porFragmento, Number(receita.max_times) || 0, Math.max(0, Number(teto) || 0), 100));
  };

  /**
   * Por que este Pokémon NÃO pode virar Shard — ou `''` se pode. Pura: é a conta que apaga Pokémon.
   * As travas da Venda rápida, e só comum.
   */
  const motivoParaFicar = (c, protegidos = new Set(), agora = Date.now()) => {
    if (!c || !c.id) return 'sem id';
    if (protegidos.has(c.id)) return 'equipe ou time guardado';
    if (c.locked) return 'travado';
    if (c.shiny) return 'shiny';
    if (c.starter || c.origin === 'starter_gift') return 'inicial';
    if (c.speciesId === 'ditto') return 'Ditto';
    if (Number(c.migrationLockUntil) > agora) return 'trazido da conta antiga';
    if (c.quality !== 'comum') return 'não é comum';
    return '';
  };

  /**
   * Os `n` que viram Shard: comuns repetidos, os piores primeiro. O melhor de cada espécie (maior
   * qualidade, depois maior nota) nunca entra, mesmo que pudesse. Pura.
   */
  const escolherSacrificio = (todos, protegidos = new Set(), n = 0, agora = Date.now()) => {
    const quantos = Math.max(0, Math.min(Number(n) || 0, TETO_SACRIFICIO));
    if (!quantos) return [];
    const melhor = (a, b) => (Number(b.qualityMult) || 0) - (Number(a.qualityMult) || 0) || (Number(b.grade?.score) || 0) - (Number(a.grade?.score) || 0);
    const porEspecie = new Map();
    const vistos = new Set();
    for (const c of todos || []) {
      if (!c?.id || vistos.has(c.id)) continue;
      vistos.add(c.id);
      if (!porEspecie.has(c.speciesId)) porEspecie.set(c.speciesId, []);
      porEspecie.get(c.speciesId).push(c);
    }
    const podem = [];
    for (const lista of porEspecie.values()) {
      const [fica, ...resto] = [...lista].sort(melhor);
      void fica;
      for (const c of resto) if (!motivoParaFicar(c, protegidos, agora)) podem.push(c);
    }
    return podem.sort((a, b) => (Number(a.qualityMult) || 0) - (Number(b.qualityMult) || 0)).slice(0, quantos);
  };

  /**
   * O giro: gira-se o Shard MAIS BAIXO, comendo outro igual a ele (ou, sem par, o segundo mais
   * baixo come o primeiro). Medido em 18/12/2026: 120+120 → 123 e 123+120 → 127 passam, mas 127+120
   * volta "essa Shard não é compatível com a qualidade do Pokémon" — um Shard perto do teto da
   * raridade (comum vai até 130) não gira mais. `null` se não há dois Shards para isso. Pura.
   * `shards` = [{ cents, qty }] como o jogo devolve.
   */
  const planoDeGiro = (shards, n) => {
    const lista = (shards || []).filter((s) => Number(s?.cents) > 0 && Number(s?.qty) > 0).sort((a, b) => a.cents - b.cents);
    const quer = Math.max(0, Number(n) || 0);
    if (!lista.length || !quer) return null;
    const comida = lista[0];
    const alvo = comida.qty >= 2 || lista.length < 2 ? comida : lista[1];
    const sobra = alvo === comida ? comida.qty - 1 : comida.qty;
    const count = Math.min(quer, sobra);
    return count > 0 ? { target_cents: alvo.cents, food_cents: comida.cents, count } : null;
  };

  /** Quanto falta das missões de contribuição da guilda; zero sem guilda. Pura. */
  const contribuicaoFaltando = (resposta) => {
    const d = resposta?.data || resposta || {};
    if (!d.guild) return 0;
    let falta = 0;
    for (const m of d.missions || [])
      if (m && m.kind === 'contribution' && m.claimed !== true && m.canClaim !== true)
        falta = Math.max(falta, Math.max(0, (Number(m.target) || 0) - (Number(m.progress) || 0)));
    return falta;
  };

  /** A doação que pode sair agora: em dólar, com uso hoje, e sem descer da reserva. Pura. */
  const doacaoPossivel = ({ guilda, ouro, reserva, opcaoId }) => {
    const d = guilda?.data || guilda || {};
    const o = (d.donations || []).find((x) => x && x.id === opcaoId);
    if (!o || o.currency !== 'gold' || o.available === false) return null;
    if (Number(o.usesToday) >= Number(o.dailyLimit)) return null;
    const r = Number(reserva);
    if (!(r > 0) || !(Number(ouro) - Number(o.amount) >= r)) return null;
    return o;
  };

  /** A região do Safari para uma corrida solo, se houver ticket e corrida a fazer. Pura. */
  const regiaoDoSafari = (overview, falta) => {
    const d = overview?.data || overview || {};
    if (!(Number(falta) > 0) || !(Number(d.tickets) > 0)) return '';
    return (d.regions || []).find((r) => r && r.open === true)?.id || '';
  };

  const PARTES = [
    { id: 'forja', nome: 'Forja: Stone elemental com Fragmentos de Pedra', kind: 'craft_item' },
    { id: 'shards', nome: 'Shards: comuns repetidos (o melhor de cada espécie fica)', kind: 'shard_sacrifice' },
    { id: 'giros', nome: 'Giros de Despertar nos Shards', kind: 'awakening_spin' },
    { id: 'safari', nome: 'Safari: corrida solo com ticket', kind: 'safari_run' },
    { id: 'doar', nome: 'Doar dólar à guilda (missões de contribuição)', kind: '' },
  ];
  const PADRAO = {
    partes: { forja: true, shards: true, giros: true, safari: true, doar: false },
    guardarFragmentos: 0,
    forjasPorRodada: 10,
    doacao: 'gold-small',
    reserva: 100000,
    agenda: { ligado: false, horarios: '14:00-14:10, 22:00-22:10', dias: '', ultima: 0 },
  };
  const LIMITE_DO_RELOGIO = 2 ** 31 - 1;

  /** A configuração guardada, completa e sem lixo. Pura. */
  const migrar = (lido = {}) => {
    const l = lido && typeof lido === 'object' ? lido : {};
    const partes = {};
    for (const p of PARTES) partes[p.id] = typeof l.partes?.[p.id] === 'boolean' ? l.partes[p.id] : PADRAO.partes[p.id];
    const g = l.agenda || {};
    return {
      partes,
      guardarFragmentos: Math.max(0, Math.floor(Number(l.guardarFragmentos) || 0)),
      forjasPorRodada: Number(l.forjasPorRodada) >= 0 && l.forjasPorRodada !== null && l.forjasPorRodada !== '' ? Math.min(100, Math.floor(Number(l.forjasPorRodada))) : PADRAO.forjasPorRodada,
      doacao: ['gold-small', 'gold-large'].includes(l.doacao) ? l.doacao : PADRAO.doacao,
      reserva: Number(l.reserva) > 0 ? Math.floor(Number(l.reserva)) : PADRAO.reserva,
      agenda: {
        ligado: g.ligado === true,
        horarios: typeof g.horarios === 'string' ? g.horarios.slice(0, 200) : PADRAO.agenda.horarios,
        dias: typeof g.dias === 'string' ? g.dias.slice(0, 200) : PADRAO.agenda.dias,
        ultima: Number(g.ultima) || 0,
      },
    };
  };

  if (typeof module === 'object' && module)
    module.exports = {
      faltando,
      forjasPossiveis,
      motivoParaFicar,
      escolherSacrificio,
      planoDeGiro,
      contribuicaoFaltando,
      doacaoPossivel,
      regiaoDoSafari,
      migrar,
      PARTES,
      PADRAO,
      RECEITA,
      TETO_SACRIFICIO,
      LIMITE_DO_RELOGIO,
    };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'tarefas', nome: 'Tarefas', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const CHAVE = 'lioncode:tarefas:v1';
    const MINHA_VEZ = 'tarefas';
    const { jogo, escapar } = globalThis.PPX;
    const agenda = globalThis.PPX.agenda;
    const cfg = migrar(globalThis.PPX.lerChave(CHAVE, null));
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    const moeda = (n) => Number(n || 0).toLocaleString('pt-BR');
    const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
    let ocupado = false;

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'tarefas', titulo: 'Tarefas', largura: 330, canto: { right: '340px', bottom: '16px' } });
    corpo.innerHTML = `
      <div class="nota">Faz as tarefas que não pedem equipe. Resgatar fica com os Eventos.</div>
      ${PARTES.map((p) => `<label><input type="checkbox" data-parte="${p.id}"> ${escapar(p.nome)}</label>`).join('')}
      <label>Forjas por rodada, no máximo <input type="number" min="0" max="100" data-forjas style="width:60px"></label>
      <label>Guardar Fragmentos <input type="number" min="0" step="10" data-guardar style="width:80px"></label>
      <label>Doação <select data-doacao><option value="gold-small">$25.000 (caixa pequena)</option><option value="gold-large">$250.000 (caixa grande)</option></select></label>
      <label>Só doar se sobrar $ <input type="number" min="1" step="1000" data-reserva style="width:100px"></label>
      <div style="border-top:1px solid var(--ppx-borda);padding-top:4px;margin-top:4px">
        <label><input type="checkbox" data-ligado> Fazer sozinho nos horários</label>
        <label>Horários <input data-horarios placeholder="${escapar(PADRAO.agenda.horarios)}" style="width:190px"></label>
        <div class="nota" data-proxima></div>
      </div>
      <div class="nota" data-resumo>…</div>
      <div class="botoes"><button class="b" data-agora>Fazer agora</button></div>`;
    const $ = (s) => corpo.querySelector(s);

    // ------------------------------------------------------------- leitura

    const ler = async () => {
      const lista = await jogo.chamar('dailyTasks.list');
      const pedaco = PARTES.filter((p) => p.kind)
        .map((p) => `${p.id === 'forja' ? 'Forja' : p.id === 'shards' ? 'Shards' : p.id === 'giros' ? 'Giros' : 'Safari'} faltam ${faltando(lista, p.kind)}`)
        .join(' · ');
      $('[data-resumo]').textContent = pedaco;
      return lista;
    };

    // ------------------------------------------------------------- as partes (já com a vez)

    const forjar = async (feito) => {
      let tentativas = 0;
      let acertos = 0;
      // Falha não conta para a tarefa: volta a ler e tenta de novo, sem passar do teto da rodada.
      for (let volta = 0; volta < 5 && tentativas < cfg.forjasPorRodada; volta++) {
        const falta = faltando(await jogo.chamar('dailyTasks.list'), 'craft_item');
        const lista = await jogo.chamar('profession.craft.list', { profession_id: 'blacksmith' });
        const receita = (lista?.data?.recipes || []).find((r) => r.id === RECEITA);
        const vezes = forjasPossiveis({ falta, receita, guardar: cfg.guardarFragmentos, teto: cfg.forjasPorRodada - tentativas });
        if (!vezes) break;
        const r = await jogo.chamar('profession.craft.make', { recipe_id: RECEITA, times: vezes, request_id: globalThis.crypto.randomUUID() });
        tentativas += vezes;
        acertos += Number(r?.data?.successes) || 0;
      }
      if (tentativas) feito.push(`${tentativas} forja(s), ${acertos} deram Stone`);
    };

    const protegidos = async () => {
      const ids = new Set();
      const slots = await jogo.chamar('team.slots');
      for (const t of slots?.team || []) ids.add(t.id);
      // Sem `?.` de propósito: sem saber os times guardados, melhor falhar do que apagar.
      for (const t of globalThis.PPX.timesGuardados()) for (const id of t.ids) ids.add(id);
      return ids;
    };

    const sacrificar = async (feito) => {
      const falta = Math.min(faltando(await jogo.chamar('dailyTasks.list'), 'shard_sacrifice'), TETO_SACRIFICIO);
      if (!falta) return;
      const [st, pc, guardar] = [await jogo.chamar('state.sync'), await jogo.chamar('pc.box'), await protegidos()];
      const vao = escolherSacrificio([...(st?.bag || []), ...(pc?.box || [])], guardar, falta);
      if (!vao.length) return feito.push('Shards: nenhum comum repetido para transformar');
      const r = await jogo.chamar('awakening.sacrifice', {
        creature_ids: vao.map((c) => c.id),
        idempotency_key: `sacrifice-${globalThis.crypto.randomUUID()}`,
      });
      const saiu = Array.isArray(r?.removed) ? r.removed.length : 0;
      feito.push(`${saiu} Pokémon em Shard (${[...new Set(vao.map((c) => c.nickname || c.speciesId))].join(', ')})`);
    };

    const girar = async (feito) => {
      const falta = faltando(await jogo.chamar('dailyTasks.list'), 'awakening_spin');
      if (!falta) return;
      const slots = await jogo.chamar('team.slots');
      const alguem = (slots?.team || [])[0]?.id;
      if (!alguem) return feito.push('Giros: sem Pokémon na equipe para ler os Shards');
      // A tarefa conta pedidos: um giro por pedido, relendo os Shards a cada um.
      let feitos = 0;
      for (let i = 0; i < Math.min(falta, 10); i++) {
        const plano = planoDeGiro((await jogo.chamar('awakening.preview', { creature_id: alguem }))?.shards, 1);
        if (!plano) break;
        const chave = `shardSpin-${globalThis.crypto.randomUUID()}`;
        await jogo.chamar('awakening.shardSpin', { ...plano, idempotency_key: chave, async: true });
        // O giro corre numa fila do servidor: espera o "done", até um minuto.
        let pronto = false;
        for (let k = 0; k < 20 && !pronto; k++) {
          await dormir(3000);
          const s = await jogo.chamar('awakening.refineStatus', { mode: 'continuous', idempotency_key: chave });
          if (s?.status && !['queued', 'running', 'done'].includes(s.status)) throw new Error(`o giro voltou "${s.status}"`);
          pronto = s?.status === 'done';
        }
        if (!pronto) break;
        feitos++;
      }
      if (feitos) feito.push(`${feitos} giro(s) de Shard`);
      if (feitos < falta) feito.push(`Giros: faltam ${falta - feitos} (faltam Shards; ligue os Shards)`);
    };

    const safari = async (feito) => {
      const falta = faltando(await jogo.chamar('dailyTasks.list'), 'safari_run');
      const regiao = regiaoDoSafari(await jogo.chamar('safari.overview'), falta);
      if (!regiao) return;
      await jogo.chamar('safari.solo', { region: regiao });
      feito.push(`corrida no Safari (${regiao})`);
    };

    const doar = async (feito) => {
      let feitas = 0;
      for (let i = 0; i < 5; i++) {
        const guilda = await jogo.chamar('guild.get');
        const falta = contribuicaoFaltando(guilda);
        if (!falta) break;
        const ouro = Number((await jogo.chamar('state.sync'))?.trainer?.gold);
        const opcao = doacaoPossivel({ guilda, ouro, reserva: cfg.reserva, opcaoId: cfg.doacao });
        if (!opcao) break;
        await jogo.chamar('guild.doarDolares', { optionId: opcao.id });
        feitas++;
        // Se a doação não fez a missão andar, não se doa de novo: desliga e avisa.
        if (contribuicaoFaltando(await jogo.chamar('guild.get')) >= falta) {
          cfg.partes.doar = false;
          gravar();
          corpo.querySelector('[data-parte="doar"]').checked = false;
          feito.push(`doei $${moeda(opcao.amount)}, mas a missão de contribuição não andou: doação desligada`);
          return;
        }
      }
      if (feitas) feito.push(`${feitas} doação(ões) à guilda`);
    };

    const FAZER = { forja: forjar, shards: sacrificar, giros: girar, safari, doar };

    const rodar = async () => {
      if (ocupado) return false;
      ocupado = true;
      let soltar = null;
      try {
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return false;
        const feito = [];
        for (const p of PARTES) {
          if (!cfg.partes[p.id]) continue;
          try {
            await FAZER[p.id](feito);
          } catch (e) {
            feito.push(`${p.id}: não consegui (${e.message})`);
          }
        }
        dizer(feito.length ? `Feito: ${feito.join('; ')}.` : 'Nada a fazer agora.');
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

    // ------------------------------------------------------------- agenda

    let relogio = null;
    const quando = (t) => {
      const d = new Date(t);
      const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      return d.toDateString() === new Date().toDateString()
        ? `hoje às ${hora}`
        : `${d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })} às ${hora}`;
    };
    const agendar = () => {
      clearTimeout(relogio);
      const g = cfg.agenda;
      const nota = $('[data-proxima]');
      if (!g.ligado) return (nota.textContent = 'Desligado.');
      const ms = agenda?.esperaDaAgenda({ horarios: g.horarios, dias: g.dias }, g.ultima);
      if (ms == null) return (nota.textContent = 'Ligado, mas sem horário válido.');
      nota.textContent = `Próxima rodada ${quando(Date.now() + ms)}.`;
      relogio = setTimeout(() => (ms > LIMITE_DO_RELOGIO ? agendar() : void disparar()), Math.min(ms, LIMITE_DO_RELOGIO));
    };
    const disparar = async () => {
      if (ocupado) {
        relogio = setTimeout(() => void disparar(), 30000);
        return;
      }
      cfg.agenda.ultima = Date.now();
      gravar();
      await rodar();
      agendar();
    };

    // ------------------------------------------------------------- o painel

    for (const el of corpo.querySelectorAll('[data-parte]')) {
      el.checked = cfg.partes[el.dataset.parte] === true;
      el.addEventListener('change', () => {
        cfg.partes[el.dataset.parte] = el.checked;
        gravar();
      });
    }
    const guardarEl = $('[data-guardar]');
    guardarEl.value = cfg.guardarFragmentos;
    guardarEl.addEventListener('change', () => {
      cfg.guardarFragmentos = Math.max(0, Math.floor(Number(guardarEl.value) || 0));
      guardarEl.value = cfg.guardarFragmentos;
      gravar();
    });
    const forjasEl = $('[data-forjas]');
    forjasEl.value = cfg.forjasPorRodada;
    forjasEl.addEventListener('change', () => {
      cfg.forjasPorRodada = migrar({ forjasPorRodada: forjasEl.value }).forjasPorRodada;
      forjasEl.value = cfg.forjasPorRodada;
      gravar();
    });
    const doacaoEl = $('[data-doacao]');
    doacaoEl.value = cfg.doacao;
    doacaoEl.addEventListener('change', () => {
      cfg.doacao = migrar({ doacao: doacaoEl.value }).doacao;
      doacaoEl.value = cfg.doacao;
      gravar();
    });
    const reservaEl = $('[data-reserva]');
    reservaEl.value = cfg.reserva;
    reservaEl.addEventListener('change', () => {
      cfg.reserva = migrar({ reserva: reservaEl.value }).reserva;
      reservaEl.value = cfg.reserva;
      gravar();
    });

    const editor = agenda?.montarControles({ resumoDe: (dias) => agenda.resumo({ dias, horarios: cfg.agenda.horarios }) });
    const ligado = $('[data-ligado]');
    const horarios = $('[data-horarios]');
    if (editor) {
      horarios.closest('label').after(editor.el);
      editor.escrever(cfg.agenda.dias);
      editor.usarDias(true);
      editor.campo.addEventListener('change', () => {
        cfg.agenda.dias = editor.campo.value;
        gravar();
        agendar();
      });
    }
    ligado.checked = cfg.agenda.ligado;
    horarios.value = cfg.agenda.horarios;
    ligado.addEventListener('change', () => {
      if (ligado.checked && !agenda?.valida({ modo: 'horarios', horarios: cfg.agenda.horarios, dias: cfg.agenda.dias })) {
        ligado.checked = false;
        return dizer('Os horários ou os dias não foram entendidos.', true);
      }
      cfg.agenda.ligado = ligado.checked;
      gravar();
      agendar();
    });
    horarios.addEventListener('change', () => {
      cfg.agenda.horarios = horarios.value.trim().slice(0, 200);
      gravar();
      editor?.resumir();
      agendar();
    });
    $('[data-agora]').addEventListener('click', () => void rodar());

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'tarefas',
      nome: 'Tarefas',
      // A última rodada é desta máquina; ligar a agenda é decisão de quem está nesta conta.
      coletar: () => {
        const { agenda: g, ...resto } = cfg;
        return { ...resto, agenda: { horarios: g.horarios, dias: g.dias } };
      },
      aplicar: (d) => {
        const novo = migrar(d);
        novo.agenda.ligado = false;
        novo.agenda.ultima = cfg.agenda.ultima;
        Object.assign(cfg, novo);
        gravar();
        for (const el of corpo.querySelectorAll('[data-parte]')) el.checked = cfg.partes[el.dataset.parte];
        guardarEl.value = cfg.guardarFragmentos;
        forjasEl.value = cfg.forjasPorRodada;
        doacaoEl.value = cfg.doacao;
        reservaEl.value = cfg.reserva;
        ligado.checked = false;
        horarios.value = cfg.agenda.horarios;
        editor?.escrever(cfg.agenda.dias);
        agendar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    agendar();
    void ler().catch(() => {});
  });
})();
