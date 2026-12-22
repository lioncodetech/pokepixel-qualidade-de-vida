// Elite 4 e Torre, e os resgates novos do Eventos, com o jogo de mentira de `mundo.mjs`.
//
// Rode com: node --test testes/*.test.mjs

import assert from 'node:assert/strict';
import test from 'node:test';
import { abrir, assentar, ler, mundo } from './mundo.mjs';

const carregar = (arquivo) => {
  const m = { exports: {} };
  new Function('module', 'PPX', ler(arquivo))(m, undefined);
  return m.exports;
};
const { planoLiga, planoTorre, andaresValidos } = carregar('batalhas.js');
const eventos = carregar('eventos.js');

/** Um jogo com Elite 4 e Torre: `vitorias` é quantas lutas se vencem antes da primeira derrota. */
const comLutas = (cfg, { vitorias = 99, freeUsed = 0, freeTotal = 3, liga = 'ready', freeAttempt = true } = {}) => {
  const m = mundo();
  m.guardado['lioncode:batalhas:v1'] = cfg;
  m.liga = { state: liga, unlocked: true, freeAttempt, nextCost: 5000, runPosition: 1 };
  m.torre = { enabled: true, battleOpen: false, attempt: null, attempts: { freeUsed, freeTotal, extraPurchased: 1, left: 1 } };
  m.lutas = [];
  let restam = vitorias;
  const lutar = (onde, vencer, perder) => {
    assert.equal(m.ativa, false, 'saiu da caçada antes de lutar');
    m.lutas.push(onde);
    if (restam > 0) vencer();
    else perder();
    restam -= 1;
    return { battle: { id: `b${m.lutas.length}`, status: 'preparing' } };
  };
  const membro = () =>
    lutar(
      `liga ${m.liga.runPosition}`,
      () => (m.liga = m.liga.runPosition >= 5 ? { ...m.liga, state: 'weekly_won' } : { ...m.liga, state: 'active', runPosition: m.liga.runPosition + 1 }),
      () => (m.liga = { ...m.liga, state: 'retry_pending', freeAttempt: false }),
    );
  Object.assign(m.respostas, {
    'features.get': () => ({ features: { 'gym.kanto': true, 'gym.johto': true } }),
    'gym.overview': ({ region }) => ({ overview: { enabled: true, regions: { kanto: true, johto: false }, league: region === 'kanto' ? m.liga : null } }),
    'gym.current': () => ({ battle: m.emLuta || null }),
    'gym.ready': ({ battleId }) => ({ battle: { id: battleId, status: 'completed' } }),
    'gym.ack': ({ battleId }) => m.passos.push(`ack ${battleId}`),
    'league.start': membro,
    'league.next': membro,
    'tower.infinite.state': () => ({ tower: m.torre }),
    'tower.infinite.start': () => (m.torre = { ...m.torre, attempt: { floor: 0 } }),
    'tower.infinite.challenge': () =>
      lutar(
        `andar ${m.torre.attempt.floor + 1}`,
        () => (m.torre = { ...m.torre, attempt: { floor: m.torre.attempt.floor + 1 } }),
        () => (m.torre = { ...m.torre, attempt: null, attempts: { ...m.torre.attempts, freeUsed: m.torre.attempts.freeUsed + 1 } }),
      ),
    'cacada.sair': () => (m.ativa = false),
  });
  const { el } = abrir(m, 'batalhas.js');
  return { m, lutar: async () => (el('[data-agora]').ouvintes.click(), assentar()) };
};

test('Elite 4: só começa com a tentativa grátis', () => {
  const o = (league, resto = {}) => ({ enabled: true, league: { unlocked: true, freeAttempt: true, state: 'ready', ...league }, ...resto });
  assert.equal(planoLiga(o({}), 'casual').fazer, 'comecar');
  assert.equal(planoLiga(o({ state: 'active', freeAttempt: false }), 'casual').fazer, 'continuar');
  for (const [league, resto] of [
    [{ freeAttempt: false }],
    [{ freeAttempt: undefined }],
    [{ state: 'retry_pending' }],
    [{ state: 'weekly_won' }],
    [{ state: 'collecting', unlocked: false }],
    [{ state: 'novidade' }],
    [{}, { locked: true }],
    [{}, { leagueOpensAt: 5 }],
    [{ unlockedDifficulties: { casual: false } }],
  ])
    assert.ok(planoLiga(o(league, resto), 'casual').motivo, JSON.stringify([league, resto]));
  const nemesis = o({ v3: { nemesisBlocked: ['a'] } });
  assert.ok(planoLiga(nemesis, 'nightmare').motivo);
  assert.equal(planoLiga(nemesis, 'nightmare', { semTime: true }).fazer, 'comecar');
  assert.ok(planoLiga(null, 'casual').motivo);
});

