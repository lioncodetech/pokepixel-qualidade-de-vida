// PvP, Guilda e Cruzamento, com o jogo de mentira de `mundo.mjs`, e as travas da ponte de verdade.
//
// Rode com: node --test testes/*.test.mjs

import assert from 'node:assert/strict';
import test from 'node:test';
import { abrir, assentar, ler, mundo } from './mundo.mjs';

const puro = (arquivo) => {
  const m = { exports: {} };
  new Function('module', 'PPX', 'globalThis', ler(arquivo))(m, undefined, {});
  return m.exports;
};
const { validar } = puro('rodadas.js');
const { ranqueada, motivoParaNao } = puro('pvp.js');
const { proximoTrio, proximoAtaque, planoMasmorra } = puro('guilda.js');
const { escolherPar, livres } = puro('cruzamento.js');

const SEIS = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, i) => ({ id, speciesId: `s${id}`, level: 40 + i, hp: 10 }));

/** Abre a ferramenta com as esperas instantâneas e o relógio andando a cada uma. */
const ferramenta = (arquivo, chave, cfg, respostas) => {
  const m = mundo({ equipe: SEIS });
  let agora = 1e12;
  const relogio = class extends Date {
    static now() {
      return agora;
    }
  };
  m.Date = relogio;
  m.chamadas = [];
  m.guardado[chave] = cfg;
  m.PPX.timesGuardados = () => m.times || [];
  m.PPX.times = { usar: async (t) => m.passos.push(`time ${t.nome || t}`) };
  Object.assign(m.respostas, {
    'gym.current': () => ({ battle: null }),
    'state.sync': () => ({ trainer: { id: 'eu', gold: m.ouro ?? 0 } }),
    'cacada.sair': () => ((m.ativa = false), m.passos.push('sair da caçada')),
    ...respostas(m),
  });
  const chamar = m.PPX.jogo.chamar;
  m.PPX.jogo.chamar = (nome, p) => (m.chamadas.push(nome), chamar(nome, p));
  new Function('globalThis', 'setTimeout', 'Date', ler('rodadas.js'))(
    { PPX: m.PPX },
    (fn, ms) => ((agora += ms), setImmediate(fn)),
    relogio,
  );
  // O painel da mentira devolve sempre `undefined` em `matches`; aqui só se clica em "agora".
  const { el } = abrir(m, arquivo);
  const vezes = (nome) => m.chamadas.filter((x) => x === nome).length;
  return { m, vezes, agora: async () => (el('[data-agora]').ouvintes.click(), assentar(), new Promise((ok) => setTimeout(ok, 60))) };
};

test('campos: valor torto vira o padrão, e fora da faixa fica na beira', () => {
  const n = { tipo: 'numero', padrao: 3, min: 1, max: 20 };
  assert.deepEqual([undefined, '', 'x', 0, 99, '7'].map((v) => validar(n, v)), [3, 3, 3, 1, 20, 7]);
  assert.equal(validar({ tipo: 'sim', padrao: true }, undefined), true);
  assert.equal(validar({ tipo: 'sim', padrao: true }, 'sim'), false);
});

// ----------------------------------------------------------------- PvP

test('PvP: só ranqueada, sem aposta, com a arena aberta e seis Pokémon', () => {
  assert.equal(ranqueada({ mode: 'ranked' }), true);
  for (const m of [null, { mode: 'duel' }, { mode: 'ranked', cup: {} }, { mode: 'ranked', guildWar: {} }, { mode: 'ranked', bet: { amount: 5 } }, {}])
    assert.equal(ranqueada(m), false, JSON.stringify(m));
  assert.equal(motivoParaNao({ arena: { open: true } }, 6), '');
  assert.ok(motivoParaNao({ arena: { open: false } }, 6));
  assert.ok(motivoParaNao({}, 6));
  assert.ok(motivoParaNao({ arena: { open: true } }, 5));
  assert.ok(motivoParaNao({ arena: { open: true }, match: { status: 'fighting' } }, 6));
});

