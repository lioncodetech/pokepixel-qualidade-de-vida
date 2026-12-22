// Testes de mesa das ferramentas refeitas para o jogo novo (14/12/2026).
//
// A ponte (`jogo-main.js`) só existe dentro da página do jogo e não se exercita aqui. A parte que
// DECIDE, sim: o plano de troca dos Times e a escolha de caçada da Escada são puras de propósito.
// Rode com:  node --test testes/*.test.mjs

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const ler = (nome) => readFileSync(new URL(`../${nome}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const carregar = (nome) => {
  const caixa = { exports: {} };
  // Sem `PPX`: o arquivo exporta a conta e sai antes de montar painel.
  new Function('PPX', 'module', ler(nome))(undefined, caixa);
  return caixa.exports;
};

const { plano } = carregar('times.js');
const { escolher, deveTrocar } = carregar('escada.js');
const { quantoComprar, grupoDe, TETO, MARGEM_MAX, alvoSorteado, planoDeCompra } = carregar('loja-rapida.js');
const venda = carregar('venda-rapida.js');
const gym = carregar('gym.js');
const rampage = carregar('rampage.js');
const eventos = carregar('eventos.js');
const tarefas = carregar('tarefas.js');
const cassino = carregar('cassino.js');
const raridades = carregar('raridades.js');
const layout = carregar('layout-padrao.js');
const arena = carregar('arena.js');
const senha = carregar('senha.js');
const semGrafico = ler('sem-grafico.js');
const carregarTipos = () => {
  const caixa = { exports: {} };
  new Function('module', ler('tipos.js'))(caixa);
  return caixa.exports;
};

/** Aplica um plano com as regras do jogo novo, medidas em 14/12/2026. */
function aplicar(inicial, passos) {
  let equipe = [...inicial];
  for (const p of passos) {
    if (p.tipo === 'trocar') {
      assert.ok(equipe.includes(p.de), `trocar ${p.de}, que não está na equipe`);
      assert.ok(!equipe.includes(p.para), `trocar por ${p.para}, que já está na equipe`);
      equipe = equipe.map((x) => (x === p.de ? p.para : x));
    } else if (p.tipo === 'por') {
      assert.ok(equipe.length < 6, 'a equipe trava em 6');
      assert.ok(!equipe.includes(p.id));
      equipe.push(p.id);
    } else if (p.tipo === 'tirar') {
      assert.ok(equipe.length > 1, 'nunca se tira o último');
      equipe = equipe.filter((x) => x !== p.id);
    } else if (p.tipo === 'ordenar') {
      assert.deepEqual([...p.ordem].sort(), [...equipe].sort(), 'ordenar só reordena, não troca ninguém');
      equipe = [...p.ordem];
    }
  }
  return equipe;
}

test('Times: a equipe que já é a guardada não gera passo nenhum', () => {
  assert.deepEqual(plano(['a', 'b'], ['a', 'b']), []);
});

test('Times: troca completa de seis por seis só usa trocas no lugar', () => {
  const de = ['a', 'b', 'c', 'd', 'e', 'f'];
  const para = ['u', 'v', 'w', 'x', 'y', 'z'];
  const passos = plano(de, para);
  assert.ok(passos.every((p) => p.tipo === 'trocar'), 'seis por seis nunca passa por equipe de 7 nem de 0');
  assert.deepEqual(aplicar(de, passos), para);
});

test('Times: crescer, encolher e reordenar chegam exatamente ao pedido', () => {
  for (const [de, para] of [
    [['a'], ['b', 'a', 'c']],
    [['a', 'b', 'c', 'd'], ['d', 'a']],
    [['a', 'b', 'c'], ['c', 'b', 'a']],
    [['a', 'b'], ['x', 'y', 'z', 'w', 'v', 'u']],
  ])
    assert.deepEqual(aplicar(de, plano(de, para)), para, `${de} -> ${para}`);
});

test('Times: quem sai deixa como sucessor o primeiro do time pedido', () => {
  const passos = plano(['a', 'b', 'c'], ['b']);
  for (const p of passos.filter((x) => x.tipo === 'tirar')) assert.equal(p.sucessor, 'b');
});

test('Times: repetidos e mais de seis não passam', () => {
  const para = ['a', 'a', 'b', 'c', 'd', 'e', 'f', 'g'];
  assert.deepEqual(aplicar([], plano([], para)), ['a', 'b', 'c', 'd', 'e', 'f']);
});

const L = (speciesId, nivel, mapa = `Mapa de ${speciesId}`) => ({ speciesId, nivel, mapa, mapId: `M-${mapa}` });
const lugares = [L('caterpie', 1), L('pidgey', 5), L('farfetchd', 36), L('doduo', 36), L('onix', 40)];

test('Escada: escolhe a caçada mais alta que não passa do nível', () => {
  assert.equal(escolher(lugares, 38)?.speciesId, 'doduo');
  assert.equal(escolher(lugares, 4)?.speciesId, 'caterpie');
  assert.equal(escolher(lugares, 0), null);
});

test('Escada: empate de nível dá sempre a mesma escolha', () => {
  // Uma escolha que oscila faria a escada viajar sem ninguém ter subido de nível.
  assert.equal(escolher(lugares, 36)?.speciesId, 'doduo');
  assert.equal(escolher([...lugares].reverse(), 36)?.speciesId, 'doduo');
});

test('Escada: a margem deixa ir acima do nível, e a recusada fica de fora', () => {
  assert.equal(escolher(lugares, 36, 4)?.speciesId, 'onix');
  assert.equal(escolher(lugares, 36, 0, new Set(['doduo']))?.speciesId, 'farfetchd');
});

test('Escada: no mesmo mapa não troca — o alvo dentro dele muda sozinho', () => {
  // Medido em 14/12/2026: entrou-se pela Lileep (Pedra II) e o alvo era Omanyte.
  assert.equal(deveTrocar(L('omanyte', 35, 'Pedra II'), L('lileep', 36, 'Pedra II')), false);
  assert.equal(deveTrocar(L('omanyte', 35, 'Pedra II'), L('farfetchd', 36, 'Voador II')), true);
});

test('a região sai do número da Pokédex', () => {
  const { regiaoDoDex } = carregarTipos();
  for (const [dex, regiao] of [[1, 'kanto'], [138, 'kanto'], [151, 'kanto'], [152, 'johto'], [200, 'johto'], [345, 'hoenn'], [387, 'sinnoh'], [1025, 'paldea']])
    assert.equal(regiaoDoDex(dex), regiao, `dex ${dex}`);
  assert.equal(regiaoDoDex(0), '');
  assert.equal(regiaoDoDex(9999), '', 'fora das faixas não inventa região');
});

test('Escada: só sobe — igual ou mais baixa, fica onde está', () => {
  assert.equal(deveTrocar(L('a', 36), L('b', 36)), false);
  assert.equal(deveTrocar(L('a', 36), L('b', 30)), false);
  assert.equal(deveTrocar(L('a', 30), L('b', 36)), true);
  assert.equal(deveTrocar(null, L('b', 1)), true, 'fora de caçada, entra');
  assert.equal(deveTrocar(L('a', 30), null), false);
});

test('a ponte só repassa a lista permitida, e conta e dinheiro de verdade ficam de fora', () => {
  const ponte = ler('jogo-main.js');
  const lista = ponte.slice(ponte.indexOf('const PERMITIDOS'), ponte.indexOf(']);', ponte.indexOf('const PERMITIDOS')));
  for (const proibido of ['account.', 'auth.', 'market.', 'marketPix.', 'premium.', 'vip.', 'wallet.', 'trade.', 'mail.', 'chat.'])
    assert.ok(!lista.includes(`'${proibido}`), `${proibido} não pode passar pela ponte`);
  assert.match(ponte, /if \(!PERMITIDOS\.has\(nome\)\) return responder\(\{ erro:/);
});

test('as refeitas estão no manifest, no menu e fora da lista de espera', () => {
  const manifest = JSON.parse(ler('manifest.json'));
  const todos = manifest.content_scripts.flatMap((b) => b.js);
  const nucleo = ler('nucleo.js');
  for (const [id, arquivo] of [['times', 'times.js'], ['cacadas', 'cacadas.js'], ['escada', 'escada.js'], ['loja-rapida', 'loja-rapida.js'], ['venda-rapida', 'venda-rapida.js'], ['gym', 'gym.js'], ['batalhas', 'batalhas.js'], ['pvp', 'pvp.js'], ['guilda', 'guilda.js'], ['cruzamento', 'cruzamento.js'], ['rampage', 'rampage.js'], ['eventos', 'eventos.js'], ['tarefas', 'tarefas.js'], ['cassino', 'cassino.js'], ['ocultar-popups', 'ocultar-popups.js'], ['raridades', 'raridades.js'], ['layout-padrao', 'layout-padrao.js'], ['arena', 'arena.js'], ['senha', 'senha.js']]) {
    assert.ok(todos.includes(arquivo), `${arquivo} no manifest`);
    assert.ok(todos.indexOf('painel.js') < todos.indexOf(arquivo), 'o painel carrega antes');
    assert.ok(todos.indexOf('lugares.js') < todos.indexOf(arquivo), 'os lugares carregam antes');
    assert.ok(todos.indexOf('tipos.js') < todos.indexOf('lugares.js'), 'a região (tipos.js) carrega antes dos lugares');
    assert.match(nucleo, new RegExp(`const NO_JOGO_NOVO = new Set\\([^)]*'${id}'`));
  }
  const ponte = manifest.content_scripts.find((b) => b.js.includes('jogo-main.js'));
  assert.equal(ponte.world, 'MAIN', 'a ponte só alcança o cliente do jogo no mundo da página');
});

test('o relógio do menu mede pela ponte nova, e o carimbo vale para o meio da viagem', () => {
  const nucleo = ler('nucleo.js');
  const bloco = nucleo.slice(nucleo.indexOf('const perguntarAHora'), nucleo.indexOf('const sincronizarHora'));
  assert.match(bloco, /JOGO\.chamar\('server\.status'/, 'a hora vem de server.status');
  assert.match(bloco, /JOGO\.chamar\('daily\.status'/, 'o fuso vem de daily.status');
  assert.match(bloco, /medidoEm: Math\.round\(\(antes \+ depois\) \/ 2\)/);
  assert.ok(!/PokeIdle/.test(bloco), 'nada do jogo antigo');
});

test('a ponte respeita o limite por método do servidor', () => {
  // Medido em 14/12/2026: ~4 a 5 de rajada por método, depois ~1 por segundo — e o balde é
  // partilhado com o próprio jogo. A ponte não gasta a rajada dele.
  const ponte = ler('jogo-main.js');
  const espaco = Number(ponte.match(/const ESPACO = (\d+);/)?.[1]);
  assert.ok(espaco >= 1000, `ESPACO ${espaco} ms gastaria o balde do jogo`);
  assert.match(ponte, /muitos pedidos/, 'reconhece a recusa do servidor e tenta de novo');
  assert.match(ponte, /chamarComRitmo\(c, nome,/, 'toda chamada repassada passa pelo ritmo');
});

test('entrar numa caçada não sai antes, e a espera do jogo não vira recusa', () => {
  // Medido em 14/12/2026: entrar estando noutra caçada troca direto; e "Aguarde N s para trocar de
  // caçada" passa sozinho. A primeira Escada saía antes e tomava a espera por recusa — e saltou
  // cinco caçadas até o tempo passar.
  const lugares = ler('lugares.js');
  assert.match(lugares, /if \(!\(e\.espera > 0\) \|\| tentativa >= 2\) throw e;/);
  for (const f of ['escada.js', 'cacadas.js']) {
    const fonte = ler(f);
    const corpo = fonte.slice(fonte.indexOf(f === 'escada.js' ? 'const batida' : 'const ir = async'));
    const ate = corpo.slice(0, corpo.indexOf('\n  };\n'));
    assert.ok(!ate.includes("'cacada.sair'"), `${f} não sai antes de entrar`);
    assert.match(ate, /PPX\.lugares\.entrar\(/, `${f} entra pelo lugares.js, que espera o jogo`);
  }
  assert.match(ler('jogo-main.js'), /Aguarde \(\\d\+\) \?s/, 'a ponte lê a espera do aviso do jogo');
});

test('Loja: nunca compra mais do que o saldo paga nem mais do que o teto', () => {
  assert.deepEqual(quantoComprar({ pedido: 10, preco: 5, saldo: 14803 }), { qty: 10, motivo: '' });
  assert.deepEqual(quantoComprar({ pedido: 1000, preco: 35, saldo: 14803 }), { qty: 422, motivo: 'cortado pelo saldo' });
  assert.equal(quantoComprar({ pedido: 1, preco: 120, saldo: 100 }).qty, 0, 'não paga um Max Revive');
  assert.equal(quantoComprar({ pedido: 99999999, preco: 2, saldo: 1e12 }).qty, TETO, 'um zero a mais esbarra no teto');
  assert.equal(quantoComprar({ pedido: 0, preco: 5, saldo: 100 }).qty, 1, 'nunca menos de 1');
  assert.equal(quantoComprar({ pedido: 10, preco: 0, saldo: 100 }).qty, 0, 'sem preço não compra');
  assert.equal(quantoComprar({ pedido: 10, preco: 5, saldo: NaN }).qty, 0, 'saldo não lido não compra');
});

// A compra sozinha gasta dinheiro sem ninguém a clicar. Os preços são os da aba Dólar,
// medidos em 14/12/2026 (Poké Ball $5, Ultra Ball $35, Max Revive $120).
const LOJA = [
  { id: 'pokeball', nome: 'Poké Ball', preco: 5 },
  { id: 'ultraball', nome: 'Ultra Ball', preco: 35 },
  { id: 'maxrevive', nome: 'Max Revive', preco: 120 },
];
const meio = () => 0.5; // sorteio no meio: margem nenhuma
const baixo = () => 0; // o menor alvo da margem
const alto = () => 0.999999; // o maior

test('Compra sozinha: compra a diferença para o "ter", e só dos itens com "ter"', () => {
  const plano = planoDeCompra({ itens: LOJA, alvos: { ultraball: 1000 }, estoque: { ultraball: 700, pokeball: 0 }, saldo: 1e6, margemPct: 10, sorte: meio });
  assert.deepEqual(plano.map((p) => [p.id, p.qty]), [['ultraball', 300]]);
  // Ter mais que o alvo não devolve nada: só não compra.
  assert.deepEqual(planoDeCompra({ itens: LOJA, alvos: { ultraball: 1000 }, estoque: { ultraball: 1500 }, saldo: 1e6, sorte: meio }), []);
});

test('Compra sozinha: o alvo é sorteado dentro de ± margem, nas duas pontas', () => {
  assert.equal(alvoSorteado(1000, 10, baixo), 900);
  assert.equal(alvoSorteado(1000, 10, alto), 1100);
  assert.equal(alvoSorteado(1000, 10, meio), 1000);
  assert.equal(alvoSorteado(1000, 0, alto), 1000, 'margem zero é o alvo exato');
  assert.equal(alvoSorteado(1000, 500, alto), 1000 * (1 + MARGEM_MAX / 100), 'margem acima do teto esbarra nele');
  assert.equal(alvoSorteado(1000, -20, baixo), 1000, 'margem negativa vale zero');
  const base = { itens: LOJA, alvos: { pokeball: 1000 }, estoque: { pokeball: 950 }, saldo: 1e6, margemPct: 10 };
  assert.deepEqual(planoDeCompra({ ...base, sorte: baixo }), [], 'alvo sorteado 900: com 950 não compra');
  assert.equal(planoDeCompra({ ...base, sorte: alto })[0].qty, 150, 'alvo sorteado 1100: compra 150');
});

test('Compra sozinha: a reserva nunca é gasta, somando todas as compras da rodada', () => {
  const plano = planoDeCompra({
    itens: LOJA,
    alvos: { pokeball: 100, ultraball: 100 },
    estoque: {},
    saldo: 2000,
    reserva: 1000,
    sorte: meio,
  });
  // $1000 livres: 100 Poké Balls ($500) e o resto, $500, paga 14 Ultra Balls.
  assert.deepEqual(plano.map((p) => [p.id, p.qty]), [['pokeball', 100], ['ultraball', 14]]);
  assert.ok(plano.reduce((t, p) => t + p.custo, 0) <= 1000);
});

test('Compra sozinha: saldo na reserva, não lido ou "ter" de lixo não compram nada', () => {
  const base = { itens: LOJA, alvos: { pokeball: 100 }, estoque: {}, sorte: meio };
  assert.deepEqual(planoDeCompra({ ...base, saldo: 500, reserva: 500 }), []);
  assert.deepEqual(planoDeCompra({ ...base, saldo: NaN }), []);
  assert.deepEqual(planoDeCompra({ ...base, alvos: { pokeball: 'muito' }, saldo: 1e6 }), []);
  assert.deepEqual(planoDeCompra({ ...base, alvos: { pokeball: -5 }, saldo: 1e6 }), []);
});

test('Compra sozinha: "ter" enorme esbarra no teto de uma chamada', () => {
  const [p] = planoDeCompra({ itens: LOJA, alvos: { pokeball: 1e9 }, estoque: {}, saldo: 1e12, sorte: meio });
  assert.equal(p.qty, TETO);
});

test('Loja: os grupos são os da aba Dólar do jogo', () => {
  assert.equal(grupoDe('capsule'), 'Pokébolas');
  assert.equal(grupoDe('potion'), 'Poções');
  assert.equal(grupoDe('revive'), 'Revives');
  assert.equal(grupoDe('material'), 'Utilitários');
});

test('Loja: compra só o que a loja de dólar vende, pela fila, e confere pelo saldo', () => {
  const fonte = ler('loja-rapida.js');
  assert.match(fonte, /x\.in_shop === true/, 'só itens da loja de dólar');
  assert.match(fonte, /jogo\.chamar\('shop\.buy', \{ itemId: id, qty: plano\.qty \}\)/);
  assert.match(fonte, /PPX\.esperarAVez\(MINHA_VEZ/, 'a compra pede a vez');
  assert.match(fonte, /depois >= antes/, 'resposta sem gasto não conta como compra');
  // Até 17/12/2026 a loja não comprava sozinha. Agora compra, a pedido do dono, como a 1.41: só
  // ligada, pela agenda partilhada, pela conta pura do plano, pedindo a vez e conferindo pelo saldo.
  const volta = fonte.slice(fonte.indexOf('const comprarSozinha = async'), fonte.indexOf("$('[data-auto]').addEventListener"));
  assert.match(volta, /if \(!cfg\.auto\.ligado\) return;/, 'só compra ligada');
  assert.match(volta, /planoDeCompra\(\{ itens, alvos: cfg\.alvos, estoque, saldo, reserva: cfg\.reserva, margemPct: cfg\.margem \}\)/);
  assert.match(volta, /PPX\.esperarAVez\(MINHA_VEZ/, 'a rodada pede a vez');
  assert.match(volta, /depois >= antes/, 'rodada sem gasto não conta como compra');
  assert.match(volta, /await lerConta\(\)/, 'lê o saldo da hora antes de planejar');
  assert.ok(!/setInterval/.test(fonte), 'nada de relógio fixo: cada rodada marca a seguinte');
  assert.match(fonte, /PPX\?\.agenda\?\.esperaDaAgenda\(/, 'os horários são os do calendário partilhado');
  assert.match(fonte, /montarControles\(/, 'os dias são os do editor partilhado');
  assert.match(fonte, /agenda\?\.valida\(/, 'não liga um relógio que nunca dispara');
  // Ligar não viaja no exportar, e importar nunca liga.
  const coletar = fonte.slice(fonte.indexOf('coletar: () =>'), fonte.indexOf('aplicar: (d)'));
  assert.match(coletar, /ligado: _ligado/, 'o ligado fica fora do pacote');
  assert.match(fonte, /\/\/ Importar nunca liga a compra sozinha[^\n]*\n\s*ligado: false,/);
});

test('Venda: o que o jogo protege, esta ferramenta também protege — e mais', () => {
  const { motivoParaFicar } = venda;
  const cfg = { qualidades: ['comum', 'raro'], teto: 100, ivMax: 0 };
  const P = (x) => ({ id: 'a', speciesId: 'caterpie', level: 1, quality: 'comum', ivs: { hp: 10 }, ...x });
  assert.equal(motivoParaFicar(P({}), cfg), '');
  assert.equal(motivoParaFicar(P({ locked: true }), cfg), 'travado');
  assert.equal(motivoParaFicar(P({ shiny: true }), cfg), 'shiny');
  assert.equal(motivoParaFicar(P({ starter: true }), cfg), 'inicial');
  assert.equal(motivoParaFicar(P({ origin: 'starter_gift' }), cfg), 'inicial', 'o Charmander da conta veio assim');
  assert.equal(motivoParaFicar(P({ speciesId: 'ditto' }), cfg), 'Ditto');
  assert.equal(motivoParaFicar(P({}), cfg, new Set(['a'])), 'equipe ou time guardado');
  assert.equal(motivoParaFicar(P({ migrationLockUntil: Date.now() + 1e9 }), cfg), 'trazido da conta antiga');
  for (const q of ['epico', 'lendario', 'mitico', 'desconhecida', undefined])
    assert.equal(motivoParaFicar(P({ quality: q }), { ...cfg, qualidades: [q] }), 'qualidade protegida', `${q} nunca vai`);
  assert.equal(motivoParaFicar(P({ quality: 'raro' }), { ...cfg, qualidades: ['comum'] }), 'qualidade não marcada');
  assert.equal(motivoParaFicar(P({ level: 31 }), { ...cfg, teto: 30 }), 'acima do nível');
  assert.equal(motivoParaFicar(P({ ivs: { hp: 31, atk: 31 } }), { ...cfg, ivMax: 60 }), 'IV alto');
  assert.equal(motivoParaFicar(P({ ivs: { hp: 30, atk: 30 } }), { ...cfg, ivMax: 60 }), '');
  assert.equal(motivoParaFicar(P({ id: '' }), cfg), 'sem id');
});

test('Venda: uma escolha guardada por fora não destrava épico para cima', () => {
  assert.deepEqual(venda.qualidadesValidas(['comum', 'mitico', 'epico', 'raro', 'comum', 7]), ['comum', 'raro']);
  assert.deepEqual(venda.qualidadesValidas('mitico'), []);
});

test('Venda: caixa cheia — os melhores viram Shard, o resto vende, e só as raridades marcadas', () => {
  const { planoDaCaixa, caixaValida } = venda;
  const agora = 1;
  const P = (id, quality, qualityMult, x = {}) => ({ id, speciesId: 'pidgey', level: 1, quality, qualityMult, ivs: { hp: 10 }, ...x });
  const caixa = caixaValida({});
  assert.deepEqual(caixa, { ligado: false, quando: 550, shards: 10, qualidades: ['comum', 'raro'] }, 'começa desligado, como o dono pediu');
  const box = [
    ...Array.from({ length: 530 }, (_, i) => P(`c${i}`, 'comum', 1.2 + i / 10000)),
    ...Array.from({ length: 12 }, (_, i) => P(`r${i}`, 'raro', 1.31 + i / 1000)),
    P('e', 'epico', 1.5), P('l', 'lendario', 1.6), P('m', 'mitico', 1.9), P('x', 'primordial', 2.1),
    P('s', 'comum', 1.2, { shiny: true }), P('t', 'comum', 1.2, { locked: true }), P('d', 'raro', 1.39, { speciesId: 'ditto' }), P('time', 'raro', 1.4),
  ];
  const p = planoDaCaixa([...box, box[0]], caixa, {}, new Set(['time']), agora);
  assert.equal(p.total, 550, 'repetido não conta duas vezes');
  assert.deepEqual(p.shards.map((c) => c.id), ['r11', 'r10', 'r9', 'r8', 'r7', 'r6', 'r5', 'r4', 'r3', 'r2']);
  assert.equal(p.vendas.length, 532);
  const saem = new Set([...p.shards, ...p.vendas].map((c) => c.id));
  assert.equal(saem.size, 542, 'ninguém vai para os dois lados');
  for (const id of ['e', 'l', 'm', 'x', 's', 't', 'd', 'time']) assert.ok(!saem.has(id), `${id} fica`);
  // Épico só sai se marcado aqui; as outras proteções continuam, e raridade desconhecida nunca sai.
  const comEpico = planoDaCaixa([P('e', 'epico', 1.5), P('es', 'epico', 1.5, { shiny: true }), P('x', 'primordial', 2.1), P('c', 'comum', 1.2)], caixaValida({ shards: 0, qualidades: ['epico', 'primordial'] }));
  assert.deepEqual([comEpico.shards.length, comEpico.vendas.map((c) => c.id)], [0, ['e']]);
  // O nível e o IV do painel valem aqui.
  const limites = planoDaCaixa([P('a', 'comum', 1.2, { level: 40 }), P('b', 'comum', 1.2, { ivs: { hp: 31, atk: 31 } })], caixa, { teto: 30, ivMax: 60 });
  assert.deepEqual(limites.fica, { 'acima do nível': 1, 'IV alto': 1 });
  assert.equal(planoDaCaixa(null, caixa).total, 0);
  // Limites dos campos.
  assert.deepEqual(caixaValida({ quando: 9999, shards: -3, qualidades: ['mitico', 'lixo'] }), { ligado: false, quando: 600, shards: 0, qualidades: ['mitico'] });
  assert.equal(caixaValida({ quando: '' }).quando, 550, 'campo apagado volta ao padrão, não a 1');
  assert.deepEqual(caixaValida({ qualidades: [] }).qualidades, [], 'desmarcar tudo continua desmarcado');
});

test('Venda: caixa cheia — só a caixa, pela fila, relendo antes; importar não liga nem destrava', () => {
  const fonte = ler('venda-rapida.js');
  const bloco = fonte.slice(fonte.indexOf('const planejarCaixa = async'), fonte.indexOf("$('[data-cver]').addEventListener"));
  assert.match(bloco, /planoDaCaixa\(pc\?\.box, cfg\.caixa, cfg, guardar\)/);
  assert.ok(!bloco.includes('.bag'), 'a bolsa não entra');
  assert.match(bloco, /plano\.total < cfg\.caixa\.quando\) return;/);
  assert.match(bloco, /await comVez\(esvaziarCaixa\)/);
  assert.match(bloco, /if \(!\(veio > 0\)\) return;/, 'venda que não rendeu para a rodada');
  assert.match(fonte, /cfg\.caixa = \{ \.\.\.caixa, ligado: false, qualidades: qualidadesValidas\(caixa\.qualidades\) \};/);
});

test('Venda: vende em lotes do jogo, pela fila, confere pelo saldo, e importar não liga', () => {
  const fonte = ler('venda-rapida.js');
  assert.equal(venda.LOTE, 250, 'o máximo de uma venda no jogo');
  assert.match(fonte, /jogo\.chamar\('shop\.sellCreatures', \{ creatureIds: lote\.map/);
  assert.match(fonte, /PPX\.esperarAVez\(MINHA_VEZ/);
  assert.match(fonte, /if \(!\(depois > antes\)\)/);
  assert.match(fonte, /ligado: false,/, 'importar nunca liga a venda sozinha');
  assert.match(fonte, /const \{ ultima, \.\.\.auto \} = cfg\.auto;/, 'o carimbo não viaja');
});

test('Ginásio: só a tentativa grátis, e diz o que falta', () => {
  const G = (x) => ({ id: 'kanto_brock', active: true, wonToday: false, nextAttemptCost: 0, teamEligible: true, checks: [], info: { leader: 'Brock' }, ...x });
  assert.deepEqual(gym.planoDoDia([G({})]).vai, [{ id: 'kanto_brock', nome: 'Brock' }]);
  assert.equal(gym.planoDoDia([G({ active: false })]).vai.length, 0, 'fechado hoje');
  assert.equal(gym.planoDoDia([G({ wonToday: true })]).nao[0].motivo, 'já vencido hoje');
  assert.equal(gym.planoDoDia([G({ nextAttemptCost: 50 })]).nao[0].motivo, 'a tentativa grátis acabou', 'nunca paga');
  // Medido em 14/12/2026 na conta do dono: equipe só com o Charmander.
  const falta = gym.planoDoDia([G({ teamEligible: true, checks: [{ key: 'equipped', actual: 1, required: 3, passed: false }] })]).nao[0].motivo;
  assert.equal(falta, 'falta equipe com 3 Pokémon (tem 1)');
  assert.equal(gym.planoDoDia([G({}), G({ id: 'kanto_erika', info: { leader: 'Erika' } })], ['kanto_erika']).vai[0].nome, 'Erika');
});

test('Ginásio: nunca escreve diamante, e devolve time e caçada', () => {
  const fonte = ler('gym.js');
  assert.doesNotMatch(fonte.replace(/\/\/.*$/gm, ''), /diamond|gems/, 'nenhum caminho que pague com diamante');
  assert.match(fonte, /pay: 'gold'/);
  assert.match(fonte, /o\.regions\[k\] === true/, 'só as regiões que a conta abriu');
  assert.match(fonte, /PPX\.esperarAVez\(MINHA_VEZ/);
  assert.match(fonte, /finally \{[\s\S]*PPX\.times\.usar\(\{ nome: 'o time de antes'[\s\S]*PPX\.lugares\.entrar\(voltarPara/);
});

test('Rampage: entra só quando pode, e diz por quê', () => {
  const S = (t, x = {}) => ({ enabled: true, team: [{ name: 'Charmander' }], today: { running: false, attempts: 0, limit: -1, ...t }, ...x });
  assert.equal(rampage.podeEntrar(S({})), '', 'limit -1 é sem limite (medido em 14/12/2026)');
  assert.match(rampage.podeEntrar(S({ running: true })), /a correr/);
  assert.match(rampage.podeEntrar(S({ attempts: 3, limit: 3 })), /acabaram/);
  assert.match(rampage.podeEntrar(S({}, { team: [] })), /vazio/);
  assert.match(rampage.podeEntrar(S({}, { enabled: false })), /desligada/);
});

test('Eventos: só o que está pronto e ligado', () => {
  const cfg = { diario: true, chefe: true };
  assert.deepEqual(eventos.tarefas({ cfg, diario: { enabled: true, can_claim: true }, chefe: { raid: { available: true } } }), ['diario', 'chefe']);
  assert.deepEqual(eventos.tarefas({ cfg, diario: { enabled: true, can_claim: false }, chefe: { raid: { available: true, participating: true } } }), []);
  assert.deepEqual(eventos.tarefas({ cfg, diario: {}, chefe: { raid: { available: true, queuePosition: 3 } } }), [], 'já na fila');
  assert.deepEqual(eventos.tarefas({ cfg: {}, diario: { enabled: true, can_claim: true }, chefe: {} }), [], 'desligado não faz');
});

// As formas abaixo são as lidas na conta do dono em 17/12/2026 (`dailyTasks.list`, `quests.list`,
// `goals.list`), encurtadas.
const T = (completed, claimed) => ({ completed, claimed });

test('Eventos: resgata só as abas de tarefas com algo concluído e não resgatado', () => {
  const lista = {
    enabled: true,
    tasks: [T(true, true), T(true, false), T(false, false)],
    weekly: { enabled: true, tasks: [T(true, true), T(false, false)] },
    monthly: { enabled: true, tasks: [T(true, false)] },
  };
  assert.deepEqual(eventos.periodosProntos(lista), ['daily', 'monthly']);
  assert.deepEqual(eventos.periodosProntos({ ...lista, monthly: { ...lista.monthly, enabled: false } }), ['daily']);
  assert.deepEqual(eventos.periodosProntos({ ...lista, enabled: false }), [], 'tarefas desligadas no jogo');
  assert.deepEqual(eventos.periodosProntos(null), []);
  assert.deepEqual(eventos.periodosProntos({ enabled: true, tasks: [T(true, true)] }), [], 'tudo já resgatado');
});

test('Eventos: conta as metas prontas de captura e de derrota, e as quests da Jornada', () => {
  const metas = {
    data: [
      { species_id: 'ekans', capture_tiers: [T(true, false), T(true, true)], kill_tiers: [T(true, false), T(false, false)] },
      { species_id: 'caterpie', capture_tiers: [T(false, false)], kill_tiers: [] },
      { species_id: 'pidgey', elements: ['normal'], futuro_tiers: [T(true, false)] },
    ],
  };
  assert.equal(eventos.metasProntas(metas), 3, 'qualquer lista *_tiers conta, inclusive uma nova');
  assert.equal(eventos.metasProntas({ data: [] }), 0);
  assert.equal(eventos.metasProntas(null), 0);
  assert.equal(eventos.questsProntas({ data: [T(true, false), T(true, true), T(false, false)] }), 1);
  assert.equal(eventos.questsProntas(undefined), 0);
});

test('Eventos: cada resgate tem a sua agenda, e os padrões caem antes de cada virada', () => {
  const caixa = { exports: {} };
  new Function('module', ler('agenda.js'))(caixa);
  const agenda = caixa.exports;
  assert.deepEqual(eventos.LINHAS.map((l) => l.id), ['daily', 'weekly', 'monthly', 'extras', 'coleta', 'guilda', 'passe', 'ovos', 'novatos', 'votos', 'pacotes']);
  for (const l of eventos.LINHAS)
    assert.ok(agenda.valida({ modo: 'horarios', horarios: l.horarios, dias: l.dias }), `${l.nome}: o padrão não vale`);
  // Quinta, 17/12/2026, 11:00: a diária cai às 15h de hoje, a semanal no domingo 23h, a mensal no
  // dia 31 às 23h — e esta última está a mais de 14 dias, perto do limite do relógio.
  const agora = new Date(2026, 11, 17, 11, 0);
  const em = (l) => new Date(agora.getTime() + agenda.esperaDaAgenda({ horarios: l.horarios, dias: l.dias }, 0, agora, () => 0));
  const [d, w, m] = eventos.LINHAS;
  assert.deepEqual([em(d).getDate(), em(d).getHours()], [17, 15]);
  assert.deepEqual([em(w).getDay(), em(w).getDate(), em(w).getHours()], [0, 20, 23]);
  assert.deepEqual([em(m).getDate(), em(m).getHours()], [31, 23]);
  // Uma vez por janela: com a das 15h já feita, a próxima é a das 23h.
  const feita = new Date(2026, 11, 17, 15, 5).getTime();
  const depois = new Date(2026, 11, 17, 15, 6);
  const prox = new Date(depois.getTime() + agenda.esperaDaAgenda({ horarios: d.horarios, dias: d.dias }, feita, depois, () => 0));
  assert.equal(prox.getHours(), 23);
});

test('Eventos: quem vinha de dez em dez minutos chega com as mesmas coisas ligadas', () => {
  const de = eventos.migrar({ diario: true, tarefas: true, missoes: false, metas: true, chefe: false, ultimasRecompensas: 5 });
  assert.equal(de.diario, true);
  assert.deepEqual(Object.fromEntries(Object.entries(de.agendas).map(([k, v]) => [k, v.ligado])), { daily: true, weekly: true, monthly: true, extras: true, coleta: false, guilda: false, passe: false, ovos: false, novatos: false, votos: false, pacotes: false });
  assert.equal(de.agendas.daily.horarios, '10:00-10:10, 15:00-15:10, 23:00-23:10');
  assert.equal(eventos.migrar({}).agendas.daily.ligado, false, 'novo começa desligado');
  assert.equal(eventos.migrar(null).agendas.weekly.dias, 'dom');
  // O que a pessoa escolheu vence o padrão, e lixo não entra.
  const escolhido = eventos.migrar({ agendas: { monthly: { ligado: true, horarios: '08:00-08:05', dias: '1', ultima: 9 }, daily: { ligado: 'sim', horarios: 42 } } });
  assert.deepEqual(escolhido.agendas.monthly, { ligado: true, horarios: '08:00-08:05', dias: '1', ultima: 9 });
  assert.equal(escolhido.agendas.daily.ligado, false);
  assert.equal(escolhido.agendas.daily.horarios, eventos.LINHAS[0].horarios);
});

test('Eventos: a Fazenda e a Mina só são coletadas quando há o que pegar', () => {
  // A forma lida em 17/12/2026, encurtada: 71 guardados, nada raro.
  assert.deepEqual(eventos.coletaPronta({ data: { stored: 71, special: [] } }), { comum: true, especial: false });
  assert.deepEqual(eventos.coletaPronta({ data: { stored: 0, special: [{ item_id: 'prof_gem' }] } }), { comum: false, especial: true });
  assert.deepEqual(eventos.coletaPronta({ data: { stored: 0 } }), { comum: false, especial: false });
  assert.deepEqual(eventos.coletaPronta(null), { comum: false, especial: false });
  assert.deepEqual(eventos.INSTALACOES.map(([id]) => id), ['farm', 'mine']);
});

test('Eventos: as missões da guilda só são resgatadas quando o jogo diz que podem', () => {
  // A forma lida em 17/12/2026 na PokeCartel, encurtada: duas diárias cheias, o resto a meio.
  const lida = {
    data: {
      guild: { name: 'PokeCartel', level: 2 },
      missions: [
        { id: 'daily-kills-10000', progress: 10000, target: 10000, points: 1200, claimed: false, canClaim: true },
        { id: 'daily-captures-500', progress: 500, target: 500, points: 500, claimed: false, canClaim: true },
        { id: 'daily-contribution-500', progress: 0, target: 500, points: 250, claimed: false, canClaim: false },
        { id: 'weekly-dungeon-50', progress: 0, target: 50, points: 2000, claimed: false, canClaim: false },
        { id: 'velha', progress: 1, target: 1, points: 9, claimed: true, canClaim: true },
      ],
    },
  };
  assert.equal(eventos.guildaPronta(lida), 2);
  assert.equal(eventos.guildaPronta({ data: { guild: null, missions: lida.data.missions } }), 0, 'sem guilda, nada');
  assert.equal(eventos.guildaPronta(null), 0);
  assert.equal(eventos.guildaPronta({ data: { guild: {}, missions: 'lixo' } }), 0);
  // Doar e comprar na loja da guilda gastam: ficam fora da ponte.
  const ponte = ler('jogo-main.js');
  for (const gasta of ['donate', 'buy', 'create', 'apply']) assert.doesNotMatch(ponte, new RegExp(`^\\s*'guild\\.${gasta}',$`, 'm'), `guild.${gasta} não entra na lista`);
});

test('Eventos: o aviso do Arquipélago Laranja lê a forma medida e avisa uma vez por situação', () => {
  // A forma lida em 18/12/2026 (sexta) na PokeCartel, encurtada: o jogo ainda não abriu o evento.
  const regras = { weekdays: [5, 6, 0], open_hour: 0, close_hour: 24, attempts: 5, ticket_item_id: 'arquipelago_ticket' };
  const lida = { inGuild: true, state: { open: false, enabled: false, week: '2026-12-14', rules: regras, weekly_locked: false } };
  const A = (state, tickets) => eventos.lerArquipelago({ inGuild: true, state: { ...lida.state, ...state } }, tickets);
  assert.deepEqual(eventos.lerArquipelago(lida), { chave: 'desligado', texto: 'o jogo ainda não abriu o evento', avisar: false });
  assert.equal(eventos.lerArquipelago({ inGuild: false, state: { enabled: true, open: true } }).chave, 'sem-guilda');
  assert.equal(eventos.lerArquipelago(null).avisar, false);
  const fechado = A({ enabled: true });
  assert.equal(fechado.avisar, false);
  assert.match(fechado.texto, /sex, sáb, dom/);
  // Aberto: avisa, e a chave leva a semana — na semana seguinte avisa de novo.
  const aberto = A({ enabled: true, open: true }, 0);
  assert.equal(aberto.avisar, true);
  assert.equal(aberto.chave, 'aberto:2026-12-14');
  assert.match(aberto.texto, /nenhum ticket/);
  assert.notEqual(A({ enabled: true, open: true, week: '2026-12-21' }, 0).chave, aberto.chave);
  assert.doesNotMatch(A({ enabled: true, open: true }, NaN).texto, /ticket/, 'sem mochila lida, não inventa ticket');
  // A sala de espera da guilda é outra situação: outro aviso.
  const sala = A({ enabled: true, open: true, expedition: { status: 'lobby', attempts_left: 4 } }, 2);
  assert.equal(sala.avisar, true);
  assert.notEqual(sala.chave, aberto.chave);
  assert.match(sala.texto, /4 tentativa\(s\) · 2 ticket\(s\)/);
  assert.equal(A({ enabled: true, open: true, expedition: { status: 'lobby', joined: true } }).avisar, false, 'já dentro, não avisa');
  assert.equal(A({ enabled: true, open: true, expedition: { status: 'lobby', attempts_left: 0 } }).avisar, false, 'sem tentativas, não avisa');
  assert.equal(A({ enabled: true, open: true, weekly_locked: true }).avisar, false, 'já foi com outra guilda');
  // Os tickets vêm do inventory do state.sync.
  const st = { inventory: [{ itemId: 'awakening_point', qty: 500 }, { itemId: 'arquipelago_ticket', qty: 3 }] };
  assert.equal(eventos.ticketsDoArquipelago(st), 3);
  assert.equal(eventos.ticketsDoArquipelago({ inventory: [] }), 0);
  assert.equal(eventos.ticketsDoArquipelago(null), 0);
  // O carimbo do aviso é desta máquina: começa vazio e não entra no arquivo exportado.
  assert.equal(eventos.migrar({}).arqAvisado, '');
  assert.equal(eventos.migrar({}).arquipelago, false);
  assert.equal(eventos.migrar({ arquipelago: true }).arquipelago, true);
  const corpo = ler('eventos.js');
  const coletar = corpo.slice(corpo.indexOf('coletar: () => ({'), corpo.indexOf('aplicar: (d)'));
  assert.ok(coletar.includes('arquipelago: cfg.arquipelago,'));
  assert.ok(!coletar.includes('arqAvisado'), 'o carimbo não viaja');
  assert.match(corpo, /^\s*novo\.arqAvisado = cfg\.arqAvisado;$/m, 'importar não apaga o carimbo daqui');
  // Só ler: a ponte deixa passar arq.get e nada que entre, largue, empreste ou compre.
  const ponte = ler('jogo-main.js');
  assert.match(ponte, /^\s*'arq\.get',$/m);
  for (const age of ['join', 'start', 'lend', 'leave', 'abandon', 'buy', 'lever', 'collect', 'clue', 'pickTeam', 'representative'])
    assert.doesNotMatch(ponte, new RegExp(`'arq\\.${age}'`), `arq.${age} não entra na ponte`);
});

test('Eventos e Loja: espera de mais de ~24,8 dias dorme em pedaços em vez de disparar já', () => {
  assert.equal(eventos.LIMITE_DO_RELOGIO, 2 ** 31 - 1);
  assert.match(ler('eventos.js'), /setTimeout\(\(\) => \(ms > LIMITE_DO_RELOGIO \? agendar\(id\) : void disparar\(id\)\), Math\.min\(ms, LIMITE_DO_RELOGIO\)\)/);
  assert.match(ler('loja-rapida.js'), /setTimeout\(\(\) => \(ms > LIMITE \? agendar\(\) : void rodada\(\)\), Math\.min\(ms, LIMITE\)\)/);
});

test('Eventos: resgatar não gasta — a ponte não deixa fazer as tarefas por aqui', () => {
  const fonte = ler('eventos.js');
  const chamadas = [...fonte.matchAll(/jogo\.chamar\('([\w.]+)'/g)].map((m) => m[1]);
  for (const c of chamadas)
    assert.match(
      c,
      /^(daily\.(status|claim)|dailyTasks\.(list|claimAll)|quests\.(list|claimAll)|goals\.(list|claimAll)|guild\.(get|claimAll)|worldboss\.(state|entrar)|arq\.get|state\.sync|profession\.facility\.(view|collect|collect_special)|battlepass\.(passes|quests|claimAll)|pvp\.(missions|missionClaimAll)|journey\.(status|claim)|breeding\.(state|collect)|pokemon\.travar|votewheel\.(state|spin)|tcg\.open)$/,
      `${c} não é leitura nem resgate`,
    );
  // Da Fazenda e da Mina só se vê e se pega: melhorar, evoluir, trocar de trabalhador e acelerar
  // gastam, e ficam fora da ponte.
  const ponte = ler('jogo-main.js');
  for (const gasta of ['upgrade', 'evolve', 'switch', 'boost']) assert.ok(!ponte.includes(`'profession.facility.${gasta}'`), `${gasta} gasta`);
  assert.match(fonte, /'profession\.facility\.collect', \{ qty: 0, facility, \.\.\.pedido\(\) \}/, 'qty 0 é o pegar tudo do jogo');
  assert.match(fonte, /dailyTasks\.claimAll', \{ period, weekly: period === 'weekly' \}/, 'o mesmo pedido do botão do jogo');
});

// ------------------------------------------------------------------ Tarefas (17/12/2026)

const tarefa = (kind, progress, target, extra = {}) => ({ kind, progress, target, completed: progress >= target, claimed: false, ...extra });

test('Tarefas: falta o que a tarefa mais atrasada pede, entre diária, semanal e mensal', () => {
  const lista = {
    enabled: true,
    tasks: [tarefa('craft_item', 1, 5), tarefa('shard_sacrifice', 5, 5)],
    weekly: { tasks: [tarefa('craft_item', 1, 30), tarefa('safari_run', 0, 3)] },
    monthly: { tasks: [tarefa('craft_item', 0, 10, { claimed: true })] },
  };
  assert.equal(tarefas.faltando(lista, 'craft_item'), 29, 'a semanal pede mais que a diária');
  assert.equal(tarefas.faltando(lista, 'shard_sacrifice'), 0, 'feita não pede nada');
  assert.equal(tarefas.faltando(lista, 'safari_run'), 3);
  assert.equal(tarefas.faltando({ ...lista, enabled: false }, 'craft_item'), 0);
  assert.equal(tarefas.faltando(null, 'craft_item'), 0);
});

test('Tarefas: a Forja só usa Fragmentos, nunca dólar, e respeita o que se guarda', () => {
  // A receita lida em 17/12/2026, encurtada.
  const receita = { id: 'forjar_stone_elemental', unlocked: true, craftable: true, max_times: 79, inputs: [{ item_id: 'prof_stone_fragment', qty: 10, owned: 793 }] };
  assert.equal(tarefas.forjasPossiveis({ falta: 29, receita }), 29);
  assert.equal(tarefas.forjasPossiveis({ falta: 29, receita, guardar: 600 }), 19, '193 acima do guardado dão 19');
  assert.equal(tarefas.forjasPossiveis({ falta: 5, receita: { ...receita, gold_cost: 5000 } }), 0, 'receita que cobra dólar não entra');
  assert.equal(tarefas.forjasPossiveis({ falta: 5, receita: { ...receita, inputs: [...receita.inputs, { item_id: 'prof_gem', qty: 1, owned: 9 }] } }), 0, 'só Fragmento');
  assert.equal(tarefas.forjasPossiveis({ falta: 5, receita: { ...receita, unlocked: false } }), 0);
  assert.equal(tarefas.forjasPossiveis({ falta: 500, receita: { ...receita, max_times: 400, inputs: [{ item_id: 'prof_stone_fragment', qty: 10, owned: 99999 }] } }), 100, 'teto do jogo');
  // Falha gasta e não conta (medido: ~63 tentativas, 633 Fragmentos, 17 acertos): teto por rodada.
  assert.equal(tarefas.forjasPossiveis({ falta: 29, receita, teto: 10 }), 10);
  assert.equal(tarefas.forjasPossiveis({ falta: 29, receita, teto: 0 }), 0, 'zero desliga');
  assert.equal(tarefas.migrar({}).forjasPorRodada, 10);
  assert.equal(tarefas.migrar({ forjasPorRodada: 0 }).forjasPorRodada, 0);
  assert.equal(tarefas.migrar({ forjasPorRodada: 999 }).forjasPorRodada, 100);
  assert.equal(tarefas.migrar({ forjasPorRodada: 'x' }).forjasPorRodada, 10);
  const fonte = ler('tarefas.js');
  assert.match(fonte, /teto: cfg\.forjasPorRodada - tentativas/);
  assert.match(fonte, /\?\.shards, 1\)/, 'um giro por pedido: a tarefa conta pedidos');
});

test('Tarefas: só comum repetido vira Shard, e o melhor de cada espécie fica', () => {
  const c = (id, speciesId, qualityMult, extra = {}) => ({ id, speciesId, qualityMult, quality: 'comum', ...extra });
  const todos = [
    c('p1', 'pidgey', 1.2),
    c('p2', 'pidgey', 1.3),
    c('p3', 'pidgey', 1.25),
    c('p4', 'pidgey', 1.21, { shiny: true }),
    c('p5', 'pidgey', 1.22, { locked: true }),
    c('r1', 'rattata', 1.2),
    c('r2', 'rattata', 1.24, { quality: 'raro' }),
    c('e1', 'ekans', 1.1, { quality: 'epico' }),
    c('e2', 'ekans', 1.2),
    c('s1', 'charmander', 1.2, { origin: 'starter_gift' }),
    c('s2', 'charmander', 1.21),
    c('t1', 'caterpie', 1.2),
    c('t2', 'caterpie', 1.3),
    c('u1', 'unico', 1.0),
  ];
  const ids = (l) => l.map((x) => x.id);
  assert.deepEqual(ids(tarefas.escolherSacrificio(todos, new Set(['t1']), 10)), ['p1', 'r1', 'p3']);
  assert.deepEqual(ids(tarefas.escolherSacrificio(todos, new Set(), 2)), ['p1', 'r1'], 'os piores primeiro');
  assert.deepEqual(tarefas.escolherSacrificio(todos, new Set(), 0), []);
  assert.equal(tarefas.escolherSacrificio(Array.from({ length: 40 }, (_, i) => c(`x${i}`, 'x', 1 + i / 100)), new Set(), 99).length, tarefas.TETO_SACRIFICIO, 'nunca mais que o teto');
  for (const [nome, extra] of [['shiny', { shiny: true }], ['travado', { locked: true }], ['inicial', { starter: true }], ['não é comum', { quality: 'raro' }]])
    assert.equal(tarefas.motivoParaFicar(c('z', 'z', 1, extra)), nome);
  assert.equal(tarefas.motivoParaFicar(c('z', 'ditto', 1)), 'Ditto');
  assert.equal(tarefas.motivoParaFicar(c('z', 'z', 1, { migrationLockUntil: 2e12 }), new Set(), 1e12), 'trazido da conta antiga');
});

test('Tarefas: o giro gira o Shard mais baixo (o alto perto do teto o jogo recusa)', () => {
  assert.deepEqual(tarefas.planoDeGiro([{ cents: 120, qty: 3 }, { cents: 123, qty: 1 }], 2), { target_cents: 120, food_cents: 120, count: 2 });
  assert.deepEqual(tarefas.planoDeGiro([{ cents: 120, qty: 4 }, { cents: 127, qty: 2 }], 1), { target_cents: 120, food_cents: 120, count: 1 }, '127+120 o jogo recusou');
  assert.deepEqual(tarefas.planoDeGiro([{ cents: 120, qty: 1 }, { cents: 123, qty: 1 }, { cents: 127, qty: 1 }], 1), { target_cents: 123, food_cents: 120, count: 1 }, 'sem par, o segundo mais baixo come o primeiro');
  assert.deepEqual(tarefas.planoDeGiro([{ cents: 120, qty: 5 }], 3), { target_cents: 120, food_cents: 120, count: 3 }, 'um come os outros');
  assert.deepEqual(tarefas.planoDeGiro([{ cents: 120, qty: 2 }], 3), { target_cents: 120, food_cents: 120, count: 1 });
  assert.equal(tarefas.planoDeGiro([{ cents: 120, qty: 1 }], 3), null, 'um Shard só não gira');
  assert.equal(tarefas.planoDeGiro([], 3), null);
  assert.equal(tarefas.planoDeGiro([{ cents: 120, qty: 5 }], 0), null);
});

test('Tarefas: doação só em dólar, só com missão aberta e nunca abaixo da reserva', () => {
  const guilda = {
    guild: { name: 'PokeCartel' },
    missions: [
      { kind: 'contribution', progress: 0, target: 500, claimed: false, canClaim: false },
      { kind: 'contribution', progress: 100, target: 5000, claimed: false, canClaim: false },
      { kind: 'kill_count', progress: 0, target: 10000, claimed: false, canClaim: false },
    ],
    donations: [
      { id: 'gold-small', currency: 'gold', amount: 25000, dailyLimit: 5, usesToday: 0, available: true },
      { id: 'gold-large', currency: 'gold', amount: 250000, dailyLimit: 3, usesToday: 3, available: true },
      { id: 'diamond-small', currency: 'diamonds', amount: 5, dailyLimit: 3, usesToday: 0, available: true },
    ],
  };
  assert.equal(tarefas.contribuicaoFaltando(guilda), 4900);
  assert.equal(tarefas.contribuicaoFaltando({ ...guilda, guild: null }), 0, 'sem guilda');
  assert.equal(tarefas.doacaoPossivel({ guilda, ouro: 125000, reserva: 100000, opcaoId: 'gold-small' })?.id, 'gold-small');
  assert.equal(tarefas.doacaoPossivel({ guilda, ouro: 124999, reserva: 100000, opcaoId: 'gold-small' }), null, 'desceria da reserva');
  assert.equal(tarefas.doacaoPossivel({ guilda, ouro: 1e9, reserva: 0, opcaoId: 'gold-small' }), null, 'sem reserva, não doa');
  assert.equal(tarefas.doacaoPossivel({ guilda, ouro: 1e9, reserva: 1, opcaoId: 'gold-large' }), null, 'esgotada hoje');
  assert.equal(tarefas.doacaoPossivel({ guilda, ouro: 1e9, reserva: 1, opcaoId: 'diamond-small' }), null, 'diamante nunca');
  assert.equal(tarefas.migrar({ doacao: 'diamond-small' }).doacao, 'gold-small', 'a escolha guardada também não aceita diamante');
  // A ponte só doa pela ação que confere a moeda na lista do jogo.
  const ponte = ler('jogo-main.js');
  assert.doesNotMatch(ponte, /^\s*'guild\.donate',$/m, 'guild.donate cru fica fora da lista');
  assert.match(ponte, /if \(!opcao \|\| opcao\.currency !== 'gold'\) throw/);
});

test('Tarefas: Safari só com ticket e corrida a fazer', () => {
  const ov = { data: { tickets: 1, regions: [{ id: 'kanto', open: true }, { id: 'johto', open: false }] } };
  assert.equal(tarefas.regiaoDoSafari(ov, 3), 'kanto');
  assert.equal(tarefas.regiaoDoSafari({ data: { ...ov.data, tickets: 0 } }, 3), '');
  assert.equal(tarefas.regiaoDoSafari(ov, 0), '');
});

test('Tarefas: começa com a agenda desligada e a doação desligada, e importar não liga', () => {
  const novo = tarefas.migrar(null);
  assert.equal(novo.agenda.ligado, false);
  assert.equal(novo.partes.doar, false);
  assert.equal(novo.reserva, 100000);
  assert.equal(tarefas.migrar({ reserva: -5 }).reserva, 100000);
  const fonte = ler('tarefas.js');
  assert.match(fonte, /novo\.agenda\.ligado = false;/);
  assert.match(fonte, /setTimeout\(\(\) => \(ms > LIMITE_DO_RELOGIO \? agendar\(\) : void disparar\(\)\), Math\.min\(ms, LIMITE_DO_RELOGIO\)\)/);
  assert.match(fonte, /esperarAVez\(MINHA_VEZ, dizer\)/, 'entra na fila');
  // Só estas chamadas: nada de mercado, PvP, diamante ou loja.
  const chamadas = [...fonte.matchAll(/jogo\.chamar\('([\w.]+)'/g)].map((m) => m[1]);
  for (const ch of chamadas)
    assert.match(ch, /^(dailyTasks\.list|profession\.craft\.(list|make)|team\.slots|state\.sync|pc\.box|awakening\.(sacrifice|preview|shardSpin|refineStatus)|safari\.(overview|solo)|guild\.(get|doarDolares))$/, ch);
});

test('Cassino: lotes do jogo, nunca além do saldo', () => {
  assert.deepEqual(cassino.lotes({ quero: 25, preco: 250000, saldo: 1e9, porCompra: 10 }), [10, 10, 5]);
  assert.deepEqual(cassino.lotes({ quero: 25, preco: 250000, saldo: 14793, porCompra: 10 }), [], 'a conta do dono não paga uma');
  assert.deepEqual(cassino.lotes({ quero: 25, preco: 250000, saldo: 800000, porCompra: 10 }), [3]);
  assert.deepEqual(cassino.lotes({ quero: 5, preco: 0, saldo: 1e9, porCompra: 10 }), []);
  assert.ok(!/diamond/.test(ler('cassino.js')));
});

test('Raridades: só lê, shiny e melhor qualidade primeiro', () => {
  const l = raridades.linhas({
    equipe: [{ id: '1', speciesId: 'charmander', quality: 'comum', qualityMult: 1.29, ivs: { hp: 10 } }],
    mochila: [{ id: '2', speciesId: 'ariados', quality: 'mitico', qualityMult: 1.99 }, { id: '1', speciesId: 'charmander' }],
    deposito: [{ id: '3', speciesId: 'caterpie', quality: 'comum', qualityMult: 1.22, shiny: true }],
  });
  assert.deepEqual(l.map((x) => x.id), ['3', '2', '1']);
  assert.equal(l.find((x) => x.id === '1').onde, 'equipe');
  assert.doesNotMatch(ler('raridades.js'), /chamar\('(shop|creature|awakening|team)\./, 'não muda nada');
});

test('Layout: só escreve chaves de posição, com a forma que o jogo grava', () => {
  const r = layout.filtrar({
    jogo: {
      'pokepixel.win.pos.store': { x: 274, y: 0 },
      'pokepixel.win.size.store': { w: 860, h: 560 },
      'pokepixel.session': 'roubar',
      'pokepixel.win.pos.inv': { x: 'a', y: 1 },
      'pokepixel.win.pos.mais': { x: 1, y: 2, extra: 3 },
      'pokepixel.win.size.zero': { w: 0, h: 10 },
    },
    pacote: { 'lioncode:times:posicao': { x: 10, y: 20 }, 'lioncode:times:v2': [], 'lioncode:pokepixel:menu-pos': { x: 1, y: 1 } },
  });
  assert.deepEqual(Object.keys(r.jogo).sort(), ['pokepixel.win.pos.store', 'pokepixel.win.size.store'], 'a sessão do jogo nunca');
  assert.deepEqual(Object.keys(r.pacote).sort(), ['lioncode:pokepixel:menu-pos', 'lioncode:times:posicao'], 'os times não');
});

test('Sem gráfico: devolve o ritmo do jogo ao desligar, e não pisa o atalho do Ginásio', () => {
  assert.match(semGrafico, /window\.requestAnimationFrame = ativo \? rafLento : rafOriginal;/);
  assert.match(semGrafico, /if \(!e\.altKey \|\| !e\.shiftKey/, 'só com Shift');
  assert.match(ler('gym.js'), /if \(!e\.altKey \|\| e\.shiftKey/, 'o Ginásio ignora Alt+Shift');
  const m = JSON.parse(ler('manifest.json'));
  assert.ok(m.content_scripts.find((b) => b.world === 'MAIN').js.includes('sem-grafico.js'), 'roda no mundo da página');
});

test('Arena: só os ataques grátis, nunca diamante nem ticket', () => {
  const fonte = ler('arena.js');
  assert.match(fonte, /max_tickets: 0,\s*max_diamonds: 0,/);
  assert.doesNotMatch(fonte, /pvp\.defense\.refresh|extra_used|max_diamonds: [^0]/, 'nem atualizar rivais, nem extra pago');
  const st = (x) => ({ enabled: true, rules: { team_size: 6, require_defense_to_attack: true }, defense: { complete: true }, attempts: { remaining: 5 }, opponents: [{ trainer_id: 'a', name: 'A', power: 3577 }, { trainer_id: 'b', name: 'B', power: 2673 }], ...x });
  const seis = ['1', '2', '3', '4', '5', '6'];
  assert.equal(arena.motivoParaNao(st({}), seis), '');
  assert.match(arena.motivoParaNao(st({ defense: { complete: false, valid_count: 0, required: 6 } }), seis), /defesa/, 'a conta do dono, medida em 14/12/2026');
  assert.match(arena.motivoParaNao(st({ attempts: { remaining: 0, extra_remaining: 5 } }), seis), /acabaram/, 'os extras são pagos: não conta');
  assert.match(arena.motivoParaNao(st({}), ['1']), /6 Pokémon/);
  assert.equal(arena.escolherRival(st({}).opponents).trainer_id, 'b', 'o de menor poder');
  assert.equal(arena.escolherRival([{ trainer_id: 'a', used: true }]), null);
});

test('Senha: só aparece na tela de login, nunca em trocar senha nem em excluir conta', () => {
  const C = (type, autocomplete = '') => ({ type, autocomplete });
  assert.equal(senha.ehLogin([C('email', 'email'), C('password', 'current-password')]), true, 'o login do jogo novo');
  assert.equal(senha.ehLogin([C('text', 'username'), C('password'), C('checkbox')]), true, 'lembrar-me não conta');
  // Os três formulários de senha das configurações da conta, lidos no código do jogo em 14/12/2026:
  assert.equal(senha.ehLogin([C('password', 'current-password'), C('password', 'new-password'), C('password', 'new-password')]), false, 'trocar a senha');
  assert.equal(senha.ehLogin([C('password', 'current-password'), C('text', 'one-time-code')]), false, 'verificação em duas etapas');
  assert.equal(senha.ehLogin([C('text', 'off'), C('password', 'current-password'), C('text', 'one-time-code')]), false, 'excluir a conta');
  assert.equal(senha.ehLogin([C('password')]), false, 'só a senha');
  assert.equal(senha.ehLogin([C('password', 'new-password'), C('email', 'email')]), false, 'cadastro');
  assert.match(ler('senha.js'), /if \(!form\) return false;/, 'sem formulário, fica de fora');
});

test('Ocultar popups: fecha só a vitrine de pacotes do login, pelo X do jogo', () => {
  const popups = carregar('ocultar-popups.js');
  assert.equal(popups.JANELA_DO_LOGIN, 60000);
  assert.equal(popups.aindaNoLogin(0, 1000), false, 'antes do login não conta');
  assert.equal(popups.aindaNoLogin(1000, 1000 + 59000), true);
  assert.equal(popups.aindaNoLogin(1000, 1000 + 61000), false, 'depois do primeiro minuto, a janela aberta de propósito fica');
  const ponte = ler('jogo-main.js');
  const acao = ponte.slice(ponte.indexOf("async 'janela.fecharPacotes'"), ponte.indexOf("async 'cacada.estado'"));
  assert.match(acao, /closeWindow\('founder'\)/);
  assert.doesNotMatch(acao, /buy|checkout|purchase|focusWindow|mountWindow|\.call\(/i, 'só fecha: não compra nem abre');
  assert.equal((acao.match(/closeWindow\(/g) || []).length, 1, 'uma janela só');
  assert.match(ler('ocultar-popups.js'), /'janela\.fecharPacotes'/);
});
