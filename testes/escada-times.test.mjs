// A Escada com vários times, com o `times.js` verdadeiro a montá-los num jogo de mentira.
//
// Rode com: node --test testes/*.test.mjs

import assert from 'node:assert/strict';
import test from 'node:test';
import { abrir, assentar, ler, mundo } from './mundo.mjs';

const spot = (n) => ({ mapId: `m${n}`, mapName: `Mapa ${n}`, speciesId: `s${n}`, minLevel: n, maxLevel: n });
const P = (id, level) => ({ id, speciesId: id, level });

const preparar = (opcoes, times, fila, extra = {}) => {
  const m = mundo({ spots: [5, 20, 50, 90].map(spot), ...opcoes });
  m.noLugar = { mapId: 'm90', speciesId: 's90' };
  m.guardado['lioncode:times:v2'] = Object.entries(times).map(([nome, ids]) => ({ nome, ids }));
  m.guardado['lioncode:escada:v2'] = { ligada: true, final: 100, times: fila, ...extra };
  abrir(m, 'times.js');
  const { el } = abrir(m, 'escada.js');
  m.verificar = async () => {
    m.passos = [];
    el('[data-agora]').ouvintes.click();
    await assentar();
    return m.passos;
  };
  m.ligada = () => m.guardado['lioncode:escada:v2'].ligada;
  return m;
};

test('o primeiro time pronto dá lugar ao segundo, e viaja-se ANTES de pôr os fracos em campo', async () => {
  const m = preparar({ equipe: [P('a', 100), P('b', 100)], caixa: [P('c', 30), P('d', 22)] }, { Um: ['a', 'b'], Dois: ['c', 'd'] }, ['Um', 'Dois']);
  const passos = await m.verificar();
  assert.equal(passos[0], 'caçar s20', 'o time fraco nunca pisa a caçada de nível 90');
  assert.deepEqual(m.equipe.map((c) => c.id).sort(), ['c', 'd']);
  assert.equal(m.ativo, 'd', 'luta o de menor nível: só o ativo ganha a experiência');
  assert.equal(m.ligada(), true);
  assert.deepEqual(await m.verificar(), [], 'a batida seguinte não mexe em nada');
});

test('o aluno que passa o colega cede-lhe a vez, e a caçada sobe com o time', async () => {
  const m = preparar({ equipe: [P('c', 30), P('d', 22)] }, { Dois: ['c', 'd'] }, ['Dois']);
  await m.verificar();
  m.equipe = [P('c', 51), P('d', 52)];
  const passos = await m.verificar();
  assert.deepEqual(passos, ['ativo c', 'caçar s50']);
});

test('a ordem da fila manda, e o time forte entra antes de subir de caçada', async () => {
  const m = preparar({ equipe: [P('x', 6)], caixa: [P('a', 95), P('c', 30)] }, { Um: ['a'], Dois: ['c'] }, ['Um', 'Dois']);
  m.noLugar = { mapId: 'm5', speciesId: 's5' };
  const passos = await m.verificar();
  assert.ok(passos.indexOf('trocar x>a') < passos.indexOf('caçar s90'), passos.join());
});

test('com todos os times no nível final, a Escada desliga-se', async () => {
  const m = preparar({ equipe: [P('a', 100)], caixa: [P('c', 100)] }, { Um: ['a'], Dois: ['c'] }, ['Um', 'Dois']);
  assert.deepEqual(await m.verificar(), []);
  assert.equal(m.ligada(), false);
  assert.match(m.disse, /Todos os times/);
});

test('time com Pokémon que já não existe é pulado com aviso, e não conta como pronto', async () => {
  const m = preparar({ equipe: [P('a', 100)], caixa: [P('c', 30)] }, { Um: ['a'], Vendido: ['zz'], Dois: ['c'] }, ['Vendido', 'Um', 'Dois']);
  await m.verificar();
  assert.deepEqual(m.equipe.map((c) => c.id), ['c']);
  assert.match(m.disse, /Fora da fila: Vendido/);

  const n = preparar({ equipe: [P('a', 100)] }, { Um: ['a'], Vendido: ['zz'] }, ['Um', 'Vendido', 'Apagado']);
  await n.verificar();
  assert.equal(n.ligada(), true, 'não se desliga dizendo que acabou');
  assert.match(n.disse, /Vendido, Apagado/);
});

test('sem times na fila: treina o de menor nível da equipe, e desce se a caçada for forte demais', async () => {
  const m = preparar({ equipe: [P('a', 95), P('b', 21)] }, {}, []);
  assert.deepEqual(await m.verificar(), ['caçar s20', 'ativo b']);
});

test('o tempo mínimo para trocar o ativo não vira erro: tenta outra vez', async () => {
  const m = preparar({ equipe: [P('a', 95), P('b', 92)] }, {}, []);
  m.semTroca = true;
  await m.verificar();
  assert.match(m.disse, /tento de novo/);
  m.semTroca = false;
  assert.deepEqual(await m.verificar(), ['ativo b']);
});

test('os times guardados chegam com ids a quem protege, monta ou ataca com eles', () => {
  const m = preparar({}, { Um: ['a', 'b'] }, []);
  assert.deepEqual(m.PPX.timesGuardados(), [{ nome: 'Um', ids: ['a', 'b'] }]);
  // `lista()` dá nomes. Lê-la à espera de ids deixou os times guardados sem proteção na Venda e
  // nos Shards, de 14/12 a 22/12/2026, sem erro nenhum.
  for (const f of ['venda-rapida.js', 'tarefas.js'])
    assert.match(ler(f), /for \(const t of globalThis\.PPX\.timesGuardados\(\)\) for \(const id of t\.ids\) ids\.add\(id\);/, f);
  for (const f of ['venda-rapida.js', 'tarefas.js', 'gym.js', 'arena.js']) assert.doesNotMatch(ler(f), /times\?\.lista/, f);
});