/** Uma Arena: `resultados` diz se cada partida é vencida; `mode` é o que chega na fila. */
const arena = ({ resultados = [], mode = 'ranked', vazia = false } = {}) => (m) => {
  m.pvp = { arena: { open: true }, queue: null, match: null };
  const passar = { accepting: 'accepting', countdown: 'countdown', fighting: 'completed' };
  let n = 0;
  return {
    'pvp.state': () => {
      const x = m.pvp.match;
      if (m.pvp.queue && !vazia) {
        m.pvp.queue = null;
        m.pvp.match = { id: `p${(n += 1)}`, mode, status: 'accepting', player: { team: SEIS } };
      } else if (x) {
        x.status = passar[x.status] || x.status;
        if (x.status === 'completed') x.result = { won: resultados[n - 1] === true };
      }
      return structuredClone(m.pvp);
    },
    'pvp.queue': () => (m.pvp.queue = { since: 1 }),
    'pvp.cancel': () => (m.pvp.queue = null),
    'pvp.aceitar': () => (m.pvp.match.status = 'countdown'),
    'pvp.ready': ({ ids }) => (assert.equal(ids.length, 6), (m.pvp.match.status = 'fighting')),
    'pvp.fechar': () => (m.pvp.match = null),
  };
};

test('PvP: joga as partidas pedidas com o time, sem sair da caçada, e devolve a equipe', async () => {
  const f = ferramenta('pvp.js', 'lioncode:pvp:v1', { partidas: 2, time: 'T' }, arena({ resultados: [true, false] }));
  f.m.times = [{ nome: 'T', ids: SEIS.map((c) => c.id) }];
  await f.agora();
  assert.match(f.m.disse, /1 vitória\(s\), 1 derrota\(s\)/);
  assert.equal(f.vezes('pvp.fechar'), 2);
  assert.deepEqual(f.m.passos, ['time T', 'time o time de antes']);
  assert.equal(f.m.ativa, true);
});

test('PvP: para nas derrotas seguidas', async () => {
  const f = ferramenta('pvp.js', 'lioncode:pvp:v1', { partidas: 9, derrotas: 2 }, arena());
  await f.agora();
  assert.equal(f.vezes('pvp.queue'), 2);
  assert.match(f.m.disse, /2 derrota\(s\) seguida/);
});

test('PvP: ninguém na fila, sai dela; duelo não é aceito', async () => {
  const f = ferramenta('pvp.js', 'lioncode:pvp:v1', {}, arena({ vazia: true }));
  await f.agora();
  assert.match(f.m.disse, /ninguém apareceu/);
  assert.equal(f.m.pvp.queue, null);
  const g = ferramenta('pvp.js', 'lioncode:pvp:v1', {}, arena({ mode: 'duel' }));
  await g.agora();
  assert.equal(g.vezes('pvp.aceitar'), 0);
  assert.match(g.m.disse, /não é ranqueada/);
});

// ----------------------------------------------------------------- Guerra

const mons = SEIS.map(({ id }) => ({ id }));

test('Guerra: a defesa segue a sugestão, não repete Pokémon e para em dois ginásios', () => {
  const g = (gym, owners = [], slots = []) => ({ gym, owners, slots });
  const prep = { phase: 'preparation', status: 'paired', titulares: [{ trainerId: 'eu', mons }], suggestions: [], gyms: [g(1, ['x']), g(2), g(3, ['x', 'y'])] };
  assert.deepEqual(proximoTrio(prep, 'eu'), { gym: 2, creatureIds: ['a', 'b', 'c'] });
  assert.deepEqual(proximoTrio({ ...prep, suggestions: [{ trainerId: 'eu', gym: 1, creatureIds: ['d', 'e', 'f'] }] }, 'eu'), { gym: 1, creatureIds: ['d', 'e', 'f'] });
  const meu = g(2, ['eu'], ['a', 'b', 'c'].map((id) => ({ trainerId: 'eu', mon: { id } })));
  assert.deepEqual(proximoTrio({ ...prep, gyms: [g(1, ['x']), meu] }, 'eu'), { gym: 1, creatureIds: ['d', 'e', 'f'] });
  assert.equal(proximoTrio({ ...prep, gyms: [g(1, ['eu']), meu, g(4)] }, 'eu'), null);
  assert.equal(proximoTrio(prep, 'outro'), null);
  assert.equal(proximoTrio({ ...prep, phase: 'attacks' }, 'eu'), null);
  assert.equal(proximoTrio(null, 'eu'), null);
});

test('Guerra: ataca onde há mais estrelas por ganhar e nunca duas vezes o mesmo', () => {
  const war = { phase: 'attacks', status: 'frozen', titular: true, attacksLeft: 2, theirGyms: [{ gym: 1, bestStars: 3 }, { gym: 2, bestStars: 1 }, { gym: 3, bestStars: 0, live: true }, { gym: 4, bestStars: 0 }], myAttempts: [] };
  assert.equal(proximoAtaque(war).gym, 4);
  assert.equal(proximoAtaque({ ...war, myAttempts: [{ gym: 4, status: 'confirmed' }] }).gym, 3);
  assert.equal(proximoAtaque({ ...war, myAttempts: [{ gym: 4, status: 'returned' }] }).gym, 4);
  for (const r of [{ attacksLeft: 0 }, { titular: false }, { paused: true }, { phase: 'grace' }]) assert.ok(proximoAtaque({ ...war, ...r }).motivo);
  assert.ok(proximoAtaque(null).motivo);
});

