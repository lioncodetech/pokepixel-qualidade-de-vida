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

  if (typeof module === 'object' && module) module.exports = { escolher, deveTrocar };
  if (typeof PPX !== 'object' || !PPX) return;

PPX.modulo({ id: 'escada', nome: 'Escada de caçadas', atalhos: 'Alt+U esconde · Alt+I mostra' }, () => {
  'use strict';

  const CHAVE = 'lioncode:escada:v2';
  const MINHA_VEZ = 'escada';
  const { jogo, escapar } = globalThis.PPX;

  const PADRAO = { ligada: false, aluno: '', margem: 0, final: 90, intervalo: 2 };
  const cfg = { ...PADRAO, ...(globalThis.PPX.lerChave(CHAVE, null) || {}) };
  const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);

  globalThis.PPX.escada = { escolher, deveTrocar };

  // ------------------------------------------------------------- o jogo

  const daEquipe = (r) =>
    (r?.team || []).map((c) => ({
      id: c.id,
      nome: String(c.nickname || c.speciesId || '?'),
      nivel: Number(c.level) || 0,
    }));
  const lerEquipe = async () => daEquipe(await jogo.chamar('team.slots'));

  const nome = (s) => `${s.speciesId} Nv.${s.nivel} (${s.mapa})`;

  /**
   * Caçadas que o jogo recusou nesta sessão por um motivo que não passa sozinho. A espera entre
   * trocas NÃO entra aqui — essa passa, e `PPX.lugares.entrar` espera por ela.
   */
  const recusadas = new Set();
  let ocupado = false;
  let ultimo = '';

  const batida = async () => {
    if (!cfg.ligada || ocupado) return;
    ocupado = true;
    let soltar = null;
    try {
      const equipe = await lerEquipe();
      if (!equipe.length) return dizer('A equipe está vazia.', true);
      const aluno = equipe.find((c) => c.id === cfg.aluno) || equipe.slice().sort((a, b) => a.nivel - b.nivel)[0];
      ultimo = `${aluno.nome} Nv.${aluno.nivel}`;
      if (aluno.nivel >= cfg.final) {
        cfg.ligada = false;
        gravar();
        desenhar();
        return dizer(`${aluno.nome} chegou ao Nv.${aluno.nivel}. Escada desligada.`);
      }
      const abertos = (await globalThis.PPX.lugares.ler()).filter((s) => s.aberta);
      const onde = await globalThis.PPX.lugares.atual();
      // No mapa em que está, o que conta é o melhor que ele aguenta ali — é por onde a escada
      // entraria se o escolhesse.
      const atual = onde
        ? escolher(onde.doMapa.filter((s) => s.aberta), aluno.nivel, cfg.margem) || onde.lugar
        : null;
      for (;;) {
        const alvo = escolher(abertos, aluno.nivel, cfg.margem, recusadas);
        if (!alvo) return dizer(`Nenhuma caçada aberta até Nv.${aluno.nivel + cfg.margem}.`, true);
        if (!deveTrocar(atual, alvo)) return dizer(`${ultimo} — fica em ${atual ? atual.mapa : '?'}.`);
        if (!soltar) {
          soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
          if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        }
        try {
          // Sem sair antes: estando numa caçada, entrar noutra troca direto, e a saída também
          // contaria para o tempo mínimo entre trocas.
          dizer(`${ultimo}: indo para ${nome(alvo)}…`);
          await globalThis.PPX.lugares.entrar(alvo, dizer);
          return dizer(`${ultimo} — subiu para ${nome(alvo)}.`);
        } catch (e) {
          recusadas.add(alvo.speciesId);
          dizer(`O jogo recusou ${nome(alvo)}: ${e.message} Tentando a próxima…`, true);
        }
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
    largura: 260,
    canto: { left: '16px', bottom: '16px' },
  });
  corpo.innerHTML = `
    <label>Aluno <select data-aluno><option value="">o de menor nível</option></select></label>
    <label>Margem acima <input data-margem type="number" min="0" max="20" step="1"></label>
    <label>Parar no Nv. <input data-final type="number" min="2" max="100" step="1"></label>
    <label>A cada (min) <input data-intervalo type="number" min="1" max="60" step="1"></label>
    <div class="nota">Escolhe a caçada de nível mais alto que o aluno aguenta e troca quando houver uma melhor.</div>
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
    // O aluno é um id desta conta e não viaja; o resto é configuração.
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
