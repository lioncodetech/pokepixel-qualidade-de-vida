// A ponte com o jogo novo.
//
// O QUE MUDOU, MEDIDO EM 14/12/2026. O PokePixel trocou de motor: saiu o jogo antigo, que
// publicava `window.PokeIdle.Api` e o `SceneManager`, e entrou um cliente Svelte com um canvas e
// um único bundle (`/assets/game-<hash>.js`). Nada do que este pacote usava ficou de pé. O jogo
// novo fala com o servidor por chamadas com nome — `hunt.enter`, `team.presetLoad`, `gym.challenge`,
// cerca de seiscentas — através de um cliente que vive no módulo `client.svelte-<hash>.js` e tem
// dois métodos que importam: `call(metodo, parametros)` e `on(evento, ouvinte)`.
//
// COMO SE CHEGA A ELE. O cliente não está em `window`; está exportado pelo módulo. Um `import()`
// da MESMA URL devolve a MESMA instância que o jogo está a usar — é assim que os módulos ES
// funcionam —, então não há segunda ligação ao servidor nem sessão paralela: é o próprio cliente
// do jogo, já autenticado. O hash do nome muda a cada atualização do jogo, por isso a URL é
// descoberta na hora, nunca escrita aqui.
//
// QUEM PODE PEDIR O QUÊ. A ponte só repassa os métodos da lista `PERMITIDOS`. Conta, senha,
// e-mail, mercado entre jogadores, compras com dinheiro de verdade, troca, correio e chat ficam de
// fora de propósito: nenhuma ferramenta deste pacote precisa deles, e uma ponte que aceita
// qualquer nome é uma porta aberta para a página inteira.
//
// Roda no mundo da página (`world: "MAIN"`), porque é só aqui que o módulo do jogo é alcançável.
// O mundo isolado da extensão fala com esta ponte por eventos no `window`, como já fazia o núcleo.
(() => {
  'use strict';

  const PEDIDO = 'lioncode:jogo:pedido';
  const RESPOSTA = 'lioncode:jogo:resposta';
  const ASSINAR = 'lioncode:jogo:assinar';
  const EVENTO = 'lioncode:jogo:evento';

  /**
   * Os métodos que as ferramentas usam. Acrescentar aqui é uma decisão: cada linha é uma coisa
   * que a extensão passa a poder fazer na conta de quem a usa.
   */
  const PERMITIDOS = new Set([
    // leitura geral
    'server.status',
    'state.sync',
    'features.get',
    'daily.status',
    'catalog.items',
    'catalog.evolutions',
    'catalog.learnsets',
    'dex.get',
    'pc.box',
    'pc.ids',
    'pc.page',
    'bonus.active',
    'stamina.status',
    // times
    'team.slots',
    'team.presets',
    'team.presetLoad',
    'team.presetSave',
    'team.presetRename',
    'team.add',
    'team.remove',
    'team.replace',
    'team.reorder',
    'team.setActive',
    // caçadas
    'hunt.list',
    'hunt.info',
    'hunt.status',
    'hunt.species',
    'hunt.enter',
    'hunt.leave',
    'hunt.auto',
    'map.enter',
    // ginásio
    'gym.overview',
    'gym.current',
    'gym.order',
    'gym.future',
    'gym.challenge',
    'gym.ready',
    'gym.ack',
    'gym.fastclear',
    // loja e venda (moeda do jogo)
    'shop.prefs',
    'shop.sell',
    'shop.sellCreatures',
    'shop.buy',
    // eventos
    'daily.claim',
    'dailyTasks.list',
    'dailyTasks.claimAll',
    'quests.list',
    'quests.claimAll',
    'goals.list',
    'goals.claimAll',
    // Missões da guilda: ler e resgatar. guild.buy gasta pontos e não entra; guild.donate cru não
    // entra porque há doação em diamante: doar é só pela ação `guild.doarDolares`, abaixo.
    'guild.get',
    'guild.claimAll',
    // Arquipélago Laranja (18/12/2026): só LER, para o aviso do Eventos. Entrar, largar, emprestar,
    // a loja e o resto (arq.join/start/lend/buy…) ficam fora: largar gasta ticket.
    'arq.get',
    // Tarefas (17/12/2026, pedido do dono): a Forja com Fragmentos, o giro de Shard e o Safari.
    'profession.craft.list',
    'profession.craft.make',
    'awakening.shardSpin',
    'awakening.refineStatus',
    'safari.overview',
    'safari.solo',
    // profissões: só ver e pegar o que a Fazenda e a Mina produziram
    'profession.facility.view',
    'profession.facility.collect',
    'profession.facility.collect_special',
    // Resgates grátis (22/12/2026, pedido do dono). battlepass.buyPremium fica fora.
    'battlepass.passes',
    'battlepass.quests',
    'battlepass.claimAll',
    'pvp.missions',
    'pvp.missionClaimAll',
    'journey.status',
    'journey.claim',
    // Creche: ver e recolher o ovo pronto, e travar o filhote. Acelerar gasta: fora. Cruzar é só
    // pela ação `creche.cruzar`, abaixo, que recusa qualquer item.
    'breeding.state',
    'breeding.collect',
    // Gastam só o que não serve para mais nada: o ticket de voto e o pacote preso à conta.
    'votewheel.state',
    'votewheel.spin',
    'tcg.open',
    // Elite 4 e Torre: só o caminho grátis. league.retry (sempre paga) e as compras da Torre
    // (tower.infinite.buyExtra/buyPass, em diamantes) ficam fora de propósito.
    'league.start',
    'league.next',
    'tower.infinite.state',
    'tower.infinite.start',
    'tower.infinite.challenge',
    // PvP ranqueada (22/12/2026, pedido do dono). Aceitar é só pela ação `pvp.aceitar`; duelo
    // (aposta), desistência e a loja ficam fora.
    'pvp.state',
    'pvp.queue',
    'pvp.cancel',
    'pvp.ready',
    // Guerra das guildas: a parte do membro, e inscrever a guilda. Loja, prioridade, sugestões da
    // liderança e retirar o que está posto ficam fora.
    'gvg.home',
    'gvg.guild.entry',
    'gvg.guild.enroll',
    'gvg.register',
    'gvg.prep.state',
    'gvg.prep.place',
    'gvg.war',
    'gvg.attack',
    // Masmorra da guilda. dungeon.call (avisa os outros membros) e dungeon.use (itens) ficam fora.
    'dungeon.get',
    'dungeon.join',
    'dungeon.start',
    'dungeon.leave',
    'events.overview',
    'events.calendar',
    'rampage.info',
    'rampage.state',
    'rampage.log',
    'rampage.enter',
    'rampage.team.box',
    'rampage.team.recommend',
    'worldboss.state',
    'worldboss.raid.enter',
    'worldboss.raid.leave',
    // cassino (moeda do jogo)
    'pvp.defense.state',
    'pvp.defense.attack',
    'casino.get',
    'casino.buyEevee',
    // awakening
    'awakening.config',
    'awakening.preview',
    'awakening.history',
    'awakening.sacrifice',
  ]);

  /** Eventos que o servidor empurra e que as ferramentas podem escutar. */
  const EVENTOS = new Set([
    'trainer.updated',
    'team.updated',
    'box.updated',
    'box.changed',
    'bag.updated',
    'inventory.updated',
    'hunt.tick',
    'hunt.returnToCity',
    'hunt.resume',
    'notice',
    'session.replaced',
    'arq.updated',
  ]);

  const PACIENCIA = 20000;
  const NOME_DO_CLIENTE = /\/assets\/client\.svelte-[\w-]+\.js$/;

  /**
   * Onde está o módulo do cliente.
   *
   * Primeiro pela lista de recursos que o navegador já carregou — é de graça. Ela pode estar cheia
   * (o padrão são 250 entradas, e o jogo carrega muitas imagens), então, se não estiver lá, lê-se
   * o bundle principal, que importa o cliente pelo nome: está no cache, não custa rede.
   */
  const urlDoCliente = async () => {
    const vista = performance
      .getEntriesByType('resource')
      .map((e) => e.name)
      .find((n) => NOME_DO_CLIENTE.test(n));
    if (vista) return vista;
    const principal = [...document.scripts]
      .map((s) => s.src)
      .find((s) => /\/assets\/game-[\w-]+\.js$/.test(s));
    if (!principal) return null;
    const texto = await fetch(principal, { cache: 'force-cache' }).then((r) => r.text());
    const nome = texto.match(/client\.svelte-[\w-]+\.js/)?.[0];
    return nome ? new URL(nome, principal).href : null;
  };

  /** O export que tem `call` e `on` é o cliente. O nome do export é minificado e muda. */
  const acharCliente = (modulo) =>
    Object.values(modulo || {}).find(
      (v) => v && typeof v === 'object' && typeof v.call === 'function' && typeof v.on === 'function',
    ) || null;

  let cliente = null;
  let buscando = null;

  const obterCliente = () => {
    if (cliente) return Promise.resolve(cliente);
    if (buscando) return buscando;
    buscando = (async () => {
      const fim = Date.now() + PACIENCIA;
      // O módulo pode ainda não ter sido pedido pelo jogo quando esta ponte arranca: insiste-se
      // até o prazo, em vez de olhar uma vez e escrever "não achei" para sempre.
      while (Date.now() < fim) {
        try {
          const url = await urlDoCliente();
          if (url) {
            const achado = acharCliente(await import(url));
            if (achado) return (cliente = achado);
          }
        } catch {
          // Um bundle que ainda não chegou, ou uma rede de passagem: tenta-se de novo.
        }
        await new Promise((ok) => setTimeout(ok, 500));
      }
      return null;
    })().finally(() => {
      buscando = null;
    });
    return buscando;
  };

  /**
   * O store de caçada do jogo: `enter(spot)`, `leave()`, `active`, `mapName`.
   *
   * POR QUE O STORE, E NÃO `hunt.enter` DIRETO. Medido em 14/12/2026: a chamada direta entra na
   * caçada no servidor, mas quem faz o treinador VIAJAR na tela é o store. Pelo store, a tela foi
   * para "Voador II · Praia" e o topo mostrou "Caçada Atual: Farfetchd ATIVA" — exatamente o que o
   * botão do próprio jogo faz. Pelo caminho direto, o servidor e a tela ficariam a discordar.
   */
  const NOME_DA_CACADA = /\/assets\/hunt\.svelte-[\w-]+\.js$/;
  let cacada = null;
  const obterCacada = async () => {
    if (cacada) return cacada;
    let url = performance
      .getEntriesByType('resource')
      .map((e) => e.name)
      .find((n) => NOME_DA_CACADA.test(n));
    if (!url) {
      const principal = [...document.scripts].map((s) => s.src).find((s) => /\/assets\/game-[\w-]+\.js$/.test(s));
      if (!principal) return null;
      const texto = await fetch(principal, { cache: 'force-cache' }).then((r) => r.text());
      const nome = texto.match(/hunt\.svelte-[\w-]+\.js/)?.[0];
      if (!nome) return null;
      url = new URL(nome, principal).href;
    }
    const modulo = await import(url);
    cacada =
      Object.values(modulo).find(
        (v) => v && typeof v === 'object' && typeof v.enter === 'function' && typeof v.leave === 'function' && 'active' in v,
      ) || null;
    return cacada;
  };

  /**
   * Os stores da Rampage e do World Boss, achados pela forma e não pelo nome exportado (que o
   * empacotador encurta e muda a cada versão). Medido em 14/12/2026: a Rampage mora em
   * `store-hub.svelte-…` (enter, forfeit, saveTeam, loadBox) e o World Boss em `guild-hall.svelte-…`
   * (enterRaid, leaveRaid, goArena). Pelo store o treinador viaja para a arena na tela, como pelo
   * botão do jogo.
   */
  const stores = {};
  const obterStore = async (chave, arquivo, metodos) => {
    if (stores[chave]) return stores[chave];
    const nomes = performance.getEntriesByType('resource').map((e) => e.name);
    let urls = nomes.filter((n) => arquivo.test(n.split('/').pop()));
    if (!urls.length) {
      const principal = [...document.scripts].map((x) => x.src).find((x) => /\/assets\/game-[\w-]+\.js$/.test(x));
      if (!principal) return null;
      const texto = await fetch(principal, { cache: 'force-cache' }).then((r) => r.text());
      urls = [...new Set(texto.match(new RegExp(arquivo.source.replace(/^\^|\$$/g, ''), 'g')) || [])].map((n) => new URL(n, principal).href);
    }
    for (const url of urls) {
      const modulo = await import(url);
      for (const v of Object.values(modulo))
        if (v && typeof v === 'object' && metodos.every((m) => typeof v[m] === 'function')) return (stores[chave] = v);
    }
    return null;
  };
  const RAMPAGE = ['rampage', /^store-hub\.svelte-[\w-]+\.js$/, ['enter', 'forfeit', 'saveTeam', 'loadBox']];
  const CHEFE = ['worldboss', /^guild-hall\.svelte-[\w-]+\.js$/, ['enterRaid', 'leaveRaid', 'goArena']];
  // Lidos no código em 22/12/2026: a masmorra mora no mesmo arquivo do World Boss; o PvP, no seu.
  const MASMORRA = ['masmorra', /^guild-hall\.svelte-[\w-]+\.js$/, ['enterDungeon', 'exitToHall', 'backToHall']];
  const PVP = ['pvp', /^pvp\.svelte-[\w-]+\.js$/, ['toggleQueue', 'forfeit', 'close']];
  // O store das janelas do jogo (medido em 18/12/2026, em `game.svelte-…`): `windows` é a lista
  // das abertas, `closeWindow(id)` é o que o X de cada janela chama, e `trainer` existe depois do login.
  const JANELAS = ['janelas', /^game\.svelte-[\w-]+\.js$/, ['closeWindow', 'focusWindow', 'mountWindow']];

  /** Os avisos que o jogo mostra enquanto `fn` corre — é por eles que um store diz o motivo da recusa. */
  const comAvisos = async (fn) => {
    const avisos = [];
    const olho = new MutationObserver((mudancas) => {
      for (const m of mudancas)
        for (const n of m.addedNodes) {
          if (!(n instanceof Element) || !/toast/i.test(`${n.className} ${n.parentElement?.className || ''}`)) continue;
          const t = String(n.textContent || '').trim();
          if (t && t.length < 200) avisos.push(t);
        }
    });
    olho.observe(document.body, { childList: true, subtree: true });
    try {
      const r = await fn();
      await new Promise((ok) => setTimeout(ok, 600));
      return { r, avisos };
    } finally {
      olho.disconnect();
    }
  };

  /** Ações que passam pelo store, e não pelo cliente cru. */
  const ACOES = {
    /** Uma tentativa da Rampage, com o time de Rampage que estiver salvo no jogo. */
    async 'rampage.entrar'() {
      const st = await obterStore(...RAMPAGE);
      if (!st) throw new Error('o jogo ainda não carregou a Rampage');
      const { avisos } = await comAvisos(() => st.enter());
      return { ok: true, avisos };
    },
    /** Entrar na raid do World Boss aberta agora. */
    async 'worldboss.entrar'() {
      const st = await obterStore(...CHEFE);
      if (!st) throw new Error('o jogo ainda não carregou o World Boss');
      const { avisos } = await comAvisos(() => st.enterRaid());
      return { ok: true, avisos };
    },
    /**
     * Doar à guilda, SÓ em dólar. A opção é conferida na lista do próprio jogo antes de doar: uma
     * opção de diamante, desconhecida ou esgotada hoje é recusada aqui, seja quem for que peça.
     */
    async 'guild.doarDolares'({ optionId } = {}) {
      const c = await obterCliente();
      if (!c) throw new Error('o jogo ainda não terminou de carregar');
      const g = await chamarComRitmo(c, 'guild.get', {});
      const opcao = ((g?.data || g)?.donations || []).find((o) => o && o.id === optionId);
      if (!opcao || opcao.currency !== 'gold') throw new Error('só se doa em dólar');
      if (opcao.available === false || Number(opcao.usesToday) >= Number(opcao.dailyLimit)) throw new Error('essa doação já acabou hoje');
      return chamarComRitmo(c, 'guild.donate', { optionId: opcao.id });
    },
    /**
     * Fechar a vitrine "Pacotes especiais" (a janela `founder` do jogo), como o X dela faz. Só
     * fecha essa janela: nada é comprado e nenhuma outra é tocada. `logado` diz se o treinador já
     * entrou, para quem chama saber quando começou a abertura automática do login.
     */
    async 'janela.fecharPacotes'() {
      const ui = await obterStore(...JANELAS);
      if (!ui) return { logado: false, fechou: false };
      const logado = Boolean(ui.trainer);
      if (!(ui.windows || []).includes('founder')) return { logado, fechou: false };
      ui.closeWindow('founder');
      return { logado, fechou: true };
    },
    async 'cacada.estado'() {
      const h = await obterCacada();
      if (!h) throw new Error('o jogo ainda não carregou as caçadas');
      // `instance` é o lugar ESCOLHIDO (mapa e espécie), que o store guarda enquanto se caça.
      const i = h.instance;
      return {
        ativa: h.active === true,
        mapa: String(h.mapName || ''),
        viajando: h.travelling === true,
        lugar: i?.mapId && i?.speciesId ? { mapId: String(i.mapId), speciesId: String(i.speciesId) } : null,
      };
    },
    /** Aceita a partida da vez, e SÓ se for ranqueada, sem aposta: um duelo pode valer diamante. */
    async 'pvp.aceitar'({ matchId } = {}) {
      const c = await obterCliente();
      if (!c) throw new Error('o jogo ainda não terminou de carregar');
      const m = (await chamarComRitmo(c, 'pvp.state', {}))?.match;
      if (!m || m.id !== matchId || m.status !== 'accepting') throw new Error('essa partida já não espera resposta');
      if (m.mode !== 'ranked' || m.cup || Number(m.bet?.amount) > 0) throw new Error('só se aceita ranqueada');
      return chamarComRitmo(c, 'pvp.accept', { matchId: m.id });
    },
    /** Fecha o resultado e volta da arena na tela, como o botão do jogo, mas sem abrir a janela do PvP. */
    async 'pvp.fechar'({ matchId } = {}) {
      const c = await obterCliente();
      if (!c) throw new Error('o jogo ainda não terminou de carregar');
      await chamarComRitmo(c, 'pvp.ack', { matchId });
      const st = await obterStore(...PVP);
      if (st?.match?.id === matchId) await st.close();
      return { ok: true };
    },
    /** Leva o treinador, na tela, para a expedição em que ele já está inscrito. */
    async 'masmorra.entrar'() {
      const st = await obterStore(...MASMORRA);
      if (!st) throw new Error('o jogo ainda não carregou a masmorra');
      if (!st.inDungeon) await st.enterDungeon();
      return { ok: true };
    },
    /**
     * Cruzar, SÓ em dólar. Os itens vão vazios, e a prévia do próprio jogo tem de confirmar que nada
     * é consumido e que o preço cabe em `maximo`; prévia em formato desconhecido é recusa.
     */
    async 'creche.cruzar'({ firstId, secondId, dittoId, slot, maximo } = {}) {
      const c = await obterCliente();
      if (!c) throw new Error('o jogo ainda não terminou de carregar');
      const pedido = { firstId: String(firstId || ''), secondId: String(secondId || ''), dittoId: String(dittoId || ''), slot: Number(slot) || 0, knot: false, bracelet: '', everstoneParent: '', eggMoveParent: '' };
      if (!pedido.firstId || Boolean(pedido.secondId) === Boolean(pedido.dittoId)) throw new Error('falta dizer quais são os pais');
      const { quote, blocked } = (await chamarComRitmo(c, 'breeding.preview', pedido)) || {};
      if (blocked || !quote) throw new Error(String(blocked?.message || 'o jogo recusou este par'));
      if (!Array.isArray(quote.items) || quote.items.length) throw new Error('este cruzamento gastaria item');
      const custo = quote.gold_cost;
      if (typeof custo !== 'number' || !(custo >= 0)) throw new Error('o jogo não disse o preço');
      if (!(custo <= Number(maximo))) throw new Error(`custa ${custo} dólares, acima do limite`);
      await chamarComRitmo(c, 'breeding.breed', { ...pedido, key: crypto.randomUUID() });
      return { ok: true, custo };
    },
    /** Trava um Pokémon. Só trava: destravar fica com a pessoa, no jogo. */
    async 'pokemon.travar'(params) {
      const c = await obterCliente();
      if (!c) throw new Error('o jogo ainda não terminou de carregar');
      if (!params?.creatureId) throw new Error('falta dizer qual Pokémon travar');
      return chamarComRitmo(c, 'creature.lock', { creatureId: String(params.creatureId), locked: true });
    },
    /**
     * Entrar numa caçada. Medido em 14/12/2026:
     *
     *   - estando noutra caçada, `enter` troca direto — não é preciso sair antes. Sair antes é
     *     pior: a saída também conta para o tempo mínimo entre trocas;
     *   - quando recusa, o store devolve só `false`, e o MOTIVO aparece num aviso na tela. Foram
     *     dois: "Aguarde 11 s para trocar de caçada." e "Vença a Elite 4 da região anterior para
     *     caçar nesta região.". O primeiro passa sozinho; o segundo, não.
     *
     * Por isso o aviso é lido enquanto se espera a resposta, e volta como o erro — com `espera`
     * quando o jogo diz quantos segundos faltam. Sem isto, uma espera de 11 s virava "recusada" e a
     * Escada saltava de caçada em caçada até o tempo passar.
     */
    async 'cacada.entrar'(params) {
      const h = await obterCacada();
      if (!h) throw new Error('o jogo ainda não carregou as caçadas');
      if (!h.spots?.length && typeof h.loadSpots === 'function') await h.loadSpots();
      const spot = (h.spots || []).find((s) => s.mapId === params?.mapId && s.speciesId === params?.speciesId);
      if (!spot) throw new Error('essa caçada não está na lista do jogo');
      const avisos = [];
      const olho = new MutationObserver((mudancas) => {
        for (const m of mudancas)
          for (const n of m.addedNodes) {
            const t = String(n.textContent || '').trim();
            if (/Aguarde \d+ ?s|Vença|região|não pode|nível/i.test(t) && t.length < 200) avisos.push(t);
          }
      });
      olho.observe(document.body, { childList: true, subtree: true });
      try {
        const ok = await h.enter(spot);
        if (ok !== false) return { ok: true };
        await new Promise((r) => setTimeout(r, 600));
        const aviso = avisos.at(-1) || 'o jogo recusou a entrada';
        const espera = Number(aviso.match(/Aguarde (\d+) ?s/)?.[1]) || 0;
        throw Object.assign(new Error(aviso), { espera });
      } finally {
        olho.disconnect();
      }
    },
    async 'cacada.sair'() {
      const h = await obterCacada();
      if (!h) throw new Error('o jogo ainda não carregou as caçadas');
      if (!h.active) return { ok: true, jaFora: true };
      await h.leave();
      return { ok: true };
    },
  };

  /**
   * O que vai para o outro mundo tem de atravessar a fronteira inteiro: um objeto do jogo com
   * proxies do Svelte não atravessa, uma cópia em JSON atravessa.
   */
  const copia = (v) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));

  /**
   * O RITMO. O servidor do jogo novo limita POR MÉTODO e responde "muitos pedidos". Medido em
   * 14/12/2026, repetindo `hunt.status`: com 250 ms entre chamadas a 6ª falhou, com 400 ms a 8ª,
   * com 600 ms a 10ª — um balde de ~4 a 5 de rajada que enche ~1 por segundo. Alternando dois
   * métodos a 250 ms, as 12 passaram: o balde é de cada método.
   *
   * O balde é partilhado com o próprio jogo, que também chama `team.slots` e companhia. Por isso
   * aqui não se gasta a rajada: cada método tem uma fila, com `ESPACO` entre uma chamada e a
   * seguinte, e sobra a rajada para o jogo. Uma leitura igual a outra que já está a caminho não
   * sai de novo: espera a resposta da primeira.
   */
  const ESPACO = 1100;
  const TENTATIVAS = [1500, 3000, 6000];
  const LEITURA = /^(server|state|features|daily\.status|catalog|dex|pc|bonus|stamina|team\.slots|team\.presets$|hunt\.(list|info|status|species)|gym\.(overview|current|order|future)|shop\.prefs|events\.(overview|calendar)|rampage\.(info|state|log|team\.box|team\.recommend)|worldboss\.state|dailyTasks\.list|quests\.list|goals\.list|profession\.facility\.view|profession\.craft\.list|safari\.overview|awakening\.refineStatus|guild\.get|arq\.get|battlepass\.(passes|quests)|pvp\.(missions|state)$|gvg\.(home|war|guild\.entry|prep\.state)$|dungeon\.get$|journey\.status|breeding\.state|votewheel\.state|tower\.infinite\.state|casino\.get|awakening\.(config|preview|history))/;
  const filas = new Map();
  const aCaminho = new Map();
  const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const muitos = (e) => /muitos pedidos|too many|rate/i.test(String(e?.message || e));

  const naFila = (metodo, fazer) => {
    const anterior = filas.get(metodo) || Promise.resolve();
    const minha = anterior.then(fazer, fazer);
    // A próxima espera esta acabar E o espaço passar — dê certo ou errado.
    filas.set(
      metodo,
      minha.then(
        () => dorme(ESPACO),
        () => dorme(ESPACO),
      ),
    );
    return minha;
  };

  const chamarComRitmo = (c, metodo, params) => {
    const chave = LEITURA.test(metodo) ? `${metodo} ${JSON.stringify(params)}` : '';
    if (chave && aCaminho.has(chave)) return aCaminho.get(chave);
    const pedido = naFila(metodo, async () => {
      for (let i = 0; ; i += 1) {
        try {
          return await c.call(metodo, params);
        } catch (e) {
          if (!muitos(e) || i >= TENTATIVAS.length) throw e;
          await dorme(TENTATIVAS[i]);
        }
      }
    });
    if (chave) {
      aCaminho.set(chave, pedido);
      pedido.then(
        () => aCaminho.delete(chave),
        () => aCaminho.delete(chave),
      );
    }
    return pedido;
  };

  addEventListener(PEDIDO, async (evento) => {
    const { eco, metodo, params } = evento?.detail || {};
    const responder = (detalhe) => dispatchEvent(new CustomEvent(RESPOSTA, { detail: { eco, ...detalhe } }));
    const nome = String(metodo || '');
    if (Object.hasOwn(ACOES, nome)) {
      try {
        return responder({ ok: true, dados: copia(await ACOES[nome](params || {})) });
      } catch (e) {
        return responder({ erro: String(e?.message || e).slice(0, 300), espera: Number(e?.espera) || 0 });
      }
    }
    if (!PERMITIDOS.has(nome)) return responder({ erro: `a ponte não repassa "${nome}"` });
    const c = await obterCliente();
    if (!c) return responder({ erro: 'o jogo ainda não terminou de carregar', semCliente: true });
    try {
      const dados = await chamarComRitmo(c, nome, params && typeof params === 'object' ? params : {});
      responder({ ok: true, dados: copia(dados) });
    } catch (e) {
      responder({ erro: String(e?.message || e?.code || e).slice(0, 300) });
    }
  });

  const assinados = new Set();
  addEventListener(ASSINAR, async (evento) => {
    const nome = String(evento?.detail?.evento || '');
    if (!EVENTOS.has(nome) || assinados.has(nome)) return;
    assinados.add(nome);
    const c = await obterCliente();
    if (!c) {
      assinados.delete(nome);
      return;
    }
    c.on(nome, (dados) => {
      try {
        dispatchEvent(new CustomEvent(EVENTO, { detail: { evento: nome, dados: copia(dados) } }));
      } catch {
        // Um evento que não se deixa copiar não pode derrubar o ouvinte do jogo.
      }
    });
  });

  // A marca vai DEPOIS dos ouvintes: antes deles, ela mentiria.
  document.documentElement.dataset.lioncodeJogo = 'pronto';
  obterCliente();
})();