test('Torre: sem tentativa grátis não sobe, nem com uma comprada sobrando', () => {
  const t = (r) => ({ enabled: true, attempts: { freeUsed: 0, freeTotal: 3, left: 3 }, ...r });
  assert.deepEqual(planoTorre(t()), { fazer: 'comecar', andar: 1 });
  assert.deepEqual(planoTorre(t({ attempt: { floor: 7 } })), { fazer: 'subir', andar: 8 });
  assert.ok(planoTorre(t({ attempt: { floor: 7 }, attempts: { freeUsed: 3, freeTotal: 3, left: 1 } })).motivo);
  assert.ok(planoTorre(t({ attempts: {} })).motivo, 'formato desconhecido não luta');
  assert.ok(planoTorre(t({ battleOpen: true })).motivo);
  assert.ok(planoTorre({ enabled: false }).motivo);
  assert.deepEqual([andaresValidos('x'), andaresValidos(0), andaresValidos(500), andaresValidos('7')], [10, 10, 100, 7]);
});

test('Elite 4: vence os cinco, fecha cada luta e volta para a caçada', async () => {
  const { m, lutar } = comLutas({ liga: true });
  await lutar();
  assert.deepEqual(m.lutas, ['liga 1', 'liga 2', 'liga 3', 'liga 4', 'liga 5']);
  assert.equal(m.passos.filter((p) => p.startsWith('ack')).length, 5);
  assert.match(m.disse, /vencida/);
  assert.deepEqual(m.entrou, ['onix']);
});

test('Elite 4: perdeu, parou; e a segunda rodada não tenta de novo', async () => {
  const { m, lutar } = comLutas({ liga: true }, { vitorias: 1 });
  await lutar();
  assert.deepEqual(m.lutas, ['liga 1', 'liga 2']);
  assert.match(m.disse, /perdeu/);
  assert.deepEqual(m.entrou, ['onix']);
  await lutar();
  assert.equal(m.lutas.length, 2);
  assert.match(m.disse, /grátis da semana acabou/);
  assert.equal(m.ativa, true, 'sem nada a fazer, nem sai da caçada');
});

test('Torre: sobe os andares pedidos, e a rodada seguinte continua de onde parou', async () => {
  const { m, lutar } = comLutas({ torre: true, andares: 2 });
  await lutar();
  await lutar();
  assert.deepEqual(m.lutas, ['andar 1', 'andar 2', 'andar 3', 'andar 4']);
  assert.deepEqual(m.entrou, ['onix', 'onix']);
});

test('Torre: uma derrota encerra a rodada', async () => {
  const { m, lutar } = comLutas({ torre: true, andares: 10 }, { vitorias: 2 });
  await lutar();
  assert.deepEqual(m.lutas, ['andar 1', 'andar 2', 'andar 3']);
  assert.equal(m.torre.attempts.freeUsed, 1);
  assert.match(m.disse, /perdeu no 3º/);
});

test('não começa por cima de uma luta nem no Safari', async () => {
  const { m, lutar } = comLutas({ liga: true, torre: true });
  m.emLuta = { id: 'dele', status: 'fighting' };
  await lutar();
  assert.match(m.disse, /luta em andamento/);
  m.emLuta = null;
  m.onde = 'session';
  await lutar();
  assert.match(m.disse, /Safari/);
  assert.deepEqual(m.lutas, []);
});

test('a ponte não deixa passar o que paga', () => {
  const ponte = ler('jogo-main.js');
  const lista = ponte.slice(ponte.indexOf('const PERMITIDOS'), ponte.indexOf(']);', ponte.indexOf('const PERMITIDOS')));
  for (const proibido of ['league.retry', 'tower.infinite.buyExtra', 'tower.infinite.buyPass', 'battlepass.buyPremium', 'breeding.buy', 'breeding.breed', 'breeding.boostEgg', 'tcg.buy', 'creature.lock', 'pvp.accept', 'pvp.duel', 'pvp.forfeit', 'gvg.shop.buy', 'gvg.withdraw', 'dungeon.call', 'dungeon.use'])
    assert.ok(!lista.includes(`    '${proibido}',`), proibido);
});

// ----------------------------------------------------------------- resgates novos do Eventos