const inscricao = (e) => (m) => {
  m.entry = { guildId: 'g', enrolled: true, meRegistered: false, canEnroll: false, ...e };
  return {
    'gvg.home': () => ({ enabled: true, phase: 'registration' }),
    'gvg.guild.entry': () => ({ entry: { ...m.entry } }),
    'gvg.guild.enroll': () => (m.entry.enrolled = true),
    'gvg.register': ({ creatureIds }) => (assert.equal(creatureIds.length, 6), (m.entry.meRegistered = true)),
  };
};

test('Guerra: inscreve o time uma vez; a guilda, só se a pessoa marcou', async () => {
  const f = ferramenta('guilda.js', 'lioncode:guilda:v1', { guerra: true }, inscricao());
  await f.agora();
  await f.agora();
  assert.equal(f.vezes('gvg.register'), 1);
  assert.match(f.m.disse, /já está inscrito/);
  const lider = { enrolled: false, canEnroll: true };
  const g = ferramenta('guilda.js', 'lioncode:guilda:v1', { guerra: true }, inscricao(lider));
  await g.agora();
  assert.equal(g.vezes('gvg.guild.enroll') + g.vezes('gvg.register'), 0);
  const h = ferramenta('guilda.js', 'lioncode:guilda:v1', { guerra: true, inscreverGuilda: true }, inscricao(lider));
  await h.agora();
  assert.match(h.m.disse, /time inscrito/);
});

test('Guerra: faz os dois ataques e leva cada luta até o fim', async () => {
  const f = ferramenta('guilda.js', 'lioncode:guilda:v1', { guerra: true }, (m) => {
    m.war = { phase: 'attacks', status: 'frozen', titular: true, attacksLeft: 2, theirGyms: [{ gym: 1 }, { gym: 2 }, { gym: 3 }], myAttempts: [] };
    return {
      ...arena({ resultados: [] })(m),
      'gvg.home': () => ({ enabled: true, phase: 'attacks' }),
      'gvg.war': () => ({ war: structuredClone(m.war) }),
      'gvg.attack': ({ gym, requestId }) => {
        assert.ok(requestId);
        m.war.attacksLeft -= 1;
        m.war.myAttempts.push({ gym, status: 'confirmed' });
        m.pvp.match = { id: `g${gym}`, mode: 'ranked', guildWar: {}, status: 'countdown', player: { team: SEIS } };
      },
    };
  });
  await f.agora();
  assert.equal(f.vezes('gvg.attack'), 2);
  assert.equal(f.vezes('pvp.fechar'), 2);
  assert.match(f.m.disse, /ginásio 1: derrota, ginásio 2: derrota/);
});

// ----------------------------------------------------------------- Masmorra

test('Masmorra: o plano', () => {
  const d = (run) => ({ rules: { waves: { maxParticipants: 2 } }, run });
  const eu = { trainerId: 'eu' };
  const x = { trainerId: 'x' };
  assert.equal(planoMasmorra(d(null), 'eu').fazer, 'entrar');
  assert.equal(planoMasmorra(d({ status: 'lobby', participants: [x] }), 'eu').fazer, 'entrar');
  assert.ok(planoMasmorra(d({ status: 'lobby', participants: [x, x] }), 'eu').motivo);
  assert.equal(planoMasmorra(d({ status: 'lobby', participants: [eu] }), 'eu').fazer, 'esperar');
  assert.equal(planoMasmorra(d({ status: 'running', participants: [eu] }), 'eu').fazer, 'seguir');
  assert.ok(planoMasmorra(d({ status: 'running', participants: [x] }), 'eu').motivo);
  assert.equal(planoMasmorra(d({ status: 'defeated', participants: [eu] }), 'eu').fazer, 'fechar');
  assert.ok(planoMasmorra(d(null), undefined).motivo);
});

const expedicao = ({ canStart = false, comecaSozinha = false } = {}) => (m) => {
  m.run = null;
  return {
    'dungeon.get': () => {
      if (m.run?.status === 'running' && (m.run.floor += 1) > 4) m.run.status = 'defeated';
      if (m.run?.status === 'lobby' && comecaSozinha) m.run = { ...m.run, status: 'running' };
      return { rules: { maxParticipants: 9 }, canStart, run: m.run && { ...m.run } };
    },
    'dungeon.join': ({ creatureId }) => {
      m.passos.push(`entrar com ${creatureId}`);
      m.run = { status: 'lobby', floor: 1, participants: [{ trainerId: 'eu' }, { trainerId: 'x' }] };
    },
    'dungeon.start': () => (m.run.status = 'running'),
    'dungeon.leave': () => (assert.notEqual(m.run.status, 'running', 'nunca larga uma expedição viva'), (m.run = null)),
    'masmorra.entrar': () => m.passos.push('masmorra'),
  };
};

