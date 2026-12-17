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
// COMPRAR SOZINHA (17/12/2026, pedido do dono: "que nem fazia antes", como a 1.41). O jogo novo
// tem a compra automática ("Auto Refil"), mas só para o VIP Hunt. Aqui cada item ganha um "ter":
// quanto se quer ter dele. Ligada, a loja roda **a cada X a Y minutos** (sorteado a cada volta) ou
// **uma vez dentro de cada janela de horário**, nos dias escolhidos (o calendário é o `agenda.js`,
// o mesmo da Venda rápida e do Ginásio). Em cada rodada o alvo de cada item é sorteado dentro da
// margem de ± % — senão a mochila terminaria sempre no mesmo número redondo — e compra-se só a
// diferença para o que já se tem, nunca gastando abaixo da reserva. A conta é `planoDeCompra`,
// pura e testada.
//
// O QUE ELA NÃO FAZ. Não toca na loja de diamantes nem em nada que custe dinheiro de verdade: só
// itens com `in_shop`, pagos em dólar do jogo.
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

  /** A margem máxima, em %: mais do que isto deixa de ser "variar" e vira outro alvo. */
  const MARGEM_MAX = 50;

  /** O alvo desta rodada: `alvo` ± `margemPct`%, sorteado. Pura, com o sorteio por parâmetro. */
  const alvoSorteado = (alvo, margemPct, sorte = Math.random) => {
    const m = Math.min(MARGEM_MAX, Math.max(0, Number(margemPct) || 0)) / 100;
    return Math.max(0, Math.round(alvo * (1 + (sorte() * 2 - 1) * m)));
  };

  /**
   * O que comprar nesta rodada. Pura — é a conta que gasta o dinheiro sem ninguém a clicar.
   *
   * - `alvos[id]` é quanto se quer **ter**; ausente ou 0 é "não comprar este".
   * - O alvo é sorteado dentro de ± `margemPct`% e compra-se só a diferença para o que já se tem:
   *   ter mais do que o alvo não devolve nada, apenas não compra.
   * - `reserva` é o saldo que nunca se gasta: a soma das compras da rodada cabe em
   *   `saldo - reserva`, item a item, na ordem da loja (Pokébolas primeiro).
   * - Cada compra passa pelo mesmo `quantoComprar` do botão: teto de 10.000 por chamada.
   */
  const planoDeCompra = ({ itens, alvos, estoque, saldo, reserva = 0, margemPct = 0, sorte = Math.random }) => {
    const plano = [];
    let livre = Number(saldo) - Math.max(0, Number(reserva) || 0);
    if (!Number.isFinite(livre) || livre <= 0) return plano;
    for (const it of itens || []) {
      const alvo = Math.round(Number(alvos?.[it.id]) || 0);
      if (alvo <= 0) continue;
      const tem = Math.max(0, Number(estoque?.[it.id]) || 0);
      const falta = alvoSorteado(alvo, margemPct, sorte) - tem;
      if (falta < 1) continue;
      const { qty } = quantoComprar({ pedido: falta, preco: it.preco, saldo: livre });
      if (!qty) continue;
      plano.push({ id: it.id, nome: it.nome, qty, custo: qty * it.preco });
      livre -= qty * it.preco;
    }
    return plano;
  };

  if (typeof module === 'object' && module)
    module.exports = { quantoComprar, grupoDe, TETO, MARGEM_MAX, alvoSorteado, planoDeCompra };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'loja-rapida', nome: 'Loja rápida', atalhos: 'Alt+C esconde · Alt+V mostra' }, () => {
    'use strict';

    const CHAVE = 'lioncode:loja-rapida:v2';
    const MINHA_VEZ = 'loja-rapida';
    const { jogo, escapar } = globalThis.PPX;

    const AUTO = { ligado: false, modo: 'minutos', min: 25, max: 35, horarios: '', dias: '', ultima: 0 };
    const PADRAO = { quantidades: {}, confirmar: true, alvos: {}, reserva: 0, margem: 10, auto: AUTO };
    const cfg = { ...PADRAO, ...(globalThis.PPX.lerChave(CHAVE, null) || {}) };
    if (!cfg.alvos || typeof cfg.alvos !== 'object') cfg.alvos = {};
    // Na versão de testes de 17/12 `auto` era só um sim/não: volta ao padrão, desligado.
    cfg.auto = cfg.auto && typeof cfg.auto === 'object' ? { ...AUTO, ...cfg.auto } : { ...AUTO };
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
      largura: 340,
      canto: { right: '16px', bottom: '80px' },
    });
    corpo.innerHTML = `
      <div class="nota" data-saldo>Lendo a loja…</div>
      <div class="lista" data-lista></div>
      <label><input type="checkbox" data-confirmar> Pedir confirmação antes de comprar</label>
      <div class="botoes"><button class="b" data-reler>Reler saldo e estoque</button></div>
      <div class="nota" style="margin-top:6px"><b>Sozinha</b>: escreva em "ter" quanto quer ter de cada item;
        em cada rodada ela compra o que falta.</div>
      <label>Variar o "ter" em ± <input type="number" min="0" max="${MARGEM_MAX}" step="1" data-margem style="flex:none;width:52px"> %</label>
      <label>Nunca gastar abaixo de $ <input type="number" min="0" step="1" data-reserva style="flex:none;width:100px"></label>
      <label><select data-modo><option value="minutos">A cada tantos minutos</option><option value="horarios">Em horários</option></select></label>
      <label data-minutos>Entre <input type="number" min="5" max="1440" data-min style="width:56px"> e <input type="number" min="5" max="1440" data-max style="width:56px"> min</label>
      <label data-horas>Horários <input data-horarios placeholder="08:00-09:00, 20:00-21:00" style="width:150px"></label>
      <div class="botoes"><button class="b" data-auto></button></div>
      <div class="nota" data-proxima></div>`;
    const $ = (s) => corpo.querySelector(s);

    const editorDias = globalThis.PPX?.agenda?.montarControles({
      resumoDe: (dias) => globalThis.PPX.agenda.resumo({ dias, horarios: cfg.auto.horarios }),
    });
    if (editorDias) {
      $('[data-horas]').after(editorDias.el);
      editorDias.escrever(cfg.auto.dias);
      editorDias.campo.addEventListener('change', () => {
        cfg.auto.dias = editorDias.campo.value;
        gravar();
        agendar();
      });
    }

    const desenhar = () => {
      $('[data-saldo]').textContent = Number.isFinite(saldo) ? `Saldo: $${moeda(saldo)}` : 'Saldo não lido.';
      $('[data-confirmar]').checked = cfg.confirmar !== false;
      $('[data-margem]').value = String(cfg.margem);
      $('[data-reserva]').value = String(cfg.reserva || 0);
      $('[data-modo]').value = cfg.auto.modo;
      $('[data-min]').value = cfg.auto.min;
      $('[data-max]').value = cfg.auto.max;
      $('[data-horarios]').value = cfg.auto.horarios;
      const porHora = cfg.auto.modo === 'horarios';
      $('[data-minutos]').style.display = porHora ? 'none' : '';
      $('[data-horas]').style.display = porHora ? '' : 'none';
      editorDias?.usarDias(porHora);
      if (editorDias) editorDias.el.style.display = porHora ? '' : 'none';
      $('[data-auto]').textContent = cfg.auto.ligado ? 'Desligar' : 'Ligar';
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
            <input type="number" min="1" max="${TETO}" step="1" value="${qtd}" data-qtd="${escapar(it.id)}" style="flex:none;width:62px" title="Quantos comprar no botão">
            <input type="number" min="0" step="1" value="${cfg.alvos[it.id] || ''}" placeholder="ter" data-alvo="${escapar(it.id)}" style="flex:none;width:68px" title="Sozinha: comprar até ter esta quantidade (vazio = não comprar este)">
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
      redesenhar();
    };

    /** Não redesenha com o dono a escrever num número: apagaria o que está a ser escrito. */
    const redesenhar = () => {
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
        if (cfg.confirmar !== false && !globalThis.confirm(`Comprar ${moeda(plano.qty)} ${it.nome} por $${moeda(custo)}?${aviso}`))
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
      const alvoId = e.target?.dataset?.alvo;
      if (alvoId) {
        const n = Math.max(0, Math.round(Number(e.target.value)) || 0);
        e.target.value = n ? String(n) : '';
        if (n) cfg.alvos[alvoId] = n;
        else delete cfg.alvos[alvoId];
        gravar();
        return;
      }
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

    // ------------------------------------------------------------- sozinha

    corpo.addEventListener('change', (e) => {
      const t = e.target;
      const n = (v, min, max, p) => {
        const x = Math.round(Number(v));
        return Number.isFinite(x) && x >= min && x <= max ? x : p;
      };
      if (t.matches('[data-margem]')) cfg.margem = n(t.value, 0, MARGEM_MAX, cfg.margem);
      else if (t.matches('[data-reserva]')) cfg.reserva = Math.max(0, Math.round(Number(t.value)) || 0);
      else if (t.matches('[data-modo]')) cfg.auto.modo = t.value === 'horarios' ? 'horarios' : 'minutos';
      else if (t.matches('[data-min], [data-max]')) {
        cfg.auto.min = n($('[data-min]').value, 5, 1440, cfg.auto.min);
        cfg.auto.max = Math.max(cfg.auto.min, n($('[data-max]').value, 5, 1440, cfg.auto.max));
      } else if (t.matches('[data-horarios]')) cfg.auto.horarios = t.value.trim();
      else return;
      gravar();
      desenhar();
      // Mudar a faixa com o relógio a correr vale já: o tempo que faltava era da faixa antiga.
      if (t.matches('[data-modo], [data-min], [data-max], [data-horarios]')) agendar();
    });

    let relogio = 0;
    let proxima = 0;
    const esperaAte = () => {
      const a = cfg.auto;
      if (a.modo === 'horarios') return globalThis.PPX?.agenda?.esperaDaAgenda({ horarios: a.horarios, dias: a.dias }, a.ultima) ?? null;
      const ms = (a.min + Math.random() * (a.max - a.min)) * 60000;
      return Math.max(0, (a.ultima || 0) + ms - Date.now());
    };
    const quando = (t) => {
      const d = new Date(t);
      const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      // A data só entra quando deixa de ser óbvia: com agenda semanal, "às 20:38" não diz o dia.
      return d.toDateString() === new Date().toDateString() ? `às ${hora}` : `${d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })} às ${hora}`;
    };
    const agendar = () => {
      clearTimeout(relogio);
      proxima = 0;
      if (cfg.auto.ligado) {
        const ms = esperaAte();
        if (ms !== null) {
          proxima = Date.now() + ms;
          // Acima de ~24,8 dias o setTimeout dispara na hora ("último dia do mês" pode estar a 30):
          // dorme um pedaço e refaz a conta.
          const LIMITE = 2 ** 31 - 1;
          relogio = setTimeout(() => (ms > LIMITE ? agendar() : void rodada()), Math.min(ms, LIMITE));
        }
      }
      $('[data-proxima]').textContent = !cfg.auto.ligado
        ? 'Desligada.'
        : proxima
          ? `Próxima compra ${quando(proxima)}.`
          : 'Ligada, mas sem horário válido.';
    };

    /** Uma rodada: lê a conta, sorteia os alvos e compra item a item, cada compra conferida pelo saldo. */
    const comprarSozinha = async () => {
      await lerCatalogo();
      await lerConta();
      const plano = planoDeCompra({ itens, alvos: cfg.alvos, estoque, saldo, reserva: cfg.reserva, margemPct: cfg.margem });
      if (!plano.length) return dizer(`Rodada: nada a comprar. Saldo $${moeda(saldo)}.`);
      let feitas = 0;
      for (const p of plano) {
        const soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Rodada: o jogo ficou ocupado tempo demais; fica para a próxima.', true);
        try {
          const antes = saldo;
          const r = await jogo.chamar('shop.buy', { itemId: p.id, qty: p.qty });
          const depois = Number(r?.gold);
          if (Number.isFinite(depois) && depois >= antes)
            return dizer(`Rodada: o jogo respondeu à compra de ${p.nome}, mas o saldo não mudou.`, true);
          if (Number.isFinite(depois)) saldo = depois;
          estoque[p.id] = (estoque[p.id] || 0) + p.qty;
          feitas += 1;
          dizer(`Rodada: ${moeda(p.qty)} ${p.nome} por $${moeda(Number.isFinite(depois) ? antes - depois : p.custo)}.`);
        } finally {
          soltar();
        }
      }
      if (feitas > 1) dizer(`Rodada: ${feitas} itens comprados. Saldo $${moeda(saldo)}.`);
    };

    const rodada = async () => {
      if (!cfg.auto.ligado) return;
      // Uma compra pedida à mão tem a vez: esta rodada volta daqui a pouco.
      if (ocupado) {
        clearTimeout(relogio);
        relogio = setTimeout(rodada, 30000);
        return;
      }
      ocupado = true;
      cfg.auto.ultima = Date.now();
      gravar();
      try {
        await comprarSozinha();
      } catch (e) {
        dizer(`Rodada: não consegui comprar: ${e.message}`, true);
      } finally {
        ocupado = false;
        redesenhar();
        agendar();
      }
    };

    $('[data-auto]').addEventListener('click', () => {
      const ligar = !cfg.auto.ligado;
      if (ligar && !Object.values(cfg.alvos).some((v) => v > 0))
        return dizer('Escreva em "ter" quanto quer ter de pelo menos um item antes de ligar.', true);
      // Não se liga um relógio que nunca vai disparar.
      if (ligar && !globalThis.PPX?.agenda?.valida({ ...cfg.auto }))
        return dizer('Os horários ou os dias não foram entendidos: confira antes de ligar.', true);
      cfg.auto.ligado = ligar;
      gravar();
      desenhar();
      // Por minutos, ligar é comprar: a primeira rodada sai agora. Por horário, ela cai na janela.
      if (ligar && cfg.auto.modo === 'minutos') void rodada();
      else agendar();
    });

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'loja-rapida',
      nome: 'Loja rápida',
      // Viajam as quantidades, a confirmação, os "ter", a margem, a reserva e a agenda. Saldo e
      // estoque são o retrato desta conta, e o carimbo da última rodada é desta máquina.
      coletar: () => {
        const { ultima: _ultima, ligado: _ligado, ...auto } = cfg.auto;
        return {
          quantidades: { ...cfg.quantidades },
          confirmar: cfg.confirmar !== false,
          alvos: { ...cfg.alvos },
          margem: cfg.margem,
          reserva: cfg.reserva || 0,
          agenda: auto,
        };
      },
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a compra terminar antes de importar');
        const q = {};
        for (const [id, n] of Object.entries(d?.quantidades || {})) {
          const v = Math.round(Number(n));
          if (/^[\w-]{1,60}$/.test(id) && v >= 1 && v <= TETO) q[id] = v;
        }
        cfg.quantidades = q;
        cfg.confirmar = d?.confirmar !== false;
        const a = {};
        for (const [id, n] of Object.entries(d?.alvos || {})) {
          const v = Math.round(Number(n));
          if (/^[\w-]{1,60}$/.test(id) && v >= 1 && v <= 1e9) a[id] = v;
        }
        cfg.alvos = a;
        cfg.reserva = Math.max(0, Math.round(Number(d?.reserva)) || 0);
        const m = Math.round(Number(d?.margem));
        cfg.margem = Number.isFinite(m) && m >= 0 && m <= MARGEM_MAX ? m : 10;
        const g = d?.agenda || {};
        const n = (v, min, max, p) => {
          const x = Math.round(Number(v));
          return Number.isFinite(x) && x >= min && x <= max ? x : p;
        };
        const min = n(g.min, 5, 1440, 25);
        cfg.auto = {
          // Importar nunca liga a compra sozinha: ligar é decisão desta conta, nesta máquina.
          ligado: false,
          modo: g.modo === 'horarios' ? 'horarios' : 'minutos',
          min,
          max: Math.max(min, n(g.max, 5, 1440, min)),
          horarios: String(g.horarios ?? '').slice(0, 200),
          dias: String(g.dias ?? '').slice(0, 200),
          ultima: cfg.auto.ultima,
        };
        editorDias?.escrever(cfg.auto.dias);
        gravar();
        desenhar();
        agendar();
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

    desenhar();
    agendar();
    void atualizar();
  });
})();
