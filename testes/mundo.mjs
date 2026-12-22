// Um jogo de mentira para correr as ferramentas inteiras nos testes, com o `lugares.js` verdadeiro.

import { readFileSync } from 'node:fs';

export const ler = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
export const assentar = () => new Promise((ok) => setTimeout(ok, 15));
const SPOTS = [
  { mapId: 'pedra', mapName: 'Pedra II', speciesId: 'omanyte', minLevel: 35, maxLevel: 35 },
  { mapId: 'pedra', mapName: 'Pedra II', speciesId: 'onix', minLevel: 37, maxLevel: 37 },
];

/** Um jogo de mentira com o `lugares.js` verdadeiro por cima. */
export const mundo = ({ spots = SPOTS, equipe = [{ id: 'a', speciesId: 'x', level: 40 }], caixa = [] } = {}) => {
  const m = { equipe, caixa, ativo: equipe[0]?.id, vendidos: [], passos: [], noLugar: { mapId: 'pedra', speciesId: 'onix' }, ativa: true, raid: null, onde: 'team', entrou: [], recusar: '' };
  const respostas = {
    'hunt.list': () => ({ spots, regions: {} }),
    'hunt.status': () => ({ speciesId: 'omanyte' }),
    'cacada.estado': () => ({ ativa: m.ativa, mapa: m.ativa ? spots.find((x) => x.mapId === m.noLugar.mapId).mapName : 'Cidade', lugar: m.ativa ? m.noLugar : null }),
    'cacada.entrar': (p) => {
      if (m.recusar) throw new Error(m.recusar);
      m.entrou.push(p.speciesId);
      m.passos.push(`caçar ${p.speciesId}`);
      m.noLugar = p;
      m.ativa = true;
    },
    'safari.overview': () => ({ data: { where: m.onde } }),
    'worldboss.state': () => ({ agenda: [], raid: m.raid }),
    'worldboss.entrar': () => {
      m.raid = { available: true, state: 'active', participating: true, queuePosition: 0 };
      m.ativa = false;
      return { ok: true, avisos: [] };
    },
    'daily.status': () => ({}),
    'team.slots': () => ({ slots: m.equipe.map((c) => ({ creatureId: c.id })), team: m.equipe }),
    'state.sync': () => ({ trainer: { activeCreatureId: m.ativo, gold: 0 }, bag: [] }),
    'pc.box': () => ({ box: m.caixa }),
    'team.replace': ({ slotCreatureId, creatureId }) => {
      const entra = m.caixa.find((c) => c.id === creatureId);
      const sai = m.equipe.find((c) => c.id === slotCreatureId);
      m.passos.push(`trocar ${slotCreatureId}>${creatureId}`);
      m.equipe = m.equipe.map((c) => (c === sai ? entra : c));
      m.caixa = m.caixa.map((c) => (c === entra ? sai : c));
    },
    'team.reorder': ({ order }) => (m.equipe = order.map((id) => m.equipe.find((c) => c.id === id))),
    'team.setActive': ({ creatureId }) => {
      if (m.semTroca) throw new Error('LEADER_COOLDOWN');
      m.ativo = creatureId;
      m.passos.push(`ativo ${creatureId}`);
    },
  };
  m.respostas = respostas;
  m.guardado = {};
  m.PPX = {
    jogo: { chamar: async (nome, p) => {
      if (!respostas[nome]) throw new Error(`o jogo de mentira não conhece ${nome}`);
      return respostas[nome](p);
    }, ouvir() {} },
    lerChave: (c, padrao) => m.guardado[c] ?? padrao,
    gravarChave: (c, v) => (m.guardado[c] = v),
    escapar: String,
    esperarAVez: async () => () => {},
  };
  new Function('globalThis', ler('lugares.js'))({ PPX: m.PPX });
  return m;
};

/** Carrega uma ferramenta inteira; devolve os relógios e os elementos do painel. */
export const abrir = (m, arquivo) => {
  const elementos = new Map();
  const el = (s = Symbol('novo')) => {
    if (!elementos.has(s)) {
      const e = { style: {}, dataset: {}, ouvintes: {}, append() {}, after() {}, closest: () => el(), querySelectorAll: () => [] };
      e.addEventListener = (ev, fn) => (e.ouvintes[ev] = fn);
      e.querySelector = (q) => el(q);
      elementos.set(s, e);
    }
    return elementos.get(s);
  };
  const relogios = [];
  m.PPX.modulo = (_i, fn) => fn();
  m.PPX.painel = () => ({ corpo: el('corpo'), dizer: (t) => (m.disse = t) });
  const documento = { activeElement: null, createElement: () => el(), documentElement: el('html'), getElementById: () => null };
  new Function('PPX', 'globalThis', 'document', 'addEventListener', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'module', 'Date', ler(arquivo))(
    m.PPX, { PPX: m.PPX, crypto: globalThis.crypto }, documento, () => {}, (fn, ms) => relogios.push({ fn, ms }), () => {}, () => 0, () => {}, undefined, m.Date || Date,
  );
  return { el, minuto: async () => (relogios.find((r) => r.ms === 60000).fn(), assentar()) };
};
