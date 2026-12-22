// Venda rápida: vende os Pokémon das qualidades marcadas, até um nível — refeita para o jogo novo
// (14/12/2026).
//
// COMO O JOGO NOVO VENDE. Pela aba "Vender Pokémon" da loja de Dólar, que chama
// `shop.sellCreatures { creatureIds }`. Medido no código da tela e na conta do dono:
//
//   de onde      a mochila (`state.sync` → `bag`) e o depósito (`pc.box` → `box`)
//   a qualidade  `quality`: "comum", "raro", "epico", "lendario", "mitico"
//   o preço      `salePrice` em cada Pokémon
//   o lote       no máximo 250 por venda ("Você já marcou 250 Pokémon, o máximo de uma venda")
//   a tela não deixa marcar   travado (`locked`), shiny, o inicial (`starter`), Ditto e quem está
//                             na equipe
//
// O QUE ESTA FERRAMENTA PROTEGE, ALÉM DO JOGO. Tudo o que a tela do jogo protege, e mais:
//   - épico, lendário e mítico **nunca** na venda comum — a trava está no filtro, não só na caixa
//     desmarcada. A única exceção é "Quando a caixa encher", abaixo, e só para a raridade que o
//     dono marcar ali;
//   - quem está num time guardado no Times;
//   - o inicial também pela origem (`starter_gift`), não só pela marca;
//   - os Pokémon trazidos da conta antiga enquanto o jogo os mantém presos (`migrationLockUntil`).
//
// QUANDO A CAIXA ENCHER (20/12/2026, pedido do dono). A caixa (o PC) guarda 600: `state.sync` traz
// `boxCount` e `storageMax`, medidos; a bolsa não entra na conta. Ao chegar na quantidade escolhida
// (550), N viram Shard (`awakening.sacrifice`, até 250, SEM VOLTA) e o resto das raridades marcadas
// é vendido em lotes. Só mexe na caixa, nunca na bolsa. Viram Shard os de maior `qualityMult`: o
// Shard nasce da qualidade (1,20 → 120) e a venda paga igual ($180 do comum ao épico, medido).
//
// O QUE AINDA NÃO FAZ. Vender itens: a chamada existe (`shop.sell { items }`), mas o formato da
// lista não foi medido — e vender coisa errada não tem volta.
(() => {
  'use strict';

  const LOTE = 250;
  /** As qualidades do jogo novo, na ordem dele. Só as duas primeiras podem ir à venda. */
  const QUALIDADES = [
    { id: 'comum', nome: 'Comum' },
    { id: 'raro', nome: 'Raro' },
    { id: 'epico', nome: 'Épico', travada: true },
    { id: 'lendario', nome: 'Lendário', travada: true },
    { id: 'mitico', nome: 'Mítico', travada: true },
  ];
  const TRAVADAS = new Set(QUALIDADES.filter((q) => q.travada).map((q) => q.id));
  const ivTotal = (c) => Object.values(c?.ivs || {}).reduce((a, n) => a + (Number(n) || 0), 0);

  /**
   * Por que este Pokémon NÃO vai à venda — ou `''` se vai. Pura: é a conta que apaga Pokémon.
   * `cfg` = { qualidades, teto, ivMax }; `protegidos` = ids da equipe e dos times guardados.
   * `cfg.todas` deixa valer épico para cima se marcado: só "Quando a caixa encher" o passa.
   */
  const motivoParaFicar = (c, cfg, protegidos = new Set(), agora = Date.now()) => {
    if (!c || !c.id) return 'sem id';
    if (protegidos.has(c.id)) return 'equipe ou time guardado';
    if (c.locked) return 'travado';
    if (c.shiny) return 'shiny';
    if (c.starter || c.origin === 'starter_gift') return 'inicial';
    if (c.speciesId === 'ditto') return 'Ditto';
    if (Number(c.migrationLockUntil) > agora) return 'trazido da conta antiga';
    const q = String(c.quality || '');
    if ((TRAVADAS.has(q) && cfg.todas !== true) || !QUALIDADES.some((x) => x.id === q)) return 'qualidade protegida';
    if (!(cfg.qualidades || []).includes(q)) return 'qualidade não marcada';
    if (!(Number(c.level) <= Number(cfg.teto))) return 'acima do nível';
    if (Number(cfg.ivMax) > 0 && ivTotal(c) > Number(cfg.ivMax)) return 'IV alto';
    return '';
  };

  /** Só as escolhas válidas: qualidade travada ou desconhecida guardada por fora é descartada. */
  const qualidadesValidas = (lista) =>
    [...new Set((Array.isArray(lista) ? lista : []).filter((q) => QUALIDADES.some((x) => x.id === q && !x.travada)))];

  /** O máximo da caixa e o padrão do gatilho. */
  const CAIXA_MAX = 600;
  const CAIXA_PADRAO = { ligado: false, quando: 550, shards: 10, qualidades: ['comum', 'raro'] };

  /** As raridades de "Quando a caixa encher": aqui qualquer uma da lista pode ser marcada. Pura. */
  const qualidadesDaCaixa = (lista) =>
    [...new Set((Array.isArray(lista) ? lista : []).filter((q) => QUALIDADES.some((x) => x.id === q)))];

  /** A configuração do gatilho, dentro dos limites; o que não presta vira o padrão. Pura. */
  const caixaValida = (c) => {
    const n = (v, min, max, p) => {
      const x = v === '' || v === null || v === undefined ? NaN : Math.round(Number(v));
      return Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : p;
    };
    return {
      ligado: c?.ligado === true,
      quando: n(c?.quando, 1, CAIXA_MAX, CAIXA_PADRAO.quando),
      shards: n(c?.shards, 0, LOTE, CAIXA_PADRAO.shards),
      qualidades: Array.isArray(c?.qualidades) ? qualidadesDaCaixa(c.qualidades) : [...CAIXA_PADRAO.qualidades],
    };
  };

  /**
   * O que sai da caixa: os `shards` de maior qualidade viram Shard e o resto vai à venda; o nível e
   * o IV máximos do painel valem aqui também. Pura: é a conta que apaga Pokémon.
   */
  const planoDaCaixa = (box, caixa, { teto = 100, ivMax = 0 } = {}, protegidos = new Set(), agora = Date.now()) => {
    const regra = { qualidades: caixa.qualidades, teto, ivMax, todas: true };
    const vistos = new Set();
    const vai = [];
    const fica = {};
    for (const c of box || []) {
      if (!c?.id || vistos.has(c.id)) continue;
      vistos.add(c.id);
      const motivo = motivoParaFicar(c, regra, protegidos, agora);
      if (motivo) fica[motivo] = (fica[motivo] || 0) + 1;
      else vai.push(c);
    }
    vai.sort((a, b) => (Number(b.qualityMult) || 0) - (Number(a.qualityMult) || 0));
    const n = Math.max(0, Math.min(Number(caixa.shards) || 0, LOTE));
    return { shards: vai.slice(0, n), vendas: vai.slice(n), fica, total: vistos.size };
  };

  if (typeof module === 'object' && module)
    module.exports = { motivoParaFicar, qualidadesValidas, qualidadesDaCaixa, caixaValida, planoDaCaixa, QUALIDADES, LOTE, CAIXA_MAX, ivTotal };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'venda-rapida', nome: 'Venda rápida', atalhos: 'Alt+D esconde · Alt+F mostra' }, () => {
    'use strict';

    const CHAVE = 'lioncode:venda-rapida:v2';
    const MINHA_VEZ = 'venda-rapida';
    const { jogo, escapar } = globalThis.PPX;
    const PADRAO = {
      qualidades: ['comum'],
      teto: 100,
      ivMax: 0,
      confirmar: true,
      auto: { ligado: false, modo: 'minutos', min: 60, max: 90, horarios: '', dias: '', ultima: 0 },
    };
    const lido = globalThis.PPX.lerChave(CHAVE, null) || {};
    const cfg = { ...PADRAO, ...lido, auto: { ...PADRAO.auto, ...(lido.auto || {}) } };
    cfg.qualidades = qualidadesValidas(cfg.qualidades);
    cfg.caixa = caixaValida(lido.caixa);
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);

    const moeda = (n) => Number(n || 0).toLocaleString('pt-BR');
    let ocupado = false;
    let achados = [];

    const protegidos = async () => {
      const ids = new Set();
      const slots = await jogo.chamar('team.slots');
      for (const t of slots?.team || []) ids.add(t.id);
      // Sem `?.` de propósito: sem saber os times guardados, melhor falhar do que apagar.
      for (const t of globalThis.PPX.timesGuardados()) for (const id of t.ids) ids.add(id);
      return ids;
    };

    /** Lê mochila e depósito e separa o que vai. Só lê. */
    const procurar = async () => {
      const [st, pc, guardar] = [await jogo.chamar('state.sync'), await jogo.chamar('pc.box'), await protegidos()];
      const todos = [...(st?.bag || []), ...(pc?.box || [])];
      const vistos = new Set();
      const vai = [];
      const fica = {};
      for (const c of todos) {
        if (!c?.id || vistos.has(c.id)) continue;
        vistos.add(c.id);
        const motivo = motivoParaFicar(c, cfg, guardar);
        if (motivo) fica[motivo] = (fica[motivo] || 0) + 1;
        else vai.push(c);
      }
      return { vai, fica, total: vistos.size, ouro: Number(st?.trainer?.gold) };
    };

    const vender = async (lista, dizer, { perguntar = true } = {}) => {
      if (!lista.length) return dizer('Nada para vender com estas escolhas.');
      const lote = lista.slice(0, LOTE);
      const valor = lote.reduce((a, c) => a + (Number(c.salePrice) || 0), 0);
      if (perguntar && cfg.confirmar !== false) {
        const resumo = [...new Set(lote.map((c) => c.nickname || c.speciesId))].slice(0, 8).join(', ');
        if (!confirm(`Vender ${lote.length} Pokémon por cerca de $${moeda(valor)}?\n\n${resumo}${lote.length > 8 ? '…' : ''}`))
          return dizer('Venda cancelada.');
      }
      const antes = Number((await jogo.chamar('state.sync'))?.trainer?.gold);
      dizer(`Vendendo ${lote.length} Pokémon…`);
      await jogo.chamar('shop.sellCreatures', { creatureIds: lote.map((c) => c.id) });
      const depois = Number((await jogo.chamar('state.sync'))?.trainer?.gold);
      if (!(depois > antes)) return dizer('O jogo respondeu, mas o saldo não subiu: confira a loja.', true);
      dizer(`Vendidos ${lote.length} Pokémon por $${moeda(depois - antes)}.${lista.length > LOTE ? ` Faltam ${lista.length - LOTE}: rode de novo.` : ''} A recompra fica na loja.`);
      return depois - antes;
    };

    // ------------------------------------------------------------- o painel

    const { el: janela, corpo, dizer } = globalThis.PPX.painel({
      id: 'venda-rapida',
      titulo: 'Venda rápida',
      largura: 290,
      canto: { right: '16px', top: '120px' },
    });
    // Ela nasce a 120px do topo e ficou alta: sem este teto o fim sairia da tela, fora do alcance da rolagem.
    janela.style.maxHeight = 'calc(100vh - 136px)';
    corpo.innerHTML = `
      <div class="nota">Vende da mochila e do depósito. Épico para cima, shiny, travados, o inicial, a equipe e os times guardados nunca vão.</div>
      <div data-qualidades style="display:flex;flex-wrap:wrap;gap:4px 10px"></div>
      <label>Até o nível <input type="number" min="1" max="100" data-teto style="width:64px"></label>
      <label>IV total até <input type="number" min="0" max="186" data-iv placeholder="sem limite" style="width:84px"></label>
      <label><input type="checkbox" data-confirmar> Pedir confirmação</label>
      <div class="botoes"><button class="b" data-procurar>Procurar</button><button class="b" data-vender disabled>Vender</button></div>
      <div class="lista" data-lista></div>
      <div class="nota" style="margin-top:6px">Sozinha</div>
      <label><select data-modo><option value="minutos">A cada tantos minutos</option><option value="horarios">Em horários</option></select></label>
      <label data-minutos>Entre <input type="number" min="10" max="1440" data-min style="width:56px"> e <input type="number" min="10" max="1440" data-max style="width:56px"> min</label>
      <label data-horas>Horários <input data-horarios placeholder="08:00-09:00, 20:00-21:00" style="width:150px"></label>
      <div class="botoes"><button class="b" data-auto></button></div>
      <div class="nota" data-proxima></div>
      <div style="border-top:1px solid var(--ppx-borda);padding-top:6px;display:grid;gap:6px" data-caixa>
        <label><input type="checkbox" data-cligado> <b>Quando a caixa encher</b></label>
        <label>Ao chegar em <input type="number" min="1" max="${CAIXA_MAX}" data-cquando style="width:64px"> de ${CAIXA_MAX}</label>
        <label>Virar Shard <input type="number" min="0" max="${LOTE}" data-cshards style="width:64px"> e vender o resto</label>
        <div data-cqualidades style="display:flex;flex-wrap:wrap;gap:4px 10px"></div>
        <div class="nota">Só as raridades marcadas aqui, e só da caixa, nunca da bolsa. Viram Shard os de melhor qualidade, sem volta. Valem o nível e o IV de cima.</div>
        <div class="botoes"><button class="b" data-cver>Ver o que sairia</button></div>
        <div class="nota" data-cestado></div>
      </div>`;
    const $ = (s) => corpo.querySelector(s);

    $('[data-qualidades]').innerHTML = QUALIDADES.map(
      (q) =>
        `<label title="${q.travada ? 'Nunca vendido por esta ferramenta' : ''}"><input type="checkbox" data-q="${q.id}" ${q.travada ? 'disabled' : ''}> ${q.nome}${q.travada ? ' 🔒' : ''}</label>`,
    ).join('');

    $('[data-cqualidades]').innerHTML = QUALIDADES.map((q) => `<label><input type="checkbox" data-cq="${q.id}"> ${q.nome}</label>`).join('');

    const editorDias = globalThis.PPX?.agenda?.montarControles({
      resumoDe: (dias) => globalThis.PPX.agenda.resumo({ dias, horarios: cfg.auto.horarios }),
    });
    if (editorDias) {
      $('[data-horas]').after(editorDias.el);
      editorDias.escrever(cfg.auto.dias);
      editorDias.campo.addEventListener('change', () => {
        cfg.auto.dias = editorDias.campo.value;
        gravar();
        agendar();
      });
    }

    const desenhar = () => {
      for (const el of corpo.querySelectorAll('[data-q]')) el.checked = cfg.qualidades.includes(el.dataset.q);
      $('[data-teto]').value = cfg.teto;
      $('[data-iv]').value = cfg.ivMax || '';
      $('[data-confirmar]').checked = cfg.confirmar !== false;
      $('[data-modo]').value = cfg.auto.modo;
      $('[data-min]').value = cfg.auto.min;
      $('[data-max]').value = cfg.auto.max;
      $('[data-horarios]').value = cfg.auto.horarios;
      const porHora = cfg.auto.modo === 'horarios';
      $('[data-minutos]').style.display = porHora ? 'none' : '';
      $('[data-horas]').style.display = porHora ? '' : 'none';
      editorDias?.usarDias(porHora);
      if (editorDias) editorDias.el.style.display = porHora ? '' : 'none';
      $('[data-auto]').textContent = cfg.auto.ligado ? 'Desligar' : 'Ligar';
      $('[data-vender]').disabled = ocupado || !achados.length;
      $('[data-procurar]').disabled = ocupado;
      $('[data-cligado]').checked = cfg.caixa.ligado;
      $('[data-cquando]').value = cfg.caixa.quando;
      $('[data-cshards]').value = cfg.caixa.shards;
      for (const el of corpo.querySelectorAll('[data-cq]')) el.checked = cfg.caixa.qualidades.includes(el.dataset.cq);
      $('[data-cver]').disabled = ocupado;
    };

    const mostrarAchados = (r) => {
      achados = r.vai;
      const valor = r.vai.reduce((a, c) => a + (Number(c.salePrice) || 0), 0);
      const fica = Object.entries(r.fica)
        .map(([m, n]) => `${n} ${escapar(m)}`)
        .join(' · ');
      $('[data-lista]').innerHTML =
        `<div class="nota">${r.vai.length} de ${r.total} vão, por cerca de $${moeda(valor)}.${fica ? ` Ficam: ${fica}.` : ''}</div>` +
        r.vai
          .slice(0, 60)
          .map(
            (c) =>
              `<div class="linha"><span class="nome">${escapar(c.nickname || c.speciesId)} <small>Nv.${c.level} · ${escapar(c.quality)} · IV ${ivTotal(c)} · $${moeda(c.salePrice)}</small></span></div>`,
          )
          .join('');
    };

    const comVez = async (fn) => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      let soltar = null;
      try {
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        return await fn();
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
      } finally {
        if (soltar) soltar();
        ocupado = false;
        desenhar();
      }
    };

    $('[data-procurar]').addEventListener('click', async () => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      try {
        dizer('Procurando…');
        const r = await procurar();
        mostrarAchados(r);
        dizer(r.vai.length ? 'Confira a lista e clique em Vender.' : 'Nada para vender com estas escolhas.');
      } catch (e) {
        dizer(`Não consegui ler: ${e.message}`, true);
      } finally {
        ocupado = false;
        desenhar();
      }
    });
    $('[data-vender]').addEventListener('click', () =>
      void comVez(async () => {
        // Relê antes de vender: a lista na tela pode ter ficado velha (subiu de nível, foi para a equipe).
        const r = await procurar();
        const ainda = new Set(achados.map((c) => c.id));
        await vender(r.vai.filter((c) => ainda.has(c.id)), dizer);
        achados = [];
        $('[data-lista]').innerHTML = '';
      }),
    );

    corpo.addEventListener('change', (e) => {
      const t = e.target;
      if (t.closest('[data-caixa]')) return mudarCaixa(t);
      if (t.dataset.q) {
        const s = new Set(cfg.qualidades);
        if (t.checked) s.add(t.dataset.q);
        else s.delete(t.dataset.q);
        cfg.qualidades = qualidadesValidas([...s]);
      } else if (t.matches('[data-teto]')) cfg.teto = Math.min(100, Math.max(1, Math.round(Number(t.value)) || 100));
      else if (t.matches('[data-iv]')) cfg.ivMax = Math.min(186, Math.max(0, Math.round(Number(t.value)) || 0));
      else if (t.matches('[data-confirmar]')) cfg.confirmar = t.checked;
      else if (t.matches('[data-modo]')) cfg.auto.modo = t.value === 'horarios' ? 'horarios' : 'minutos';
      else if (t.matches('[data-min], [data-max]')) {
        const n = (v) => Math.min(1440, Math.max(10, Math.round(Number(v)) || 60));
        cfg.auto.min = n($('[data-min]').value);
        cfg.auto.max = Math.max(cfg.auto.min, n($('[data-max]').value));
      } else if (t.matches('[data-horarios]')) cfg.auto.horarios = t.value.trim();
      else return;
      achados = [];
      $('[data-lista]').innerHTML = '';
      gravar();
      desenhar();
      agendar();
    });

    // ------------------------------------------------------------- sozinha

    let relogio = 0;
    let proxima = 0;
    const esperaAte = () => {
      const a = cfg.auto;
      if (a.modo === 'horarios') return globalThis.PPX?.agenda?.esperaDaAgenda({ horarios: a.horarios, dias: a.dias }, a.ultima) ?? null;
      const ms = (a.min + Math.random() * (a.max - a.min)) * 60000;
      return Math.max(0, (a.ultima || 0) + ms - Date.now());
    };
    const agendar = () => {
      clearTimeout(relogio);
      proxima = 0;
      if (cfg.auto.ligado) {
        const ms = esperaAte();
        if (ms !== null) {
          proxima = Date.now() + ms;
          relogio = setTimeout(rodada, ms);
        }
      }
      $('[data-proxima]').textContent = !cfg.auto.ligado
        ? 'Desligada.'
        : proxima
          ? `Próxima venda por volta das ${new Date(proxima).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`
          : 'Ligada, mas sem horário válido.';
    };
    const rodada = () =>
      void comVez(async () => {
        cfg.auto.ultima = Date.now();
        gravar();
        const r = await procurar();
        // Sozinha não há quem confirme: a escolha feita no painel é a confirmação.
        if (r.vai.length) await vender(r.vai, dizer, { perguntar: false });
        else dizer('Rodada: nada para vender.');
      }).finally(agendar);
    $('[data-auto]').addEventListener('click', () => {
      cfg.auto.ligado = !cfg.auto.ligado;
      if (cfg.auto.ligado && !cfg.qualidades.length) {
        cfg.auto.ligado = false;
        dizer('Marque ao menos uma qualidade antes de ligar.', true);
      }
      gravar();
      desenhar();
      agendar();
    });

    // ------------------------------------------------------------- quando a caixa encher

    const nomesDe = (ids) => QUALIDADES.filter((q) => ids.includes(q.id)).map((q) => q.nome).join(', ');
    const contar = (lista) =>
      QUALIDADES.map((q) => [q.nome, lista.filter((c) => c.quality === q.id).length])
        .filter(([, n]) => n)
        .map(([nome, n]) => `${n} ${nome}`)
        .join(', ') || 'nenhum';
    const estadoDaCaixa = (t) => ($('[data-cestado]').textContent = t);

    const mudarCaixa = (t) => {
      const c = cfg.caixa;
      if (t.dataset.cq) {
        const q = QUALIDADES.find((x) => x.id === t.dataset.cq);
        // Épico para cima é o que esta ferramenta sempre protegeu: marcar pede um sim, uma vez.
        const quer = t.checked && (!q.travada || confirm(`Deixar ${q.nome} da caixa ser vendido ou virar Shard sozinho? Shard não tem volta.`));
        c.qualidades = quer ? qualidadesDaCaixa([...c.qualidades, q.id]) : c.qualidades.filter((x) => x !== q.id);
        if (!c.qualidades.length) c.ligado = false;
      } else if (t.matches('[data-cquando]')) c.quando = caixaValida({ quando: t.value }).quando;
      else if (t.matches('[data-cshards]')) c.shards = caixaValida({ shards: t.value }).shards;
      else if (t.matches('[data-cligado]')) {
        c.ligado =
          t.checked &&
          c.qualidades.length > 0 &&
          confirm(`Ao chegar em ${c.quando} na caixa, ${c.shards} viram Shard (sem volta) e o resto é vendido, sem perguntar de novo.\n\nRaridades: ${nomesDe(c.qualidades)}.`);
        if (t.checked && !c.qualidades.length) dizer('Marque ao menos uma raridade antes de ligar.', true);
      } else return;
      gravar();
      desenhar();
      if (c.ligado) void olharCaixa();
      else estadoDaCaixa('Desligado.');
    };

    /** Lê a caixa e faz o plano. Só lê. */
    const planejarCaixa = async () => {
      const [pc, guardar] = [await jogo.chamar('pc.box'), await protegidos()];
      return planoDaCaixa(pc?.box, cfg.caixa, cfg, guardar);
    };

    const esvaziarCaixa = async () => {
      const plano = await planejarCaixa();
      // Relida já com a vez: se alguém esvaziou a caixa enquanto se esperava, não há o que fazer.
      if (!cfg.caixa.ligado || plano.total < cfg.caixa.quando) return;
      if (!plano.shards.length && !plano.vendas.length) return dizer(`Caixa com ${plano.total}, mas nada das raridades marcadas pode sair.`, true);
      const partes = [];
      if (plano.shards.length) {
        dizer(`Caixa com ${plano.total}: transformando ${plano.shards.length} em Shard…`);
        const r = await jogo.chamar('awakening.sacrifice', {
          creature_ids: plano.shards.map((c) => c.id),
          idempotency_key: `sacrifice-${globalThis.crypto.randomUUID()}`,
        });
        partes.push(`${Array.isArray(r?.removed) ? r.removed.length : 0} em Shard`);
      }
      let vendidos = 0;
      let ganho = 0;
      for (let i = 0; i < plano.vendas.length; i += LOTE) {
        const lote = plano.vendas.slice(i, i + LOTE);
        const veio = await vender(lote, dizer, { perguntar: false });
        if (!(veio > 0)) return; // o `vender` já disse o que houve
        vendidos += lote.length;
        ganho += veio;
      }
      if (vendidos) partes.push(`${vendidos} vendidos por $${moeda(ganho)}`);
      dizer(`Caixa esvaziada (tinha ${plano.total}): ${partes.join(', ')}.`);
    };

    const olharCaixa = async () => {
      if (!cfg.caixa.ligado || ocupado) return;
      try {
        const st = await jogo.chamar('state.sync');
        const tem = Number(st?.boxCount);
        if (!Number.isFinite(tem)) return;
        estadoDaCaixa(`Caixa: ${tem}/${Number(st.storageMax) || CAIXA_MAX}. Age ao chegar em ${cfg.caixa.quando}.`);
        if (tem >= cfg.caixa.quando) await comVez(esvaziarCaixa);
      } catch {
        estadoDaCaixa('Ainda não consegui ler a caixa; tento de novo em instantes.');
      }
    };

    $('[data-cver]').addEventListener('click', async () => {
      try {
        estadoDaCaixa('Lendo a caixa…');
        const p = await planejarCaixa();
        const fica = Object.entries(p.fica).map(([m, n]) => `${n} ${m}`).join(' · ');
        estadoDaCaixa(`Caixa: ${p.total}. Virariam Shard: ${contar(p.shards)}. Seriam vendidos: ${contar(p.vendas)}.${fica ? ` Ficam: ${fica}.` : ''}`);
      } catch (e) {
        estadoDaCaixa(`Não consegui ler: ${e.message}`);
      }
    });
    setInterval(() => void olharCaixa(), 60000);
    setTimeout(() => void olharCaixa(), 10000);

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'venda-rapida',
      nome: 'Venda rápida',
      // O carimbo da última rodada é desta máquina; o resto é escolha da pessoa.
      coletar: () => {
        const { ultima, ...auto } = cfg.auto;
        return { qualidades: cfg.qualidades, teto: cfg.teto, ivMax: cfg.ivMax, confirmar: cfg.confirmar !== false, auto, caixa: { quando: cfg.caixa.quando, shards: cfg.caixa.shards, qualidades: cfg.caixa.qualidades } };
      },
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a venda terminar antes de importar');
        const n = (v, min, max, p) => {
          const x = Math.round(Number(v));
          return Number.isFinite(x) && x >= min && x <= max ? x : p;
        };
        cfg.qualidades = qualidadesValidas(d?.qualidades);
        cfg.teto = n(d?.teto, 1, 100, 100);
        cfg.ivMax = n(d?.ivMax, 0, 186, 0);
        cfg.confirmar = d?.confirmar !== false;
        const a = d?.auto || {};
        const min = n(a.min, 10, 1440, 60);
        cfg.auto = {
          // Importar nunca liga a venda sozinha: ligar é decisão desta conta, nesta máquina.
          ligado: false,
          modo: a.modo === 'horarios' ? 'horarios' : 'minutos',
          min,
          max: Math.max(min, n(a.max, 10, 1440, min)),
          horarios: String(a.horarios ?? '').slice(0, 200),
          dias: String(a.dias ?? '').slice(0, 200),
          ultima: cfg.auto.ultima,
        };
        // Um arquivo também não liga o gatilho nem destrava épico para cima: isso se marca aqui.
        const caixa = caixaValida(d?.caixa);
        cfg.caixa = { ...caixa, ligado: false, qualidades: qualidadesValidas(caixa.qualidades) };
        editorDias?.escrever(cfg.auto.dias);
        gravar();
        desenhar();
        agendar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    addEventListener('keydown', (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k !== 'd' && k !== 'f') return;
      e.preventDefault();
      const el = document.getElementById('lioncode-venda-rapida');
      if (el) el.style.display = k === 'f' ? 'block' : 'none';
      globalThis.PPX?.anotar?.('venda-rapida', k === 'f');
    });

    desenhar();
    agendar();
  });
})();
