// Quem sai da caçada volta para ela: lugares, Eventos (raid) e Escada, com um jogo de mentira.
//
// Rode com: node --test testes/*.test.mjs

import assert from 'node:assert/strict';
import test from 'node:test';
import { abrir, assentar, mundo } from './mundo.mjs';

const comRaid = () => {
  const m = mundo();
  m.guardado['lioncode:eventos:v2'] = { chefe: true };
  m.raid = { available: true, state: 'active', participating: false, queuePosition: 0 };
  return m;
};

test('o lugar de volta é o escolhido, e não o alvo do momento', async () => {
  assert.equal((await mundo().PPX.lugares.atual()).lugar.speciesId, 'onix');
});

test('raid: sai, espera acabar e volta para a mesma caçada, uma vez só', async () => {
  const m = comRaid();
  const { minuto } = abrir(m, 'eventos.js');
  await minuto();
  assert.equal(m.ativa, false, 'entrou na raid');
  await minuto();
  assert.deepEqual(m.entrou, [], 'não sai no meio da raid');
  m.raid = null;
  await minuto();
  assert.deepEqual(m.entrou, ['onix']);
  await minuto();
  assert.deepEqual(m.entrou, ['onix']);
});

test('raid: a volta atravessa um F5, mesmo com a caixa já desligada', async () => {
  const m = comRaid();
  await abrir(m, 'eventos.js').minuto();
  m.guardado['lioncode:eventos:v2'] = {};
  m.raid = { available: true, state: 'finished', participating: true };
  await abrir(m, 'eventos.js').minuto();
  assert.deepEqual(m.entrou, ['onix']);
});

test('raid: quem já voltou a caçar não é mexido, e uma recusa não vira laço', async () => {
  const m = comRaid();
  const { minuto } = abrir(m, 'eventos.js');
  await minuto();
  m.raid = null;
  m.ativa = true;
  await minuto();
  assert.deepEqual(m.entrou, []);

  const n = comRaid();
  const outra = abrir(n, 'eventos.js');
  await outra.minuto();
  n.raid = null;
  n.recusar = 'região fechada';
  for (let i = 0; i < 3; i += 1) await outra.minuto();
  assert.equal(n.guardado['lioncode:eventos:volta'], null);
});

test('raid: quem não caçava não é levado a caçar', async () => {
  const m = comRaid();
  m.ativa = false;
  const { minuto } = abrir(m, 'eventos.js');
  await minuto();
  m.raid = null;
  await minuto();
  assert.deepEqual(m.entrou, []);
});

test('Escada: no Safari e na raid espera; fora deles, volta a caçar', async () => {
  const m = mundo();
  m.guardado['lioncode:escada:v2'] = { ligada: true, final: 100 };
  m.ativa = false;
  m.onde = 'session';
  const { el } = abrir(m, 'escada.js');
  const verificar = async () => (el('[data-agora]').ouvintes.click(), assentar());
  await verificar();
  assert.match(m.disse, /Safari/);
  m.onde = 'team';
  m.raid = { available: true, state: 'active', participating: true };
  await verificar();
  assert.match(m.disse, /raid/);
  assert.deepEqual(m.entrou, []);
  m.raid = null;
  await verificar();
  assert.deepEqual(m.entrou, ['onix']);
});
