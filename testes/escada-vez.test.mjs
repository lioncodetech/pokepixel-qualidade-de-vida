// A Escada e a fila: enquanto outra ferramenta tem a vez, a equipe na tela pode não ser a que
// treina. Aqui a Escada corre inteira, com um jogo de mentira.
//
// Rode com: node --test testes/*.test.mjs

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const fonte = readFileSync(new URL('../escada.js', import.meta.url), 'utf8');
const assentar = () => new Promise((ok) => setTimeout(ok, 10));

const montar = () => {
  const elementos = new Map();
  const elemento = (s) => {
    if (!elementos.has(s)) {
      const ouvintes = {};
      elementos.set(s, { ouvintes, addEventListener: (ev, fn) => (ouvintes[ev] = fn), append() {} });
    }
    return elementos.get(s);
  };
  const m = { equipe: [], entrou: [], guardado: null, liberar: null, elemento };
  const lugares = [20, 50, 90].map((nivel) => ({ mapId: `m${nivel}`, mapa: `Mapa ${nivel}`, speciesId: `s${nivel}`, nivel, aberta: true }));
  const PPX = {
    modulo: (_info, fn) => fn(),
    lerChave: () => ({ ligada: true, final: 100 }),
    gravarChave: (_c, v) => (m.guardado = { ...v }),
    escapar: String,
    painel: () => ({ corpo: { ...elemento('corpo'), querySelector: elemento }, dizer() {} }),
    jogo: { chamar: async () => ({ team: m.equipe }), ouvir() {} },
    lugares: { ler: async () => lugares, atual: async () => null, foraPorque: async () => '', entrar: async (l) => m.entrou.push(l.nivel) },
    esperarAVez: () => new Promise((ok) => (m.liberar = () => ok(() => {}))),
  };
  // Sem `module` e sem relógios de verdade: a batida sai só pelo botão "Verificar agora".
  new Function('PPX', 'globalThis', 'document', 'addEventListener', 'setInterval', 'clearInterval', 'setTimeout', 'module', fonte)(
    PPX, { PPX }, { activeElement: null, getElementById: () => null }, () => {}, () => 0, () => {}, () => 0, undefined,
  );
  m.verificar = () => elemento('[data-agora]').ouvintes.click();
  return m;
};
const time = (...niveis) => niveis.map((level, i) => ({ id: `p${i}`, speciesId: 'x', level }));

test('o time do ginásio no nível final não desliga a Escada', async () => {
  const m = montar();
  m.equipe = time(100, 100, 100);
  m.verificar();
  await assentar();
  assert.equal(m.guardado, null, 'mexeu na configuração antes de ter a vez');
  m.equipe = time(22, 30);
  m.liberar();
  await assentar();
  assert.equal(m.guardado, null, 'a Escada desligou-se');
  assert.deepEqual(m.entrou, [20]);
});

test('a caçada é escolhida pela equipe que treina, e não pela do ginásio', async () => {
  const m = montar();
  m.equipe = time(95, 95, 95);
  m.verificar();
  await assentar();
  m.equipe = time(22, 30);
  m.liberar();
  await assentar();
  assert.deepEqual(m.entrou, [20]);
});

test('desligada durante a espera, a Escada não viaja', async () => {
  const m = montar();
  m.equipe = time(22);
  m.verificar();
  await assentar();
  m.elemento('[data-ligar]').ouvintes.click();
  m.liberar();
  await assentar();
  assert.deepEqual(m.entrou, []);
});

test('com a equipe que treina no nível final, a Escada desliga-se', async () => {
  const m = montar();
  m.equipe = time(100, 100);
  m.verificar();
  m.liberar();
  await assentar();
  assert.equal(m.guardado?.ligada, false);
  assert.deepEqual(m.entrou, []);
});
