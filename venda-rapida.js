// Venda rápida: vende os Pokémon das qualidades marcadas, até um nível — refeita para o jogo novo
// (14/12/2026).
//
// COMO O JOGO NOVO VENDE. Pela aba "Vender Pokémon" da loja de Dólar, que chama
// `shop.sellCreatures { creatureIds }`. Medido no código da tela e na conta do dono:
//
//   de onde      a mochila (`state.sync` → `bag`) e o depósito (`pc.box` → `box`)
//   a qualidade  `quality`: "comum", "raro", "epico", "lendario", "mitico"
//   o preço      `salePrice` em cada Pokémon
//   o lote       no máximo 250 por venda ("Você já marcou 250 Pokémon, o máximo de uma venda")
//   a tela não deixa marcar   travado (`locked`), shiny, o inicial (`starter`), Ditto e quem está
//                             na equipe
//
// O QUE ESTA FERRAMENTA PROTEGE, ALÉM DO JOGO. Tudo o que a tela do jogo protege, e mais:
//   - épico, lendário e mítico **nunca** — a trava está no filtro, não só na caixa desmarcada;
//   - quem está num time guardado no Times;
//   - o inicial também pela origem (`starter_gift`), não só pela marca;
//   - os Pokémon trazidos da conta antiga enquanto o jogo os mantém presos (`migrationLockUntil`).
//
// O QUE AINDA NÃO FAZ. Vender itens: a chamada existe (`shop.sell { items }`), mas o formato da
// lista não foi medido — e vender coisa errada não tem volta.
(() => {
  'use strict';

  const LOTE = 250;
  /** As qualidades do jogo novo, na ordem dele. Só as duas primeiras podem ir à venda. */
  const QUALIDADES = [
    { id: 'comum', nome: 'Comum' },
    { id: 'raro', nome: 'Raro' },
    { id: 'epico', nome: 'Épico', travada: true },
    { id: 'lendario', nome: 'Lendário', travada: true },
    { id: 'mitico', nome: 'Mítico', travada: true },
  ];
  const TRAVADAS = new Set(QUALIDADES.filter((q) => q.travada).map((q) => q.id));
  const ivTotal = (c) => Object.values(c?.ivs || {}).reduce((a, n) => a + (Number(n) || 0), 0);

  /**
   * Por que este Pokémon NÃO vai à venda — ou `''` se vai. Pura: é a conta que apaga Pokémon.
   * `cfg` = { qualidades, teto, ivMax }; `protegidos` = ids da equipe e dos times guardados.
   */
  const motivoParaFicar = (c, cfg, protegidos = new Set(), agora = Date.now()) => {
    if (!c || !c.id) return 'sem id';
    if (protegidos.has(c.id)) return 'equipe ou time guardado';
    if (c.locked) return 'travado';
    if (c.shiny) return 'shiny';
    if (c.starter || c.origin === 'starter_gift') return 'inicial';
    if (c.speciesId === 'ditto') return 'Ditto';
    if (Number(c.migrationLockUntil) > agora) return 'trazido da conta antiga';
    const q = String(c.quality || '');
    if (TRAVADAS.has(q) || !QUALIDADES.some((x) => x.id === q)) return 'qualidade protegida';
    if (!(cfg.qualidades || []).includes(q)) return 'qualidade não marcada';
    if (!(Number(c.level) <= Number(cfg.teto))) return 'acima do nível';
    if (Number(cfg.ivMax) > 0 && ivTotal(c) > Number(cfg.ivMax)) return 'IV alto';
    return '';
  };

  /** Só as escolhas válidas: qualidade travada ou desconhecida guardada por fora é descartada. */
  const qualidadesValidas = (lista) =>
    [...new Set((Array.isArray(lista) ? lista : []).filter((q) => QUALIDADES.some((x) => x.id === q && !x.travada)))];

  if (typeof module === 'object' && module)
    module.exports = { motivoParaFicar, qualidadesValidas, QUALIDADES, LOTE, ivTotal };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'venda-rapida', nome: 'Venda rápida', atalhos: 'Alt+D esconde · Alt+F mostra' }, () => {
    'use strict';

    const CHAVE = 'lioncode:venda-rapida:v2';
    const MINHA_VEZ = 'venda-rapida';
    const { jogo, escapar } = globalThis.PPX;
    const PADRAO = {
      qualidades: ['comum'],
      teto: 100,
      ivMax: 0,
      confirmar: true,
      auto: { ligado: false, modo: 'minutos', min: 60, max: 90, horarios: '', dias: '', ultima: 0 },
    };
    const lido = globalThis.PPX.lerChave(CHAVE, null) || {};
    const cfg = { ...PADRAO, ...lido, auto: { ...PADRAO.auto, ...(lido.auto || {}) } };
    cfg.qualidades = qualidadesValidas(cfg.qualidades);
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);

    const moeda = (n) => Number(n || 0).toLocaleString('pt-BR');
    let ocupado = false;
    let achados = [];

    const protegidos = async () => {
      const ids = new Set();
      const slots = await jogo.chamar('team.slots');
      for (const t of slots?.team || []) ids.add(t.id);
      for (const t of globalThis.PPX.times?.lista?.() || []) for (const id of t.ids || []) ids.add(id);
      return ids;
    };

    /** Lê mochila e depósito e separa o que vai. Só lê. */
    const procurar = async () => {
      const [st, pc, guardar] = [await jogo.chamar('state.sync'), await jogo.chamar('pc.box'), await protegidos()];
      const todos = [...(st?.bag || []), ...(pc?.box || [])];
      const vistos = new Set();
      const vai = [];
      const fica = {};
      for (const c of todos) {
        if (!c?.id || vistos.has(c.id)) continue;
        vistos.add(c.id);
        const motivo = motivoParaFicar(c, cfg, guardar);
        if (motivo) fica[motivo] = (fica[motivo] || 0) + 1;
        else vai.push(c);
      }
      return { vai, fica, total: vistos.size, ouro: Number(st?.trainer?.gold) };
    };

    const vender = async (lista, dizer, { perguntar = true } = {}) => {
      if (!lista.length) return dizer('Nada para vender com estas escolhas.');
      const lote = lista.slice(0, LOTE);
      const valor = lote.reduce((a, c) => a + (Number(c.salePrice) || 0), 0);
      if (perguntar && cfg.confirmar !== false) {
        const resumo = [...new Set(lote.map((c) => c.nickname || c.speciesId))].slice(0, 8).join(', ');
        if (!confirm(`Vender ${lote.length} Pokémon por cerca de $${moeda(valor)}?\n\n${resumo}${lote.length > 8 ? '…' : ''}`))
          return dizer('Venda cancelada.');
      }
      const antes = Number((await jogo.chamar('state.sync'))?.trainer?.gold);
      dizer(`Vendendo ${lote.length} Pokémon…`);
      await jogo.chamar('shop.sellCreatures', { creatureIds: lote.map((c) => c.id) });
      const depois = Number((await jogo.chamar('state.sync'))?.trainer?.gold);
      if (!(depois > antes)) return dizer('O jogo respondeu, mas o saldo não subiu: confira a loja.', true);
      dizer(`Vendidos ${lote.length} Pokémon por $${moeda(depois - antes)}.${lista.length > LOTE ? ` Faltam ${lista.length - LOTE}: rode de novo.` : ''} A recompra fica na loja.`);
      return depois - antes;
    };

    // ------------------------------------------------------------- o painel

    const { corpo, dizer } = globalThis.PPX.painel({
      id: 'venda-rapida',
      titulo: 'Venda rápida',
      largura: 290,
      canto: { right: '16px', top: '120px' },
    });
    corpo.innerHTML = `
      <div class="nota">Vende da mochila e do depósito. Épico para cima, shiny, travados, o inicial, a equipe e os times guardados nunca vão.</div>
      <div data-qualidades style="display:flex;flex-wrap:wrap;gap:4px 10px"></div>
      <label>Até o nível <input type="number" min="1" max="100" data-teto style="width:64px"></label>
      <label>IV total até <input type="number" min="0" max="186" data-iv placeholder="sem limite" style="width:84px"></label>
      <label><input type="checkbox" data-confirmar> Pedir confirmação</label>
      <div class="botoes"><button class="b" data-procurar>Procurar</button><button class="b" data-vender disabled>Vender</button></div>
      <div class="lista" data-lista></div>
      <div class="nota" style="margin-top:6px">Sozinha</div>
      <label><select data-modo><option value="minutos">A cada tantos minutos</option><option value="horarios">Em horários</option></select></label>
      <label data-minutos>Entre <input type="number" min="10" max="1440" data-min style="width:56px"> e <input type="number" min="10" max="1440" data-max style="width:56px"> min</label>
      <label data-horas>Horários <input data-horarios placeholder="08:00-09:00, 20:00-21:00" style="width:150px"></label>
      <div class="botoes"><button class="b" data-auto></button></div>
      <div class="nota" data-proxima></div>`;
    const $ = (s) => corpo.querySelector(s);

    $('[data-qualidades]').innerHTML = QUALIDADES.map(
      (q) =>
        `<label title="${q.travada ? 'Nunca vendido por esta ferramenta' : ''}"><input type="checkbox" data-q="${q.id}" ${q.travada ? 'disabled' : ''}> ${q.nome}${q.travada ? ' 🔒' : ''}</label>`,
    ).join('');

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
      for (const el of corpo.querySelectorAll('[data-q]')) el.checked = cfg.qualidades.includes(el.dataset.q);
      $('[data-teto]').value = cfg.teto;
      $('[data-iv]').value = cfg.ivMax || '';
      $('[data-confirmar]').checked = cfg.confirmar !== false;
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
      $('[data-vender]').disabled = ocupado || !achados.length;
      $('[data-procurar]').disabled = ocupado;
    };

    const mostrarAchados = (r) => {
      achados = r.vai;
      const valor = r.vai.reduce((a, c) => a + (Number(c.salePrice) || 0), 0);
      const fica = Object.entries(r.fica)
        .map(([m, n]) => `${n} ${escapar(m)}`)
        .join(' · ');
      $('[data-lista]').innerHTML =
        `<div class="nota">${r.vai.length} de ${r.total} vão, por cerca de $${moeda(valor)}.${fica ? ` Ficam: ${fica}.` : ''}</div>` +
        r.vai
          .slice(0, 60)
          .map(
            (c) =>
              `<div class="linha"><span class="nome">${escapar(c.nickname || c.speciesId)} <small>Nv.${c.level} · ${escapar(c.quality)} · IV ${ivTotal(c)} · $${moeda(c.salePrice)}</small></span></div>`,
          )
          .join('');
    };

    const comVez = async (fn) => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      let soltar = null;
      try {
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        return await fn();
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
      } finally {
        if (soltar) soltar();
        ocupado = false;
        desenhar();
      }
    };

    $('[data-procurar]').addEventListener('click', async () => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      try {
        dizer('Procurando…');
        const r = await procurar();
        mostrarAchados(r);
        dizer(r.vai.length ? 'Confira a lista e clique em Vender.' : 'Nada para vender com estas escolhas.');
      } catch (e) {
        dizer(`Não consegui ler: ${e.message}`, true);
      } finally {
        ocupado = false;
        desenhar();
      }
    });
    $('[data-vender]').addEventListener('click', () =>
      void comVez(async () => {
        // Relê antes de vender: a lista na tela pode ter ficado velha (subiu de nível, foi para a equipe).
        const r = await procurar();
        const ainda = new Set(achados.map((c) => c.id));
        await vender(r.vai.filter((c) => ainda.has(c.id)), dizer);
        achados = [];
        $('[data-lista]').innerHTML = '';
      }),
    );

    corpo.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.q) {
        const s = new Set(cfg.qualidades);
        if (t.checked) s.add(t.dataset.q);
        else s.delete(t.dataset.q);
        cfg.qualidades = qualidadesValidas([...s]);
      } else if (t.matches('[data-teto]')) cfg.teto = Math.min(100, Math.max(1, Math.round(Number(t.value)) || 100));
      else if (t.matches('[data-iv]')) cfg.ivMax = Math.min(186, Math.max(0, Math.round(Number(t.value)) || 0));
      else if (t.matches('[data-confirmar]')) cfg.confirmar = t.checked;
      else if (t.matches('[data-modo]')) cfg.auto.modo = t.value === 'horarios' ? 'horarios' : 'minutos';
      else if (t.matches('[data-min], [data-max]')) {
        const n = (v) => Math.min(1440, Math.max(10, Math.round(Number(v)) || 60));
        cfg.auto.min = n($('[data-min]').value);
        cfg.auto.max = Math.max(cfg.auto.min, n($('[data-max]').value));
      } else if (t.matches('[data-horarios]')) cfg.auto.horarios = t.value.trim();
      else return;
      achados = [];
      $('[data-lista]').innerHTML = '';
      gravar();
      desenhar();
      agendar();
    });

    // ------------------------------------------------------------- sozinha

    let relogio = 0;
    let proxima = 0;
    const esperaAte = () => {
      const a = cfg.auto;
      if (a.modo === 'horarios') return globalThis.PPX?.agenda?.esperaDaAgenda({ horarios: a.horarios, dias: a.dias }, a.ultima) ?? null;
      const ms = (a.min + Math.random() * (a.max - a.min)) * 60000;
      return Math.max(0, (a.ultima || 0) + ms - Date.now());
    };
    const agendar = () => {
      clearTimeout(relogio);
      proxima = 0;
      if (cfg.auto.ligado) {
        const ms = esperaAte();
        if (ms !== null) {
          proxima = Date.now() + ms;
          relogio = setTimeout(rodada, ms);
        }
      }
      $('[data-proxima]').textContent = !cfg.auto.ligado
        ? 'Desligada.'
        : proxima
          ? `Próxima venda por volta das ${new Date(proxima).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`
          : 'Ligada, mas sem horário válido.';
    };
    const rodada = () =>
      void comVez(async () => {
        cfg.auto.ultima = Date.now();
        gravar();
        const r = await procurar();
        // Sozinha não há quem confirme: a escolha feita no painel é a confirmação.
        if (r.vai.length) await vender(r.vai, dizer, { perguntar: false });
        else dizer('Rodada: nada para vender.');
      }).finally(agendar);
    $('[data-auto]').addEventListener('click', () => {
      cfg.auto.ligado = !cfg.auto.ligado;
      if (cfg.auto.ligado && !cfg.qualidades.length) {
        cfg.auto.ligado = false;
        dizer('Marque ao menos uma qualidade antes de ligar.', true);
      }
      gravar();
      desenhar();
      agendar();
    });

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'venda-rapida',
      nome: 'Venda rápida',
      // O carimbo da última rodada é desta máquina; o resto é escolha da pessoa.
      coletar: () => {
        const { ultima, ...auto } = cfg.auto;
        return { qualidades: cfg.qualidades, teto: cfg.teto, ivMax: cfg.ivMax, confirmar: cfg.confirmar !== false, auto };
      },
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a venda terminar antes de importar');
        const n = (v, min, max, p) => {
          const x = Math.round(Number(v));
          return Number.isFinite(x) && x >= min && x <= max ? x : p;
        };
        cfg.qualidades = qualidadesValidas(d?.qualidades);
        cfg.teto = n(d?.teto, 1, 100, 100);
        cfg.ivMax = n(d?.ivMax, 0, 186, 0);
        cfg.confirmar = d?.confirmar !== false;
        const a = d?.auto || {};
        const min = n(a.min, 10, 1440, 60);
        cfg.auto = {
          // Importar nunca liga a venda sozinha: ligar é decisão desta conta, nesta máquina.
          ligado: false,
          modo: a.modo === 'horarios' ? 'horarios' : 'minutos',
          min,
          max: Math.max(min, n(a.max, 10, 1440, min)),
          horarios: String(a.horarios ?? '').slice(0, 200),
          dias: String(a.dias ?? '').slice(0, 200),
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
      if (k !== 'd' && k !== 'f') return;
      e.preventDefault();
      const el = document.getElementById('lioncode-venda-rapida');
      if (el) el.style.display = k === 'f' ? 'block' : 'none';
      globalThis.PPX?.anotar?.('venda-rapida', k === 'f');
    });

    desenhar();
    agendar();
  });
})();
