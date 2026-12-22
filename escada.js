// Escada de caçadas: trocar de caçada sozinha ao subir de nível — refeita para o jogo novo
// (14/12/2026).
//
// O QUE ELA FAZ. Você escolhe quem está a treinar (o "aluno") — ou deixa que seja o de menor
// nível da equipe. De tempos em tempos a Escada lê o nível dele e, se houver uma caçada mais alta
// que ele já aguenta, sai da atual e entra nessa. Ao chegar ao nível final, desliga-se.
//
// POR QUE AGORA É SÓ NÍVEL. No jogo novo cada lugar de caçada tem UM nível fixo (`minLevel ===
// maxLevel` nas 320, medido em 14/12/2026), de 1 a 90, e uma espécie só. "A caçada certa para o
// nível 36" tem então uma resposta direta: a de nível mais alto que não passe de 36 (+ a margem
// que você escolher). A escolha por tipo da versão antiga dependia de dados do jogo antigo
// (golpes com elemento, tipos da espécie) que o jogo novo não entrega da mesma forma; fica para
// quando forem medidos — melhor não escolher por tipo do que escolher por tipo errado.
//
// A versão 1.41 guardava a fila de alunos por nome de caçada do jogo antigo. Nada disso existe no
// jogo novo, e a configuração mora agora em `lioncode:escada:v2`.
(() => {
  'use strict';

  // ------------------------------------------------------------ a conta pura

  /**
   * A caçada para quem está no nível `nivel`: a de nível mais alto que não passe de
   * `nivel + margem`, fora as `recusadas`.
   *
   * Empate de nível desempata pela espécie, em ordem alfabética — para a escolha ser a MESMA em
   * duas batidas seguidas. Uma ordem que oscila faria a escada viajar de um lado para o outro sem
   * ninguém ter mudado de nível.
   */
  const escolher = (lugares, nivel, margem = 0, recusadas = new Set()) => {
    const teto = Number(nivel) + Math.max(0, Number(margem) || 0);
    if (!Number.isFinite(teto)) return null;
    return (
      (lugares || [])
        .filter((s) => s && Number(s.nivel) <= teto && !recusadas.has(s.speciesId))
        .sort((a, b) => b.nivel - a.nivel || a.speciesId.localeCompare(b.speciesId))[0] || null
    );
  };

  /**
   * Sobe só se a escolhida for MAIS ALTA que a atual. Igual ou mais baixa, fica.
   *
   * E fica também se a escolhida for do MESMO MAPA: um mapa do jogo novo tem várias espécies, e
   * o alvo dentro dele muda sozinho (medido: entrou-se pela Lileep e o alvo era Omanyte). Trocar
   * de espécie no mesmo mapa gastaria o tempo entre trocas para ficar onde já se está.
   */
  const deveTrocar = (atual, escolhida) =>
    Boolean(escolhida) && (!atual || (escolhida.mapa !== atual.mapa && escolhida.nivel > atual.nivel));

  const menor = (pokemon) => pokemon.slice().sort((a, b) => a.nivel - b.nivel)[0] || null;
  const mesmos = (ids, equipe) => ids.length === equipe.length && ids.every((id) => equipe.some((c) => c.id === id));

  /**
   * O time da fila a treinar: o primeiro que ainda tem alguém abaixo do nível final. Pura.
   * `niveis` = Map de id para `{ id, nome, nivel }`. Time com Pokémon que já não existe fica de fora
   * e volta em `quebrados`: contá-lo como pronto desligaria a Escada em silêncio.
   */
  const escolherTime = (fila, niveis, final, pulados = new Set()) => {
    const quebrados = [];
    for (const time of fila) {
      if (pulados.has(time.nome) || !time.ids.length || time.ids.some((id) => !niveis.has(id))) {
        quebrados.push(time.nome);
        continue;
      }
      const aluno = menor(time.ids.map((id) => niveis.get(id)));
      if (aluno.nivel < final) return { time, aluno, quebrados };
    }
    return { time: null, aluno: null, quebrados };
  };

  if (typeof module === 'object' && module) module.exports = { escolher, deveTrocar, escolherTime };
  if (typeof PPX !== 'object' || !PPX) return;

PPX.modulo({ id: 'escada', nome: 'Escada de caçadas', atalhos: 'Alt+U esconde · Alt+I mostra' }, () => {
  'use strict';

  const CHAVE = 'lioncode:escada:v2';
  const MINHA_VEZ = 'escada';
  const { jogo, escapar } = globalThis.PPX;

  const PADRAO = { ligada: false, aluno: '', margem: 0, final: 100, intervalo: 2, times: [] };
  const cfg = { ...PADRAO, ...(globalThis.PPX.lerChave(CHAVE, null) || {}) };
  if (!Array.isArray(cfg.times)) cfg.times = [];
  const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);

  globalThis.PPX.escada = { escolher, deveTrocar, escolherTime };

  // ------------------------------------------------------------- o jogo

  const resumir = (lista) =>
    (lista || []).map((c) => ({ id: c.id, nome: String(c.nickname || c.speciesId || '?'), nivel: Number(c.level) || 0 }));
  const daEquipe = (r) => resumir(r?.team);
  const lerEquipe = async () => daEquipe(await jogo.chamar('team.slots'));

  const nome = (s) => `${s.speciesId} Nv.${s.nivel} (${s.mapa})`;

  /**
   * Caçadas que o jogo recusou nesta sessão por um motivo que não passa sozinho. A espera entre
   * trocas NÃO entra aqui — essa passa, e `PPX.lugares.entrar` espera por ela.
   */
  const recusadas = new Set();
  /** Times que o jogo não deixou montar nesta sessão. Mexer na fila, ou religar, tenta de novo. */
  const pulados = new Set();

  /** Os times da fila que ainda existem no Times, na ordem escolhida. */
  const filaDeTimes = () => {
    const guardados = globalThis.PPX.timesGuardados?.() || [];
    return cfg.times.map((n) => guardados.find((t) => t.nome === n)).filter(Boolean);
  };

  /** Quem treina agora: `{ time, aluno, quebrados }`, sem trocar nada ainda. */
  const quemTreina = async (equipe, sync) => {
    if (!cfg.times.length) return { time: null, aluno: equipe.find((c) => c.id === cfg.aluno) || menor(equipe), quebrados: [] };
    const fila = filaDeTimes();
    // O time que já está em campo segue até acabar, sem ler o depósito a cada batida.
    const emCampo = fila.find((t) => mesmos(t.ids, equipe));
    if (emCampo && menor(equipe).nivel < cfg.final) return { time: emCampo, aluno: menor(equipe), quebrados: [] };
    const caixa = resumir((await jogo.chamar('pc.box'))?.box);
    // A equipe por último: é a leitura mais fresca, e é ela que manda.
    const niveis = new Map([...caixa, ...resumir(sync?.bag), ...equipe].map((c) => [c.id, c]));
    const r = escolherTime(fila, niveis, cfg.final, pulados);
    const sumidos = cfg.times.filter((n) => !fila.some((t) => t.nome === n));
    return { ...r, quebrados: [...r.quebrados, ...sumidos] };
  };

  /** Põe o time em campo e o aluno a lutar: no jogo, só o ativo ganha a experiência da caçada. */
  const porEmCampo = async ({ time, aluno }, equipe, ativo) => {
    if (time && !mesmos(time.ids, equipe)) {
      try {
        // O aluno à frente: `usar` deixa o primeiro como ativo.
        await globalThis.PPX.times.usar({ nome: time.nome, ids: [aluno.id, ...time.ids.filter((id) => id !== aluno.id)] }, dizer);
      } catch (e) {
        pulados.add(time.nome);
        throw e;
      }
      return '';
    }
    if (ativo === aluno.id) return '';
    try {
      await jogo.chamar('team.setActive', { creatureId: aluno.id });
      return '';
    } catch {
      // O jogo tem um tempo mínimo entre trocas de ativo; a próxima batida tenta de novo.
      return ` (ainda não consegui pôr ${aluno.nome} para lutar; tento de novo)`;
    }
  };
  let ocupado = false;
  let ultimo = '';

  const batida = async () => {
    if (!cfg.ligada || ocupado) return;
    ocupado = true;
    let soltar = null;
    try {
      // A vez vem ANTES de ler a equipe: durante o Ginásio ou a Arena, a equipe na tela pode ser o
      // time deles. Lê-la ali desligava a Escada (time todo no nível final) ou escolhia a caçada
      // pelo nível de quem não está a treinar.
      soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
      if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
      // A espera pode durar minutos: quem desligou a Escada nesse meio tempo não quer viajar.
      if (!cfg.ligada) return;
      const equipe = await lerEquipe();
      if (!equipe.length && !cfg.times.length) return dizer('A equipe está vazia.', true);
      const onde = await globalThis.PPX.lugares.atual();
      // Fora de caçada pode ser de propósito: no Safari ou na raid, espera-se.
      const motivo = onde ? '' : await globalThis.PPX.lugares.foraPorque();
      if (motivo) return dizer(`Você está ${motivo}: espero terminar.`);

      const sync = await jogo.chamar('state.sync');
      const quem = await quemTreina(equipe, sync);
      const { time, aluno, quebrados } = quem;
      const aviso = quebrados.length ? ` Fora da fila: ${quebrados.join(', ')} (falta Pokémon, ou o jogo não deixou montar).` : '';
      if (!aluno && quebrados.length) return dizer(`Nenhum time para treinar.${aviso}`, true);
      if (!aluno || aluno.nivel >= cfg.final) {
        cfg.ligada = false;
        gravar();
        desenhar();
        return dizer(aluno ? `${aluno.nome} chegou ao Nv.${aluno.nivel}. Escada desligada.` : `Todos os times chegaram ao Nv.${cfg.final}. Escada desligada.`);
      }
      ultimo = `${time ? `${time.nome}: ` : ''}${aluno.nome} Nv.${aluno.nivel}`;

      const abertos = (await globalThis.PPX.lugares.ler()).filter((s) => s.aberta);
      // No mapa em que está, o que conta é o melhor que ele aguenta ali — é por onde a escada
      // entraria se o escolhesse. Se não aguenta nada ali, a caçada é forte demais: é preciso descer.
      const aguenta = onde ? escolher(onde.doMapa.filter((s) => s.aberta), aluno.nivel, cfg.margem) : null;
      const descer = Boolean(onde) && !aguenta;
      const atual = aguenta || onde?.lugar || null;
      let nota = '';
      // Subindo, o time entra antes de viajar; descendo, viaja-se antes, com quem já lá estava.
      if (!descer) nota = await porEmCampo(quem, equipe, sync?.trainer?.activeCreatureId);
      for (;;) {
        const alvo = escolher(abertos, aluno.nivel, cfg.margem, recusadas);
        if (!alvo) return dizer(`Nenhuma caçada aberta até Nv.${aluno.nivel + cfg.margem}.`, true);
        if (!descer && !deveTrocar(atual, alvo)) return dizer(`${ultimo} — fica em ${atual ? atual.mapa : '?'}${nota}.${aviso}`);
        try {
          // Sem sair antes: estando numa caçada, entrar noutra troca direto, e a saída também
          // contaria para o tempo mínimo entre trocas.
          dizer(`${ultimo}: indo para ${nome(alvo)}…`);
          await globalThis.PPX.lugares.entrar(alvo, dizer);
        } catch (e) {
          recusadas.add(alvo.speciesId);
          dizer(`O jogo recusou ${nome(alvo)}: ${e.message} Tentando a próxima…`, true);
          continue;
        }
        if (descer) nota = await porEmCampo(quem, equipe, sync?.trainer?.activeCreatureId);
        return dizer(`${ultimo} — ${descer ? 'desceu' : 'subiu'} para ${nome(alvo)}${nota}.${aviso}`);
      }
    } catch (e) {
      dizer(`Não consegui: ${e.message}`, true);
    } finally {
      if (soltar) soltar();
      ocupado = false;
    }
  };

  // ------------------------------------------------------------- o painel

  const { corpo, dizer } = globalThis.PPX.painel({
    id: 'escada',
    titulo: 'Escada',
    largura: 290,
    canto: { left: '16px', bottom: '16px' },
  });
  corpo.innerHTML = `
    <div class="nota">Times a treinar, por ordem. Vazio: treina a equipe que estiver.</div>
    <div class="lista" data-times></div>
    <label>Time <select data-novo-time></select><button type="button" class="b" data-por-time>Adicionar</button></label>
    <label>Aluno <select data-aluno><option value="">o de menor nível</option></select></label>
    <label>Margem acima <input data-margem type="number" min="0" max="20" step="1"></label>
    <label>Parar no Nv. <input data-final type="number" min="2" max="100" step="1"></label>
    <label>A cada (min) <input data-intervalo type="number" min="1" max="60" step="1"></label>
    <div class="nota">Põe o aluno para lutar, na caçada de nível mais alto que ele aguenta. Com times na fila, o aluno é o de menor nível do time, e o próximo time entra quando todos chegarem ao nível final.</div>
    <div class="botoes">
      <button class="b" data-ligar>Ligar</button>
      <button class="b" data-agora>Verificar agora</button>
    </div>`;
  const $ = (s) => corpo.querySelector(s);

  let equipe = [];
  const desenhar = () => {
    const sel = $('[data-aluno]');
    sel.innerHTML =
      '<option value="">o de menor nível</option>' +
      equipe.map((c) => `<option value="${escapar(c.id)}">${escapar(c.nome)} Nv.${c.nivel}</option>`).join('');
    sel.value = equipe.some((c) => c.id === cfg.aluno) ? cfg.aluno : '';
    sel.disabled = cfg.times.length > 0;
    const guardados = globalThis.PPX.timesGuardados?.() || [];
    $('[data-times]').innerHTML = cfg.times
      .map((n, i) => {
        const t = guardados.find((x) => x.nome === n);
        const emCampo = t && equipe.length && mesmos(t.ids, equipe);
        return `<div class="linha${emCampo ? ' atual' : ''}"><span class="nome">${i + 1}. ${escapar(n)}
          <small>${t ? `${t.ids.length} Pokémon${emCampo ? ' · em campo' : ''}` : 'não existe mais no Times'}</small></span>
          <button type="button" class="b" data-sobe="${i}" title="Treinar antes" ${i ? '' : 'disabled'}>↑</button>
          <button type="button" class="b" data-tira="${i}" title="Tirar da fila">×</button></div>`;
      })
      .join('');
    const livres = guardados.filter((t) => !cfg.times.includes(t.nome));
    $('[data-novo-time]').innerHTML = livres.length
      ? livres.map((t) => `<option value="${escapar(t.nome)}">${escapar(t.nome)}</option>`).join('')
      : `<option value="">${guardados.length ? 'todos já estão na fila' : 'guarde um time no Times (Alt+Y)'}</option>`;
    $('[data-por-time]').disabled = !livres.length;
    for (const k of ['margem', 'final', 'intervalo'])
      if (document.activeElement !== $(`[data-${k}]`)) $(`[data-${k}]`).value = cfg[k];
    $('[data-ligar]').textContent = cfg.ligada ? 'Desligar' : 'Ligar';
  };

  const lerEquipeParaPainel = async () => {
    try {
      equipe = await lerEquipe();
    } catch {
      /* o painel mostra o que tinha; a batida diz o erro. */
    }
    desenhar();
  };

  $('[data-aluno]').addEventListener('change', (e) => {
    cfg.aluno = e.target.value;
    gravar();
  });
  const mudarFila = (nova) => {
    cfg.times = nova;
    pulados.clear();
    gravar();
    desenhar();
  };
  $('[data-por-time]').addEventListener('click', () => {
    const n = $('[data-novo-time]').value;
    if (n && !cfg.times.includes(n)) mudarFila([...cfg.times, n]);
  });
  $('[data-times]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = Number(b.dataset.sobe ?? b.dataset.tira);
    const nova = [...cfg.times];
    const [n] = nova.splice(i, 1);
    if (b.dataset.sobe !== undefined) nova.splice(Math.max(0, i - 1), 0, n);
    mudarFila(nova);
  });
  // Um time guardado depois de a Escada abrir aparece ao passar o rato pelo painel. Com a lista
  // aberta não se redesenha: fecharia na mão de quem escolhe.
  corpo.addEventListener('pointerenter', () => {
    if (document.activeElement !== $('[data-novo-time]')) desenhar();
  });
  const numero = (k, min, max) =>
    $(`[data-${k}]`).addEventListener('change', (e) => {
      const n = Math.round(Number(e.target.value));
      cfg[k] = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : PADRAO[k];
      gravar();
      desenhar();
      if (k === 'intervalo') reagendar();
    });
  numero('margem', 0, 20);
  numero('final', 2, 100);
  numero('intervalo', 1, 60);

  $('[data-ligar]').addEventListener('click', () => {
    cfg.ligada = !cfg.ligada;
    pulados.clear();
    gravar();
    desenhar();
    dizer(cfg.ligada ? 'Ligada.' : 'Parada. Não mexo em nada.');
    if (cfg.ligada) void batida();
  });
  $('[data-agora]').addEventListener('click', () => {
    if (!cfg.ligada) return dizer('Ligue a Escada primeiro.', true);
    void batida();
  });

  const botoes = globalThis.PPX?.config?.montarBotoes({
    id: 'escada',
    nome: 'Escada',
    // O aluno e os times são desta conta e não viajam; o resto é configuração.
    coletar: () => ({ margem: cfg.margem, final: cfg.final, intervalo: cfg.intervalo }),
    aplicar: (d) => {
      const n = (v, min, max, p) => {
        const x = Math.round(Number(v));
        return Number.isFinite(x) && x >= min && x <= max ? x : p;
      };
      cfg.margem = n(d?.margem, 0, 20, cfg.margem);
      cfg.final = n(d?.final, 2, 100, cfg.final);
      cfg.intervalo = n(d?.intervalo, 1, 60, cfg.intervalo);
      gravar();
      desenhar();
      reagendar();
    },
    avisar: dizer,
  });
  if (botoes) corpo.append(botoes.el);

  let relogio = 0;
  function reagendar() {
    clearInterval(relogio);
    relogio = setInterval(() => void batida(), cfg.intervalo * 60000);
  }

  addEventListener('keydown', (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k !== 'u' && k !== 'i') return;
    e.preventDefault();
    const el = document.getElementById('lioncode-escada');
    if (el) el.style.display = k === 'i' ? 'block' : 'none';
    globalThis.PPX?.anotar?.('escada', k === 'i');
  });

  jogo.ouvir('team.updated', (d) => {
    if (!d?.team) return;
    equipe = daEquipe(d);
    desenhar();
  });
  reagendar();
  dizer(cfg.ligada ? 'Ligada.' : 'Parada. Não mexo em nada.');
  void lerEquipeParaPainel();
  if (cfg.ligada) setTimeout(() => void batida(), 5000);
});
})();
