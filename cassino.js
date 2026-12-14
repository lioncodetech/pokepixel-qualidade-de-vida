// Cassino: compra Eevees misteriosas em lote, até a quantidade pedida, e para quando o dinheiro
// acaba — refeito para o jogo novo (14/12/2026).
//
// O QUE O JOGO NOVO DIZ, medido na conta do dono:
//
//   casino.get → { enabled, gold, unit_price: 250000, max_per_purchase: 10, species_id: "eevee",
//                  shiny_odds_1_in: 40000 }
//   casino.buyEevee { quantity } → compra direto, sem a animação de cartas da 1.41.
//
// Em 14/12/2026 o Cassino estava FECHADO no jogo (`enabled: false`). A ferramenta diz isso e não
// tenta. Paga só em dólar do jogo; e confere cada compra pelo saldo.
(() => {
  'use strict';

  /** As compras a fazer: lotes de até `porCompra`, sem passar do que o saldo paga. Pura. */
  const lotes = ({ quero, preco, saldo, porCompra }) => {
    const p = Number(preco);
    const max = Math.max(1, Math.min(10, Number(porCompra) || 1));
    let cabem = p > 0 ? Math.floor(Number(saldo) / p) : 0;
    if (!Number.isFinite(cabem)) cabem = 0;
    let falta = Math.max(0, Math.min(Math.round(Number(quero) || 0), cabem, 1000));
    const fora = [];
    while (falta > 0) {
      const n = Math.min(max, falta);
      fora.push(n);
      falta -= n;
    }
    return fora;
  };

  if (typeof module === 'object' && module) module.exports = { lotes };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'cassino', nome: 'Cassino', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const CHAVE = 'lioncode:cassino:v2';
    const MINHA_VEZ = 'cassino';
    const { jogo } = globalThis.PPX;
    const cfg = { quero: 10, ...(globalThis.PPX.lerChave(CHAVE, null) || {}) };
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    const moeda = (n) => Number(n || 0).toLocaleString('pt-BR');
    let ocupado = false;
    let parar = false;

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'cassino', titulo: 'Cassino', largura: 260, canto: { right: '320px', top: '120px' } });
    corpo.innerHTML = `
      <div class="nota" data-info>…</div>
      <label>Quantas Eevees <input type="number" min="1" max="1000" data-quero style="width:72px"></label>
      <div class="botoes"><button class="b" data-comprar>Comprar</button><button class="b" data-parar disabled>Parar</button></div>`;
    const $ = (s) => corpo.querySelector(s);
    $('[data-quero]').value = cfg.quero;

    const ler = async () => {
      const c = await jogo.chamar('casino.get');
      $('[data-info]').textContent = c?.enabled
        ? `Eevee a $${moeda(c.unit_price)} · até ${c.max_per_purchase} por compra · saldo $${moeda(c.gold)} (paga ${Math.floor(c.gold / c.unit_price)})`
        : 'O Cassino está fechado no jogo agora.';
      return c;
    };

    $('[data-quero]').addEventListener('change', (e) => {
      cfg.quero = Math.min(1000, Math.max(1, Math.round(Number(e.target.value)) || 1));
      e.target.value = cfg.quero;
      gravar();
    });
    $('[data-parar]').addEventListener('click', () => {
      parar = true;
    });
    $('[data-comprar]').addEventListener('click', async () => {
      if (ocupado) return;
      ocupado = true;
      parar = false;
      $('[data-comprar]').disabled = true;
      $('[data-parar]').disabled = false;
      let soltar = null;
      try {
        const c = await ler();
        if (!c?.enabled) return dizer('O Cassino está fechado no jogo.', true);
        const plano = lotes({ quero: cfg.quero, preco: c.unit_price, saldo: c.gold, porCompra: c.max_per_purchase });
        if (!plano.length) return dizer('O saldo não paga uma Eevee.', true);
        const total = plano.reduce((a, n) => a + n, 0);
        if (!confirm(`Comprar ${total} Eevee(s) por $${moeda(total * c.unit_price)}?`)) return dizer('Cancelado.');
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        let compradas = 0;
        for (const n of plano) {
          if (parar) break;
          const antes = Number((await jogo.chamar('casino.get'))?.gold);
          await jogo.chamar('casino.buyEevee', { quantity: n });
          const depois = Number((await jogo.chamar('casino.get'))?.gold);
          if (!(depois < antes)) {
            dizer('O jogo respondeu, mas o saldo não baixou: parei.', true);
            break;
          }
          compradas += n;
          dizer(`Compradas ${compradas} de ${total}…`);
        }
        dizer(`${parar ? 'Parado' : 'Pronto'}: ${compradas} Eevee(s).`);
        await ler();
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
      } finally {
        if (soltar) soltar();
        ocupado = false;
        $('[data-comprar]').disabled = false;
        $('[data-parar]').disabled = true;
      }
    });

    void ler().catch(() => {});
  });
})();