test('Masmorra: vai com o mais forte, só então larga a caçada, e volta no fim', async () => {
  const f = ferramenta('guilda.js', 'lioncode:guilda:v1', { masmorra: true }, expedicao({ comecaSozinha: true }));
  await f.agora();
  assert.deepEqual(f.m.passos, ['entrar com f', 'sair da caçada', 'masmorra', 'caçar onix']);
  assert.match(f.m.disse, /foi até o andar/);
});

test('Masmorra: ninguém iniciou, sai da sala sem largar a caçada; quem lidera inicia se marcou', async () => {
  const f = ferramenta('guilda.js', 'lioncode:guilda:v1', { masmorra: true }, expedicao({ canStart: true }));
  await f.agora();
  assert.equal(f.vezes('dungeon.start'), 0);
  assert.equal(f.m.run, null);
  assert.deepEqual(f.m.entrou, []);
  assert.match(f.m.disse, /ninguém iniciou/);
  const g = ferramenta('guilda.js', 'lioncode:guilda:v1', { masmorra: true, iniciar: true, minimo: 2 }, expedicao({ canStart: true }));
  await g.agora();
  assert.equal(g.vezes('dungeon.start'), 1);
  assert.deepEqual(g.m.entrou, ['onix']);
});

// ----------------------------------------------------------------- Cruzamento

const pai = (id, gender, iv, resto = {}, p = {}) => ({ creature: { id, speciesId: 'eevee', gender, ivs: { hp: iv }, fertility: 2, quality: 'comum', ...resto }, groups: ['campo'], genderless: false, blocked: null, ...p });
const REGRA = { mesma: true, ditto: true, travados: false, raros: false };

test('Cruzamento: o par de maior IV, e quem fica protegido', () => {
  const st = (parents, dittos = []) => ({ now: 100, parents, dittos });
  const base = [pai('f1', 'f', 5), pai('f2', 'f', 9), pai('m1', 'm', 3), pai('m2', 'm', 8)];
  assert.deepEqual(escolherPar(st(base), REGRA), { firstId: 'f2', secondId: 'm2', dittoId: '', nomes: 'eevee + eevee' });
  assert.equal(escolherPar(st(base), REGRA, new Set(['f2'])).firstId, 'f1');
  for (const r of [{ shiny: true }, { locked: true }, { starter: true }, { fertility: 0 }, { fertility: undefined }, { quality: 'epico' }, { quality: undefined }])
    assert.equal(escolherPar(st([pai('f', 'f', 9, r), pai('m', 'm', 9)]), REGRA), null, JSON.stringify(r));
  assert.ok(escolherPar(st([pai('f', 'f', 9, { quality: 'epico', locked: true }), pai('m', 'm', 9)]), { ...REGRA, raros: true, travados: true }));
  assert.equal(escolherPar(st([pai('f', 'f', 9, {}, { blocked: 'PARENT_BUSY' }), pai('m', 'm', 9)]), REGRA), null);
  assert.equal(escolherPar(st([pai('f', 'f', 9), pai('g', 'f', 9)]), REGRA), null, 'mesmo sexo');
  assert.equal(escolherPar(st([pai('f', 'f', 9), pai('m', 'm', 9, {}, { groups: ['agua'] })]), REGRA), null, 'grupo diferente');
  const outra = [pai('f', 'f', 9), pai('m', 'm', 9, { speciesId: 'vulpix' })];
  assert.equal(escolherPar(st(outra), REGRA), null);
  assert.ok(escolherPar(st(outra), { ...REGRA, mesma: false }));
  assert.equal(escolherPar(st(base, [{ id: 'd', readyAt: 90, ivs: {} }]), REGRA).dittoId, 'd');
  assert.equal(escolherPar(st(base, [{ id: 'd', readyAt: 101, ivs: {} }]), REGRA).dittoId, '');
  assert.deepEqual(livres({ slots: [{ slot: 1, access: 'open', eggId: 'x' }, { slot: 2, access: 'open' }, { slot: 3, access: 'vip_needed' }] }), [2]);
});

