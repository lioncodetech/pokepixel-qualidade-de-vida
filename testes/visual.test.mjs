// O visual dos painéis, prendido num sítio só.
//
// Os valores estavam escritos à mão em doze ficheiros e tinham derivado em duas famílias quase
// iguais — fundo #10151e contra #11161f, borda #2a3240 contra #2a3244, cantos 12 contra 10 px,
// letra 12 contra 13 px. Perto demais para parecer escolha, longe demais para passar
// despercebido: lê-se como engano. E só quatro dos doze tinham tecto de altura, por isso os
// outros oito podiam crescer para fora da tela — medido em 30/10/2026, o Ginásio chegou a
// 1185 px numa tela de 785, com o campo do reset e o botão de parar inalcançáveis.
//
// Esta banca existe para a próxima pessoa não voltar a escrever um hex no sítio errado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const ler = (nome) => readFileSync(new URL(existsSync(new URL(`../${nome}`, import.meta.url)) ? `../${nome}` : `../legado/${nome}`, import.meta.url), 'utf8');

/** Um painel por ficheiro, com a id que ele usa na página. */
const PAINEIS = [
  ['legado/arena.js', 'lioncode-arena'],
  ['legado/eventos.js', 'lioncode-eventos'],
  ['legado/gym.js', 'lioncode-gym'],
  ['ilhas.js', 'lioncode-ilhas'],
  ['legado/layout-padrao.js', 'lioncode-layout-padrao'],
  ['legado/loja-rapida.js', 'lioncode-loja-rapida'],
  ['legado/rampage.js', 'lioncode-rampage'],
  ['legado/raridades.js', 'lioncode-raridades'],
  ['legado/venda-rapida.js', 'lioncode-venda-rapida'],
];

/** A regra de raiz do painel: do `#id {` até ao `}` que a fecha. */
function regraDaRaiz(fonte, id) {
  const abre = fonte.indexOf(`#${id} {`) >= 0 ? fonte.indexOf(`#${id} {`) : fonte.indexOf(`#${id}{`);
  assert.ok(abre >= 0, `não achei a regra de raiz de #${id}`);
  const corpo = fonte.slice(abre);
  return corpo.slice(0, corpo.indexOf('}'));
}

test('o nucleo publica os valores partilhados, e no documento', () => {
  const nucleo = ler('nucleo.js');
  for (const v of ['--ppx-fundo', '--ppx-texto', '--ppx-borda', '--ppx-raio', '--ppx-fonte', '--ppx-sombra', '--ppx-teto'])
    assert.ok(nucleo.includes(v), `falta ${v}`);
  // No documento, e não no shadow root do menu: o menu é fechado e os painéis vivem na página,
  // por isso uma regra lá dentro nunca chegaria a eles.
  const bloco = nucleo.slice(nucleo.indexOf('const porValores'));
  assert.match(bloco.slice(0, bloco.indexOf('};')), /document\.head \|\| document\.documentElement/);
});

for (const [ficheiro, id] of PAINEIS) {
  test(`${id} usa os valores partilhados e tem tecto`, () => {
    const raiz = regraDaRaiz(ler(ficheiro), id);
    for (const [prop, valor] of [
      ['background', '--ppx-fundo'],
      ['color', '--ppx-texto'],
      ['border', '--ppx-borda'],
      ['border-radius', '--ppx-raio'],

      ['box-shadow', '--ppx-sombra'],
    ])
      assert.ok(
        raiz.includes(`var(${valor})`) && new RegExp(prop + ':').test(raiz),
        `${id}: ${prop} nao usa ${valor}`,
      );
    // A letra vale pelas duas: a normal e a densa. Densidade e' uma escolha — os paineis com
    // listas e tabelas sao apertados de proposito —, e o que nao pode e' ser um numero escrito a
    // mao, que e' como a deriva recomeca.
    // Sem espacos: tres dos paineis trazem o CSS minificado numa linha so'.
    const juntas = raiz.replace(/\s+/g, '');
    assert.ok(
      juntas.includes('font:var(--ppx-fonte)') || juntas.includes('font:var(--ppx-fonte-densa)'),
      `${id}: a letra nao vem dos valores partilhados`,
    );
    // Nenhum painel pode crescer para fora da tela, e o que transborda tem de rolar.
    assert.match(raiz, /max-height:\s*var\(--ppx-teto\)/, `${id} não tem tecto de altura`);
    // Duas formas de nao transbordar, e as duas valem. A raiz a rolar e' a mais simples; a
    // coluna com o corpo a rolar e' melhor, porque prende o cabecalho — quem rola o painel
    // inteiro perde de vista o botao de fechar. O que nao vale e' nenhuma das duas.
    const raizRola = /overflow(-y)?:\s*auto/.test(raiz);
    const fonte = ler(ficheiro);
    const abreCorpo = fonte.indexOf('#' + id + ' .corpo {');
    const corpoRola =
      raiz.includes('flex-direction: column') &&
      abreCorpo >= 0 &&
      fonte.slice(abreCorpo, fonte.indexOf('}', abreCorpo)).includes('overflow-y: auto');
    assert.ok(raizRola || corpoRola, `${id} transborda sem rolar`);
  });
}

test('nenhuma raiz de painel volta a escrever os valores a mao', () => {
  // As duas famílias antigas, pelos hexes que as separavam. Um deles de volta numa raiz quer
  // dizer que a deriva recomeçou.
  for (const [ficheiro, id] of PAINEIS) {
    const raiz = regraDaRaiz(ler(ficheiro), id);
    for (const hex of ['#10151e', '#11161f', '#e6e9ef', '#e7edf6', '#2a3240', '#2a3244'])
      assert.doesNotMatch(raiz, new RegExp(hex), `${id} voltou a escrever ${hex} à mão`);
  }
});