const comResgates = (ids, respostas) => {
  const m = mundo();
  m.guardado['lioncode:eventos:v2'] = { agendas: Object.fromEntries(ids.map((id) => [id, { ligado: true }])) };
  m.pedidos = [];
  for (const [nome, r] of Object.entries(respostas))
    m.respostas[nome] = (p) => {
      m.pedidos.push([nome, p]);
      return typeof r === 'function' ? r(p) : r;
    };
  const { el } = abrir(m, 'eventos.js');
  m.fez = (nome) => m.pedidos.filter(([n]) => n === nome).map(([, p]) => p);
  return { m, resgatar: async () => (el('[data-agora]').ouvintes.click(), assentar()) };
};

test('Passe e PvP: resgata só onde há algo pronto', async () => {
  const { m, resgatar } = comResgates(['passe'], {
    'battlepass.passes': { passes: [{ season: { id: 'p1' }, tiers: [{ free_claimable: true }] }, { season: { id: 'p2' }, tiers: [{ free_claimable: false }] }] },
    'battlepass.quests': { data: [] },
    'battlepass.claimAll': { claimed: 3 },
    'pvp.missions': { missions: [{ id: 'x', completed: true, claimed: true }] },
    'pvp.missionClaimAll': { claimed: 1 },
  });
  await resgatar();
  assert.deepEqual(m.fez('battlepass.claimAll'), [{ pass_id: 'p1' }]);
  assert.deepEqual(m.fez('pvp.missionClaimAll'), []);
  assert.match(m.disse, /3 recompensa/);
});

test('Ovos: recolhe só o pronto e trava o filhote', async () => {
  const respostas = {
    'breeding.state': { now: 100, slots: [{ eggId: 'a', readyAt: 90 }, { eggId: 'b', readyAt: 110 }, { eggId: null, readyAt: 1 }] },
    'breeding.collect': { creature: { id: 'bebe', speciesId: 'pichu' } },
    'pokemon.travar': {},
  };
  const { m, resgatar } = comResgates(['ovos'], respostas);
  await resgatar();
  assert.deepEqual(m.fez('breeding.collect'), [{ eggId: 'a' }]);
  assert.deepEqual(m.fez('pokemon.travar'), [{ creatureId: 'bebe' }]);

  const falha = comResgates(['ovos'], { ...respostas, 'pokemon.travar': () => { throw new Error('caiu'); } });
  await falha.resgatar();
  assert.match(falha.m.disse, /não ficou travado/);
});

test('Pacotes: só a pilha inteira presa à conta, e com teto por rodada', async () => {
  const P = (itemId, qty, untradable, locked) => ({ itemId, qty, untradable, locked });
  const presos = eventos.pacotesPresos([P('tcg_pack_base', 2, 2), P('tcg_pack_base_loja', 3, 1), P('tcg_pack_jungle', 1), P('tcg_pack_fossil', 1, 1, true), P('potion', 5, 5)]);
  assert.deepEqual(presos, [{ itemId: 'tcg_pack_base', qty: 2 }]);
  const { m, resgatar } = comResgates(['pacotes'], { 'state.sync': { inventory: [P('tcg_pack_base', 50, 50)] }, 'tcg.open': {} });
  await resgatar();
  assert.equal(m.fez('tcg.open').length, eventos.POR_RODADA);
  assert.equal(new Set(m.fez('tcg.open').map((p) => p.idempotency_key)).size, eventos.POR_RODADA);
});

test('Votos e Jornada, e um resgate que falha não leva os outros', async () => {
  const { m, resgatar } = comResgates(['guilda', 'novatos', 'votos'], {
    'guild.get': () => { throw new Error('guilda fora do ar'); },
    'journey.status': { enrolled: true, can_claim: true, next_day: 3 },
    'state.sync': { trainer: { id: 'T' } },
    'journey.claim': {},
    'votewheel.state': { wheels: [{ id: 'topidle', tickets: 2 }, { id: 'premium', tickets: 0 }] },
    'votewheel.spin': {},
  });
  await resgatar();
  assert.deepEqual(m.fez('journey.claim'), [{ day: 3, key: 'journey:T:3' }]);
  assert.equal(m.fez('votewheel.spin').length, 2);
  assert.match(m.disse, /Feito: .*Não consegui: Missões da guilda: guilda fora do ar/);
  assert.equal(eventos.diaDaJornada({ enrolled: true, can_claim: true, expired: true, next_day: 3 }), 0);
  assert.equal(eventos.migrar({ tarefas: true }).agendas.votos.ligado, false, 'as linhas novas nascem desligadas');
});