test('Cruzamento: respeita a reserva de dólares e as chocadeiras', async () => {
  const creche = (m) => {
    m.slots = [{ slot: 1, access: 'open', eggId: null }, { slot: 2, access: 'locked', eggId: null }];
    return {
      'breeding.state': () => ({ now: 1, slots: m.slots, dittos: [], parents: [pai('femea', 'f', 9), pai('macho', 'm', 9)] }),
      'creche.cruzar': (p) => {
        m.pedido = p;
        m.slots[0].eggId = 'ovo';
        return { ok: true, custo: 10000 };
      },
    };
  };
  const f = ferramenta('cruzamento.js', 'lioncode:cruzamento:v1', { vezes: 3, reserva: 5000 }, creche);
  f.m.ouro = 12000;
  await f.agora();
  assert.equal(f.m.pedido.maximo, 7000);
  assert.equal(f.m.pedido.slot, 1);
  assert.equal(f.vezes('creche.cruzar'), 1);
  assert.match(f.m.disse, /nenhuma chocadeira livre/);
  const g = ferramenta('cruzamento.js', 'lioncode:cruzamento:v1', { reserva: 50000 }, creche);
  g.m.ouro = 12000;
  await g.agora();
  assert.equal(g.vezes('creche.cruzar'), 0);
  assert.match(g.m.disse, /reserva/);
});

// ----------------------------------------------------------------- as travas da ponte, executadas

/** As ações da ponte, tiradas do arquivo de verdade, com um servidor de mentira. */
const ponte = (respostas) => {
  const fonte = ler('jogo-main.js');
  const acoes = fonte.slice(fonte.indexOf('const ACOES = {'), fonte.indexOf('\n  };', fonte.indexOf('const ACOES = {')) + 5);
  const idas = [];
  const chamar = async (_c, nome, p) => (idas.push([nome, p]), respostas[nome]?.(p));
  const ACOES = new Function('obterCliente', 'chamarComRitmo', 'obterStore', 'PVP', 'crypto', `${acoes}\nreturn ACOES;`)(async () => ({}), chamar, async () => null, [], globalThis.crypto);
  return { ACOES, idas, foi: (n) => idas.filter(([x]) => x === n).map(([, p]) => p) };
};

test('ponte: cruzar só passa sem item e dentro do preço', async () => {
  const pedido = { firstId: 'f', secondId: 'm', slot: 1, maximo: 10000 };
  const com = (previa) => ponte({ 'breeding.preview': () => previa });
  const bom = com({ quote: { gold_cost: 10000, items: [] }, blocked: null });
  assert.deepEqual(await bom.ACOES['creche.cruzar']({ ...pedido, knot: true, bracelet: 'hp', everstoneParent: 'first' }), { ok: true, custo: 10000 });
  const [foi] = bom.foi('breeding.breed');
  assert.deepEqual([foi.knot, foi.bracelet, foi.everstoneParent, foi.eggMoveParent], [false, '', '', '']);
  for (const previa of [
    null,
    { quote: null },
    { quote: { gold_cost: 1, items: ['nursery_destiny_knot'] } },
    { quote: { gold_cost: 1 } },
    { quote: { items: [] } },
    { quote: { gold_cost: 10001, items: [] } },
    { quote: { gold_cost: 1, items: [] }, blocked: { code: 'X' } },
  ]) {
    const p = com(previa);
    await assert.rejects(p.ACOES['creche.cruzar'](pedido), JSON.stringify(previa));
    assert.equal(p.foi('breeding.breed').length, 0);
  }
  const p = com({ quote: { gold_cost: 1, items: [] } });
  await assert.rejects(p.ACOES['creche.cruzar']({ ...pedido, maximo: undefined }));
  await assert.rejects(p.ACOES['creche.cruzar']({ ...pedido, dittoId: 'd' }));
  assert.equal(p.foi('breeding.breed').length, 0);
});

test('ponte: aceitar partida só se for ranqueada sem aposta', async () => {
  const com = (match) => ponte({ 'pvp.state': () => ({ match: { id: 'p', status: 'accepting', ...match } }) });
  const bom = com({ mode: 'ranked' });
  await bom.ACOES['pvp.aceitar']({ matchId: 'p' });
  assert.equal(bom.foi('pvp.accept').length, 1);
  for (const m of [{ mode: 'duel' }, { mode: 'ranked', bet: { amount: 10 } }, { mode: 'ranked', cup: {} }, { mode: 'ranked', id: 'outra' }]) {
    const p = com(m);
    await assert.rejects(p.ACOES['pvp.aceitar']({ matchId: 'p' }), JSON.stringify(m));
    assert.equal(p.foi('pvp.accept').length, 0);
  }
});