test('o menu das ferramentas tambem tem largura e tecto', () => {
  // Os doze painéis ganharam tecto em 30/10/2026 e o menu ficou de fora — e foi ele que falhou
  // a seguir. **Medido na banca em 05/11/2026**, numa tela de 1172x830 com as dezoito ferramentas
  // registadas: o menu media **1156x880**. Os nomes de um lado da tela e as chaves do outro,
  // porque a largura era `auto` entre um `right` e um `left` que o navegador resolveu pela posição
  // estática; e as primeiras entradas acima da borda de cima, porque dezoito ferramentas não cabem
  // numa tela de portátil e nada as mandava rolar. Ver `testes/banca-menu.html`.
  const nucleo = ler('nucleo.js');
  const regra = nucleo.slice(nucleo.indexOf('.menu { display: none;'));
  const corpo = regra.slice(0, regra.indexOf('}'));
  assert.match(corpo, /width: \d+px/, 'a largura do menu voltou a ser auto');
  assert.match(corpo, /max-height: calc\(100vh - \d+px\)/, 'o menu pode crescer para fora da tela');
  // O tecto sozinho corta a lista em vez de a fazer rolar: quem tem tecto tem de ter rolagem, e
  // um filho de flex só encolhe abaixo do conteúdo com `min-height: 0`.
  const lista = nucleo.slice(nucleo.indexOf('.menu ul {'));
  const corpoLista = lista.slice(0, lista.indexOf('}'));
  assert.match(corpoLista, /overflow-y: auto/, 'a lista do menu não rola');
  assert.match(corpoLista, /min-height: 0/, 'sem isto o tecto não produz rolagem nenhuma');
});

test('a roda do rato rola o que e nosso, mesmo com a pagina a trava-la', () => {
  // **Relatado em 05/11/2026**, com a 1.39.1 instalada: no menu, a barra lateral arrastava e a
  // roda não fazia nada. A página do jogo escuta `wheel` e chama `preventDefault` — é assim que
  // ela dá zoom no mapa —, e isso cancela a rolagem de qualquer coisa por baixo. Não dá para
  // desfazer o `preventDefault` de outro; dá para não depender dele, rolando à mão.
  const nucleo = ler('nucleo.js');
  const bloco = nucleo.slice(nucleo.indexOf("document.addEventListener(\n    'wheel',"));
  const ate = bloco.slice(0, bloco.indexOf('  );') + 4);
  assert.match(ate, /passive: false, capture: true/, 'sem isto o travão da página ganha');
  assert.match(ate, /scrollTop \+=/, 'a rolagem deixou de ser feita à mão');
  // Só o que é nosso. Fora dos nossos painéis a roda é do jogo, e fica do jogo.
  assert.match(ate, /lioncode-/, 'o atalho passou a mexer na roda da página inteira');
  // `deltaMode` 1 é em linhas e 2 em páginas: sem converter, um rato que reporte linhas andaria
  // três pixels por volta.
  assert.match(nucleo, /PASSO_RODA = \{ 0: 1, 1: 16, 2: 100 \}/);
});

test('o painel do ginasio e mostrado sem matar a propria coluna', () => {
  // A folha do Ginásio diz `display: flex` com coluna, e é disso que vive a rolagem: cabeçalho
  // preso, só o corpo a rolar. Um `block` escrito no `mostrar` ganha à folha — e então o tecto só
  // cortava o conteúdo. **Medido em 05/11/2026**, numa tela de 420: painel 384, corpo 626, com o
  // fim inalcançável. É o único painel do pacote com esta arquitetura; os outros são bloco.
  const gym = ler('legado/gym.js');
  assert.match(gym, /painel\.style\.display = aVista \? '' : 'none';/);
  assert.doesNotMatch(gym, /painel\.style\.display = aVista \? 'block'/);
  const corpo = gym.slice(gym.indexOf('#lioncode-gym .corpo { overflow-y'));
  assert.match(corpo.slice(0, corpo.indexOf('}')), /min-height: 0/);
});

test('a janela partilhada do jogo novo usa os valores partilhados e tem tecto', () => {
  // Times, Caçadas e Escada (refeitos em 14/12/2026) não desenham a própria janela: usam a do
  // `painel.js`. A regra dela vale pelas três.
  const fonte = ler('painel.js');
  const raiz = fonte.slice(fonte.indexOf('.ppx-painel{'), fonte.indexOf('}', fonte.indexOf('.ppx-painel{')));
  for (const v of ['--ppx-fundo', '--ppx-texto', '--ppx-borda', '--ppx-raio', '--ppx-fonte', '--ppx-sombra', '--ppx-teto'])
    assert.ok(raiz.includes(`var(${v})`), `.ppx-painel não usa ${v}`);
  assert.match(raiz, /overflow:auto/);
  // Medido em 14/12/2026 nas Caçadas: um item de grelha tem `min-width: auto`, e a linha com um
  // nome comprido empurrou Ir e × para fora da janela. É a mesma lição da agenda, de 05/11/2026.
  assert.match(fonte, /\.ppx-painel \.lista\{display:grid;grid-template-columns:minmax\(0,1fr\)/);
  for (const f of ['times.js', 'cacadas.js', 'escada.js']) assert.match(ler(f), /PPX\.painel\(\{/, `${f} usa a janela partilhada`);
});
