// Ginásio do dia: desafia os ginásios abertos hoje, com o time de ginásio, e volta para a caçada —
// refeito para o jogo novo (14/12/2026).
//
// O QUE O JOGO NOVO DIZ, medido na conta do dono:
//
//   gym.overview { region }  → { overview: { enabled, activeGymIds, gyms: [...] } }
//     cada ginásio: id ("kanto_brock"), active (aberto hoje), openDays, wonToday, attemptsUsed,
//     nextAttemptCost (0 = a tentativa é grátis), teamEligible, checks (o que falta: "equipped"
//     pede 3 Pokémon na equipe, "average" e "individual" pedem nível), info.leader
//   gym.challenge { gymId, difficulty, pay }  → { battle }   pay: "gold" ou "diamond"
//   a luta    status "preparing" → (gym.ready { battleId, ids }) → "fighting" → "completed" ou
//             "cancelled"; corre no servidor. gym.current devolve a luta em curso; gym.ack fecha.
//   regiões   `features.get` diz quais ginásios existem (gym.kanto…), e o overview diz quais a
//             conta já abriu (`regions`).
//
// O QUE ESTA FERRAMENTA NUNCA FAZ: pagar. Só desafia quando a tentativa é grátis
// (`nextAttemptCost === 0`), e o `pay` é sempre "gold" — com custo zero não sai nada. Diamante não
// é escrito em lado nenhum deste arquivo.
//
// O caminho da tela do jogo, que esta ferramenta repete: com caçada ativa, o jogo sai dela antes de
// desafiar. Aqui sai-se também, e no fim volta-se para o mesmo lugar e para o mesmo time.
(() => {
  'use strict';

  const DIFICULDADES = [
    ['casual', 'Casual'],
    ['hard', 'Difícil'],
    ['nightmare', 'Pesadelo'],
  ];
  const FIM = new Set(['completed', 'cancelled']);
  const CHECKS = {
    equipped: (c) => `equipe com ${c.required} Pokémon (tem ${c.actual})`,
    average: (c) => `nível médio ${c.required} (tem ${c.actual})`,
    individual: (c) => `cada um no nível ${c.required} (o menor tem ${c.actual})`,
  };

  /**
   * Os ginásios a desafiar hoje e, dos outros, por que não. Pura.
   * `gyms` vem de gym.overview; `escolhidos` é a lista de ids marcados (vazia = todos os de hoje).
   */
  const planoDoDia = (gyms, escolhidos = []) => {
    const vai = [];
    const nao = [];
    for (const g of gyms || []) {
      const nome = g?.info?.leader || g?.id;
      if (!g?.active) continue;
      if (escolhidos.length && !escolhidos.includes(g.id)) continue;
      if (g.wonToday) nao.push({ id: g.id, nome, motivo: 'já vencido hoje' });
      else if (Number(g.nextAttemptCost) !== 0) nao.push({ id: g.id, nome, motivo: 'a tentativa grátis acabou' });
      else if (g.teamEligible === false || (g.checks || []).some((c) => c.passed === false)) {
        const falta = (g.checks || []).filter((c) => c.passed === false).map((c) => (CHECKS[c.key] || ((x) => x.key))(c));
        nao.push({ id: g.id, nome, motivo: `falta ${falta.join(', ') || 'equipe válida'}` });
      } else vai.push({ id: g.id, nome });
    }
    return { vai, nao };
  };

  if (typeof module === 'object' && module) module.exports = { planoDoDia, DIFICULDADES, FIM };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'gym', nome: 'Ginásio do dia', atalhos: 'Alt+G esconde · Alt+H mostra' }, () => {
    'use strict';

    const CHAVE = 'lioncode:gym:v2';
    const MINHA_VEZ = 'gym';
    const { jogo, escapar } = globalThis.PPX;
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const PADRAO = {
      time: '',
      dificuldade: 'casual',
      escolhidos: [],
      auto: { ligado: false, horarios: '', dias: '', ultima: 0 },
    };
    const lido = globalThis.PPX.lerChave(CHAVE, null) || {};
    const cfg = { ...PADRAO, ...lido, auto: { ...PADRAO.auto, ...(lido.auto || {}) } };
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    let ocupado = false;
    let ultimos = [];

    const regioesAbertas = async () => {
      const f = (await jogo.chamar('features.get'))?.features || {};
      return Object.keys(f)
        .filter((k) => k.startsWith('gym.') && f[k] === true)
        .map((k) => k.slice(4));
    };
    /**
     * Só as regiões que a CONTA abriu. `features` diz as que o jogo tem (Johto e Hoenn também);
     * quem diz as desta conta é o `regions` do overview — medido em 14/12/2026: só Kanto. Sem este
     * filtro, a primeira versão listou Falkner, Morty, Roxanne e Brawly.
     */
    const lerGinasios = async () => {
      const todos = [];
      const existem = await regioesAbertas();
      let abertas = null;
      for (const region of existem) {
        if (abertas && !abertas.has(region)) continue;
        const o = (await jogo.chamar('gym.overview', { region }))?.overview;
        if (o?.regions && !abertas) abertas = new Set(Object.keys(o.regions).filter((k) => o.regions[k] === true));
        if (abertas && !abertas.has(region)) continue;
        if (o?.enabled) for (const g of o.gyms || []) todos.push({ ...g, region });
      }
      return todos;
    };

    /** Uma luta, do desafio ao fim. PEÇA: quem chama já tem a vez. */
    const lutar = async (g, dizer) => {
      const dif = DIFICULDADES.some(([d]) => d === cfg.dificuldade) ? cfg.dificuldade : 'casual';
      dizer(`Desafiando ${g.nome}…`);
      let { battle } = await jogo.chamar('gym.challenge', { gymId: g.id, difficulty: dif, pay: 'gold' });
      if (battle?.status === 'preparing') {
        const equipe = (await jogo.chamar('team.slots'))?.team || [];
        const r = await jogo.chamar('gym.ready', { battleId: battle.id, ids: equipe.map((c) => c.id) });
        battle = r?.battle || battle;
      }
      const ate = Date.now() + 15 * 60000;
      while (battle && !FIM.has(battle.status) && Date.now() < ate) {
        dizer(`${g.nome}: em luta…`);
        await espera(4000);
        battle = (await jogo.chamar('gym.current'))?.battle || null;
      }
      if (battle?.id) await jogo.chamar('gym.ack', { battleId: battle.id }).catch(() => {});
    };

    /** A rodada inteira. Pede a vez, sai da caçada, luta, e devolve tudo como estava. */
    const rodada = async (dizer) => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      let soltar = null;
      let voltarPara = null;
      let timeAntes = null;
      try {
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        if (cfg.time && globalThis.PPX.times) {
          timeAntes = ((await jogo.chamar('team.slots'))?.team || []).map((c) => c.id);
          dizer(`Montando o time ${cfg.time}…`);
          await globalThis.PPX.times.usar(cfg.time, dizer);
        }
        ultimos = await lerGinasios();
        const { vai, nao } = planoDoDia(ultimos, cfg.escolhidos);
        if (!vai.length) {
          dizer(nao.length ? `Nada a fazer: ${nao.map((n) => `${n.nome} — ${n.motivo}`).join('; ')}.` : 'Nenhum ginásio aberto hoje.');
          return;
        }
        const onde = await globalThis.PPX.lugares?.atual?.().catch(() => null);
        if (onde?.lugar) {
          voltarPara = onde.lugar;
          await jogo.chamar('cacada.sair');
        }
        for (const g of vai) await lutar(g, dizer);
        ultimos = await lerGinasios();
        const venceu = vai.filter((g) => ultimos.find((x) => x.id === g.id)?.wonToday).map((g) => g.nome);
        const perdeu = vai.filter((g) => !venceu.includes(g.nome)).map((g) => g.nome);
        dizer(`${venceu.length ? `Venceu: ${venceu.join(', ')}.` : ''}${perdeu.length ? ` Não venceu: ${perdeu.join(', ')}.` : ''}`.trim(), Boolean(perdeu.length));
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
      } finally {
        try {
          if (timeAntes && globalThis.PPX.times) await globalThis.PPX.times.usar({ nome: 'o time de antes', ids: timeAntes }, dizer);
        } catch (e) {
          dizer(`Não consegui devolver o time: ${e.message}`, true);
        }
        // À parte: um erro no time não pode deixar o treinador parado na cidade.
        try {
          if (voltarPara) await globalThis.PPX.lugares.entrar(voltarPara, dizer);
        } catch (e) {
          dizer(`Não consegui voltar para a caçada: ${e.message}`, true);
        }
        if (soltar) soltar();
        ocupado = false;
        desenhar();
      }
    };

    // ------------------------------------------------------------- o painel

    const { corpo, dizer } = globalThis.PPX.painel({
      id: 'gym',
      titulo: 'Ginásio do dia',
      largura: 290,
      canto: { left: '300px', top: '120px' },
    });
    corpo.innerHTML = `
      <div class="lista" data-lista></div>
      <label>Time <select data-time></select></label>
      <label>Dificuldade <select data-dif>${DIFICULDADES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
      <div class="nota">Só a tentativa grátis do dia. Nunca paga, nem com dólar nem com diamante.</div>
      <div class="botoes"><button class="b" data-ler>Ler</button><button class="b" data-agora>Desafiar agora</button></div>
      <div class="nota" style="margin-top:6px">Sozinho, uma vez por janela</div>
      <label>Horários <input data-horarios placeholder="20:00-21:00" style="width:150px"></label>
      <div class="botoes"><button class="b" data-auto></button></div>
      <div class="nota" data-proxima></div>`;
    const $ = (s) => corpo.querySelector(s);

    const editorDias = globalThis.PPX?.agenda?.montarControles({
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
      $('[data-dif]').value = cfg.dificuldade;
      $('[data-horarios]').value = cfg.auto.horarios;
      $('[data-auto]').textContent = cfg.auto.ligado ? 'Desligar' : 'Ligar';
      $('[data-agora]').disabled = ocupado;
      $('[data-ler]').disabled = ocupado;
      const hoje = ultimos.filter((g) => g.active);
      $('[data-lista]').innerHTML = hoje.length
        ? hoje
            .map((g) => {
              const marcado = !cfg.escolhidos.length || cfg.escolhidos.includes(g.id);
              const estado = g.wonToday ? 'vencido hoje' : Number(g.nextAttemptCost) === 0 ? 'tentativa grátis' : 'sem tentativa grátis';
              return `<label class="linha"><input type="checkbox" data-g="${escapar(g.id)}" ${marcado ? 'checked' : ''}>
                <span class="nome">${escapar(g.info?.leader || g.id)} <small>${escapar(g.region)} · ${estado}</small></span></label>`;
            })
            .join('')
        : '<div class="vazio">Clique em Ler para ver os ginásios de hoje.</div>';
    };

    let relogio = 0;
    const agendar = () => {
      clearTimeout(relogio);
      let ms = null;
      if (cfg.auto.ligado)
        ms = globalThis.PPX?.agenda?.esperaDaAgenda({ horarios: cfg.auto.horarios, dias: cfg.auto.dias }, cfg.auto.ultima) ?? null;
      if (ms !== null)
        relogio = setTimeout(() => {
          cfg.auto.ultima = Date.now();
          gravar();
          void rodada(dizer).finally(agendar);
        }, ms);
      $('[data-proxima]').textContent = !cfg.auto.ligado
        ? 'Desligado.'
        : ms === null
          ? 'Ligado, mas sem horário válido.'
          : `Próximo por volta das ${new Date(Date.now() + ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`;
    };

    $('[data-ler]').addEventListener('click', async () => {
      try {
        ultimos = await lerGinasios();
        const { vai, nao } = planoDoDia(ultimos, cfg.escolhidos);
        dizer(
          vai.length
            ? `Hoje: ${vai.map((g) => g.nome).join(', ')}.${nao.length ? ` Fora: ${nao.map((n) => `${n.nome} — ${n.motivo}`).join('; ')}.` : ''}`
            : nao.length
              ? `Nada a fazer: ${nao.map((n) => `${n.nome} — ${n.motivo}`).join('; ')}.`
              : 'Nenhum ginásio aberto hoje.',
        );
      } catch (e) {
        dizer(`Não consegui ler: ${e.message}`, true);
      }
      desenhar();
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
      if (t.dataset.g) {
        const hoje = ultimos.filter((g) => g.active).map((g) => g.id);
        const marcados = new Set(cfg.escolhidos.length ? cfg.escolhidos : hoje);
        if (t.checked) marcados.add(t.dataset.g);
        else marcados.delete(t.dataset.g);
        // Todos marcados = "todos os de hoje", inclusive os de amanhã.
        cfg.escolhidos = hoje.every((id) => marcados.has(id)) ? [] : [...marcados];
      } else if (t.matches('[data-time]')) cfg.time = t.value;
      else if (t.matches('[data-dif]')) cfg.dificuldade = t.value;
      else if (t.matches('[data-horarios]')) cfg.auto.horarios = t.value.trim();
      else return;
      gravar();
      agendar();
    });

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'gym',
      nome: 'Ginásio do dia',
      // O time é um nome do Times desta conta e não viaja; o carimbo também não.
      coletar: () => ({ dificuldade: cfg.dificuldade, escolhidos: cfg.escolhidos, horarios: cfg.auto.horarios, dias: cfg.auto.dias }),
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a rodada terminar antes de importar');
        cfg.dificuldade = DIFICULDADES.some(([v]) => v === d?.dificuldade) ? d.dificuldade : 'casual';
        cfg.escolhidos = (Array.isArray(d?.escolhidos) ? d.escolhidos : []).filter((x) => /^[a-z]+_[a-z0-9_]+$/.test(String(x))).slice(0, 60);
        cfg.auto = { ...cfg.auto, ligado: false, horarios: String(d?.horarios ?? '').slice(0, 200), dias: String(d?.dias ?? '').slice(0, 200) };
        editorDias?.escrever(cfg.auto.dias);
        gravar();
        desenhar();
        agendar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    addEventListener('keydown', (e) => {
      if (!e.altKey || e.shiftKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k !== 'g' && k !== 'h') return;
      e.preventDefault();
      const el = document.getElementById('lioncode-gym');
      if (el) el.style.display = k === 'h' ? 'block' : 'none';
      globalThis.PPX?.anotar?.('gym', k === 'h');
    });

    desenhar();
    agendar();
  });
})();
