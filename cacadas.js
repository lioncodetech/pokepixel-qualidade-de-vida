// Caçadas: atalhos para voltar a uma caçada num clique — refeito para o jogo novo (14/12/2026).
//
// O QUE MUDOU. No jogo antigo uma caçada era um nome numa lista, e ir até ela era clicar na
// janela de caçadas. No jogo novo uma caçada é um LUGAR: `hunt.list` devolve 320, cada um com
// `{ mapId, mapName, element, speciesId, minLevel, maxLevel }` — e, medido em 14/12/2026, cada
// espécie aparece num lugar só e `minLevel === maxLevel` em todos. Então "a caçada do Farfetchd"
// identifica um lugar sem ambiguidade, e é por espécie que a lista se procura.
//
// COMO SE VAI. Pela ponte, com `cacada.entrar`, que usa o store de caçada do próprio jogo: é ele que
// faz o treinador viajar na tela (ver `jogo-main.js`). Um atalho pode levar um time: os Times
// montam a equipe antes de sair.
//
// OS ATALHOS ANTIGOS NÃO VOLTAM: apontavam para caçadas do jogo antigo, por nome. Moram agora em
// `lioncode:cacadas:v2`; a chave antiga fica onde estava.
PPX.modulo({ id: 'cacadas', nome: 'Caçadas', atalhos: 'Alt+W esconde · Alt+E mostra' }, () => {
  'use strict';

  const CHAVE = 'lioncode:cacadas:v2';
  const MINHA_VEZ = 'cacadas';
  const { jogo, escapar } = globalThis.PPX;

  const ler = () => {
    const v = globalThis.PPX.lerChave(CHAVE, []);
    return Array.isArray(v) ? v.filter((a) => a && a.mapId && a.speciesId) : [];
  };
  let atalhos = ler();
  const gravar = () => globalThis.PPX.gravarChave(CHAVE, atalhos);

  // ---------------------------------------------------------- o catálogo

  const carregarLugares = () => globalThis.PPX.lugares.ler();

  const rotulo = (s) => {
    const especie = s.speciesId.charAt(0).toUpperCase() + s.speciesId.slice(1);
    return `${especie} · Nv.${s.nivel} · ${s.mapa}${s.aberta === false ? ' · região fechada' : ''}`;
  };

  /**
   * A caçada em que o treinador está agora, ou `null`. Pelo MAPA (ver `lugares.js`): o
   * `hunt.status` diz só o alvo do momento, que muda sozinho dentro do mesmo mapa.
   */
  const atual = async () => (await globalThis.PPX.lugares.atual())?.lugar || null;

  /**
   * Vai a um atalho. PEÇA: quem chama (o Ginásio, a Escada) já tem a vez. O clique no painel
   * passa por `comVez`.
   */
  const ir = async (atalho, dizer = () => {}) => {
    if (atalho.time && globalThis.PPX.times) {
      dizer(`Montando o time ${atalho.time}…`);
      await globalThis.PPX.times.usar(atalho.time, dizer);
    }
    const onde = await globalThis.PPX.lugares.atual().catch(() => null);
    if (onde && onde.lugar?.mapId === atalho.mapId && onde.alvo === atalho.speciesId) {
      dizer(`Já está em ${atalho.rotulo}.`);
      return { ok: true, nada: true };
    }
    // Sem sair antes: estando numa caçada, entrar noutra troca direto (medido em 14/12/2026), e
    // sair também contaria para o tempo mínimo entre trocas.
    dizer(`Indo para ${atalho.rotulo || atalho.speciesId}…`);
    await globalThis.PPX.lugares.entrar(atalho, dizer);
    return { ok: true };
  };

  globalThis.PPX.cacadas = { ir, atual, lugares: carregarLugares, lista: () => atalhos.slice() };

  // ------------------------------------------------------------- o painel

  const { corpo, dizer } = globalThis.PPX.painel({
    id: 'cacadas',
    titulo: 'Caçadas',
    largura: 300,
    canto: { right: '16px', top: '140px' },
  });
  corpo.innerHTML = `
    <div class="nota" data-agora>—</div>
    <div class="lista" data-lista></div>
    <label><input data-busca placeholder="Procurar caçada (ex.: pikachu, 30, praia)" list="ppx-cacadas-lugares"></label>
    <datalist id="ppx-cacadas-lugares"></datalist>
    <label>Time <select data-time><option value="">(manter a equipe)</option></select></label>
    <div class="botoes">
      <button class="b" data-guardar>Guardar</button>
      <button class="b" data-guardar-atual>Guardar a atual</button>
    </div>
    <div class="botoes"><button class="b" data-sair>Sair da caçada</button></div>`;
  const $ = (s) => corpo.querySelector(s);

  let ocupado = false;
  let agora = null;

  const desenhar = () => {
    $('[data-agora]').textContent = agora ? `Agora: ${rotulo(agora)}` : 'Fora de caçada.';
    const times = globalThis.PPX.times?.lista?.() || [];
    const sel = $('[data-time]');
    const escolhido = sel.value;
    sel.innerHTML =
      '<option value="">(manter a equipe)</option>' +
      times.map((t) => `<option>${escapar(t)}</option>`).join('');
    sel.value = times.includes(escolhido) ? escolhido : '';
    const lista = $('[data-lista]');
    if (!atalhos.length) {
      lista.innerHTML = '<div class="vazio">Nenhum atalho ainda. Procure uma caçada abaixo.</div>';
      return;
    }
    lista.innerHTML = atalhos
      .map((a, i) => {
        const aqui = agora && agora.mapId === a.mapId;
        return `
        <div class="linha${aqui ? ' atual' : ''}">
          <span class="nome" title="${escapar(a.rotulo)}">${escapar(a.rotulo)}
            <small>${a.time ? `time ${escapar(a.time)}` : 'sem troca de time'}</small></span>
          <button class="b" data-ir="${i}" ${ocupado ? 'disabled' : ''}>Ir</button>
          <button class="b" data-apagar="${i}" title="Apagar">×</button>
        </div>`;
      })
      .join('');
  };

  const atualizar = async () => {
    try {
      agora = await atual();
    } catch (e) {
      dizer(`Não consegui ler a caçada: ${e.message}`, true);
    }
    desenhar();
  };

  const comVez = async (fazer) => {
    if (ocupado) return;
    ocupado = true;
    desenhar();
    let soltar = null;
    try {
      soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
      if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
      await fazer();
    } catch (e) {
      dizer(`Não consegui: ${e.message}`, true);
    } finally {
      if (soltar) soltar();
      ocupado = false;
      setTimeout(() => void atualizar(), 2500);
    }
  };

  const guardar = (lugar) => {
    const novo = {
      mapId: lugar.mapId,
      speciesId: lugar.speciesId,
      mapa: lugar.mapa,
      rotulo: rotulo(lugar),
      time: $('[data-time]').value || '',
    };
    const i = atalhos.findIndex((a) => a.speciesId === novo.speciesId);
    if (i >= 0) atalhos[i] = novo;
    else atalhos.push(novo);
    gravar();
    dizer(`Guardado: ${novo.rotulo}.`);
    desenhar();
  };

  $('[data-busca]').addEventListener('focus', async () => {
    try {
      const todos = await carregarLugares();
      const dl = corpo.querySelector('#ppx-cacadas-lugares');
      if (!dl.children.length)
        dl.innerHTML = todos
          .slice()
          .sort((a, b) => a.nivel - b.nivel)
          .map((s) => `<option value="${escapar(rotulo(s))}"></option>`)
          .join('');
    } catch (e) {
      dizer(`Não consegui ler a lista de caçadas: ${e.message}`, true);
    }
  });

  $('[data-guardar]').addEventListener('click', async () => {
    const texto = $('[data-busca]').value.trim().toLowerCase();
    if (!texto) return dizer('Escolha uma caçada na busca.', true);
    const todos = await carregarLugares();
    const exato = todos.find((s) => rotulo(s).toLowerCase() === texto);
    const achados = exato ? [exato] : todos.filter((s) => rotulo(s).toLowerCase().includes(texto));
    if (achados.length !== 1)
      return dizer(achados.length ? `${achados.length} caçadas servem — seja mais específico.` : 'Nenhuma caçada com esse nome.', true);
    guardar(achados[0]);
    $('[data-busca]').value = '';
  });

  $('[data-guardar-atual]').addEventListener('click', async () => {
    await atualizar();
    if (!agora) return dizer('Você não está em nenhuma caçada agora.', true);
    guardar(agora);
  });

  $('[data-sair]').addEventListener('click', () =>
    comVez(async () => {
      dizer('Saindo da caçada…');
      await jogo.chamar('cacada.sair');
      dizer('Fora de caçada.');
    }),
  );

  $('[data-lista]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = Number(b.dataset.ir ?? b.dataset.apagar);
    const a = atalhos[i];
    if (!a) return;
    if (b.dataset.ir !== undefined)
      return void comVez(async () => {
        const r = await ir(a, dizer);
        if (!r.nada) dizer(`Pronto: ${a.rotulo}.`);
      });
    atalhos.splice(i, 1);
    gravar();
    desenhar();
  });

  addEventListener('keydown', (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k !== 'w' && k !== 'e') return;
    e.preventDefault();
    const el = document.getElementById('lioncode-cacadas');
    if (el) el.style.display = k === 'e' ? 'block' : 'none';
    globalThis.PPX?.anotar?.('cacadas', k === 'e');
  });

  jogo.ouvir('hunt.returnToCity', () => void atualizar());
  jogo.ouvir('hunt.resume', () => void atualizar());
  setInterval(() => {
    if (!ocupado) void atualizar();
  }, 30000);
  void atualizar();
});
