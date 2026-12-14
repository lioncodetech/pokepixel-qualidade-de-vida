// Loja rápida: comprar pokébolas, poções e revives num clique — refeita para o jogo novo
// (14/12/2026).
//
// ONDE FICA A LOJA. No jogo novo a loja do Mark virou a aba **Dólar** da Loja (botão Loja da barra
// de baixo), com Pokébolas, Poções, Revives e Utilitários. A lista não precisa de ser lida da tela:
// `catalog.items` traz os 2015 itens do jogo, e os da loja têm `in_shop: true` — dez, medidos em
// 14/12/2026, com os mesmos preços da tela (Poké Ball $5, Great Ball $12, Ultra Ball $35, …).
//
// COMO SE COMPRA. Pela mesma chamada do botão Comprar do jogo: `shop.buy { itemId, qty }`. Medido:
// 1 Poké Ball levou o estoque de 762 a 763 e o saldo de 14.803 a 14.798, e a resposta traz o saldo
// novo (`{ gold }`). O estoque e o saldo vêm de `state.sync` (`inventory` e `trainer.gold`).
//
// O QUE ELA NÃO FAZ. Não compra sozinha. O jogo novo tem a compra automática ("Auto Refil"), mas
// exclusiva do VIP Hunt; refazê-la aqui é uma decisão do dono, ainda por tomar. Também não toca na
// loja de diamantes nem em nada que custe dinheiro de verdade: só itens com `in_shop`, pagos em
// dólar do jogo.
(() => {
  'use strict';

  /** O teto de um clique. Mais do que isto é quase sempre um zero a mais. */
  const TETO = 10000;

  /**
   * Quanto comprar, de verdade, neste clique. Pura — é a conta que gasta o dinheiro.
   * Nunca mais do que o saldo paga, nunca mais do que o teto, nunca menos de 1.
   */
  const quantoComprar = ({ pedido, preco, saldo }) => {
    const p = Number(preco);
    if (!(p > 0)) return { qty: 0, motivo: 'sem preço' };
    const quer = Math.min(TETO, Math.max(1, Math.round(Number(pedido) || 0)));
    const cabem = Math.floor(Number(saldo) / p);
    if (!Number.isFinite(cabem) || cabem < 1) return { qty: 0, motivo: 'sem dinheiro' };
    return { qty: Math.min(quer, cabem), motivo: cabem < quer ? 'cortado pelo saldo' : '' };
  };

  /** As abas da tela do jogo, na ordem dela. */
  const GRUPOS = [
    ['capsule', 'Pokébolas'],
    ['potion', 'Poções'],
    ['revive', 'Revives'],
  ];
  const grupoDe = (tipo) => GRUPOS.find(([t]) => t === tipo)?.[1] || 'Utilitários';

  if (typeof module === 'object' && module) module.exports = { quantoComprar, grupoDe, TETO };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'loja-rapida', nome: 'Loja rápida', atalhos: 'Alt+C esconde · Alt+V mostra' }, () => {
    'use strict';

    const CHAVE = 'lioncode:loja-rapida:v2';
    const MINHA_VEZ = 'loja-rapida';
    const { jogo, escapar } = globalThis.PPX;

    const PADRAO = { quantidades: {}, confirmar: true };
    const cfg = { ...PADRAO, ...(globalThis.PPX.lerChave(CHAVE, null) || {}) };
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);

    let itens = [];
    let saldo = null;
    let estoque = {};
    let ocupado = false;

    const moeda = (n) => Number(n || 0).toLocaleString('pt-BR');

    const lerCatalogo = async () => {
      if (itens.length) return;
      const r = await jogo.chamar('catalog.items');
      const ordem = (t) => {
        const i = GRUPOS.findIndex(([g]) => g === t);
        return i < 0 ? GRUPOS.length : i;
      };
      itens = (r?.items || [])
        .filter((x) => x && x.in_shop === true && Number(x.price) > 0)
        .map((x) => ({ id: String(x._id), nome: String(x.name || x._id), tipo: String(x.type || ''), preco: Number(x.price) }))
        .sort((a, b) => ordem(a.tipo) - ordem(b.tipo) || a.preco - b.preco);
    };

    const lerConta = async () => {
      const st = await jogo.chamar('state.sync');
      saldo = Number(st?.trainer?.gold);
      estoque = {};
      for (const x of st?.inventory || []) estoque[x.itemId] = Number(x.qty) || 0;
    };

    // ------------------------------------------------------------- o painel

    const { corpo, dizer } = globalThis.PPX.painel({
      id: 'loja-rapida',
      titulo: 'Loja rápida',
      largura: 300,
      canto: { right: '16px', bottom: '80px' },
    });
    corpo.innerHTML = `
      <div class="nota" data-saldo>Lendo a loja…</div>
      <div class="lista" data-lista></div>
      <label><input type="checkbox" data-confirmar> Pedir confirmação antes de comprar</label>
      <div class="botoes"><button class="b" data-reler>Reler saldo e estoque</button></div>`;
    const $ = (s) => corpo.querySelector(s);

    const desenhar = () => {
      $('[data-saldo]').textContent = Number.isFinite(saldo) ? `Saldo: $${moeda(saldo)}` : 'Saldo não lido.';
      $('[data-confirmar]').checked = cfg.confirmar !== false;
      const lista = $('[data-lista]');
      if (!itens.length) {
        lista.innerHTML = '<div class="vazio">A loja ainda não foi lida.</div>';
        return;
      }
      let grupo = '';
      lista.innerHTML = itens
        .map((it) => {
          const g = grupoDe(it.tipo);
          const titulo = g !== grupo ? `<div class="nota" style="margin-top:4px">${escapar(g)}</div>` : '';
          grupo = g;
          const qtd = cfg.quantidades[it.id] || 10;
          return `${titulo}
          <div class="linha">
            <span class="nome" title="${escapar(it.nome)}">${escapar(it.nome)}
              <small>$${moeda(it.preco)} · tem ${moeda(estoque[it.id] || 0)}</small></span>
            <input type="number" min="1" max="${TETO}" step="1" value="${qtd}" data-qtd="${escapar(it.id)}" style="flex:none;width:72px">
            <button class="b" data-comprar="${escapar(it.id)}" ${ocupado ? 'disabled' : ''}>Comprar</button>
          </div>`;
        })
        .join('');
    };

    const atualizar = async () => {
      try {
        await lerCatalogo();
        await lerConta();
      } catch (e) {
        dizer(`Não consegui ler a loja: ${e.message}`, true);
      }
      // Não redesenha com o dono a escrever numa quantidade: apagaria o que está a ser escrito.
      if (!corpo.contains(document.activeElement) || document.activeElement?.type !== 'number') desenhar();
    };

    const comprar = async (id) => {
      if (ocupado) return;
      const it = itens.find((x) => x.id === id);
      if (!it) return;
      ocupado = true;
      desenhar();
      let soltar = null;
      try {
        // Lê o saldo AGORA: o da tela pode ter ficado velho com a caçada a render.
        await lerConta();
        const plano = quantoComprar({ pedido: cfg.quantidades[id] || 10, preco: it.preco, saldo });
        if (!plano.qty) return dizer(plano.motivo === 'sem dinheiro' ? `O saldo não paga um ${it.nome}.` : 'Sem preço.', true);
        const custo = plano.qty * it.preco;
        const aviso = plano.motivo ? ` (o saldo só paga ${moeda(plano.qty)})` : '';
        if (cfg.confirmar !== false && !confirm(`Comprar ${moeda(plano.qty)} ${it.nome} por $${moeda(custo)}?${aviso}`))
          return dizer('Compra cancelada.');
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        const antes = saldo;
        dizer(`Comprando ${moeda(plano.qty)} ${it.nome}…`);
        const r = await jogo.chamar('shop.buy', { itemId: id, qty: plano.qty });
        // O saldo é quem conta: uma resposta sem gasto não é compra.
        const depois = Number(r?.gold);
        if (Number.isFinite(depois) && depois >= antes) return dizer('O jogo respondeu, mas o saldo não mudou: nada foi comprado.', true);
        if (Number.isFinite(depois)) saldo = depois;
        estoque[id] = (estoque[id] || 0) + plano.qty;
        dizer(`Comprado: ${moeda(plano.qty)} ${it.nome} por $${moeda(Number.isFinite(depois) ? antes - depois : custo)}.`);
      } catch (e) {
        dizer(`Não consegui comprar: ${e.message}`, true);
      } finally {
        if (soltar) soltar();
        ocupado = false;
        desenhar();
      }
    };

    $('[data-lista]').addEventListener('change', (e) => {
      const id = e.target?.dataset?.qtd;
      if (!id) return;
      const n = Math.min(TETO, Math.max(1, Math.round(Number(e.target.value)) || 1));
      e.target.value = n;
      cfg.quantidades[id] = n;
      gravar();
    });
    $('[data-lista]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-comprar]');
      if (b) void comprar(b.dataset.comprar);
    });
    $('[data-confirmar]').addEventListener('change', (e) => {
      cfg.confirmar = e.target.checked === true;
      gravar();
    });
    $('[data-reler]').addEventListener('click', () => void atualizar());

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'loja-rapida',
      nome: 'Loja rápida',
      // Viajam as quantidades e a confirmação. Saldo e estoque são o retrato desta conta.
      coletar: () => ({ quantidades: { ...cfg.quantidades }, confirmar: cfg.confirmar !== false }),
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a compra terminar antes de importar');
        const q = {};
        for (const [id, n] of Object.entries(d?.quantidades || {})) {
          const v = Math.round(Number(n));
          if (/^[\w-]{1,60}$/.test(id) && v >= 1 && v <= TETO) q[id] = v;
        }
        cfg.quantidades = q;
        cfg.confirmar = d?.confirmar !== false;
        gravar();
        desenhar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    addEventListener('keydown', (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k !== 'c' && k !== 'v') return;
      e.preventDefault();
      const el = document.getElementById('lioncode-loja-rapida');
      if (el) el.style.display = k === 'v' ? 'block' : 'none';
      globalThis.PPX?.anotar?.('loja-rapida', k === 'v');
    });

    void atualizar();
  });
})();
