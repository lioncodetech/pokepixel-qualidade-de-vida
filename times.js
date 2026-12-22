// Times: guardar a equipe e trocá-la num clique — refeito para o jogo novo (14/12/2026).
//
// O QUE MUDOU. O jogo antigo não tinha times salvos e a troca era feita clicando Equipar e
// Desequipar no inventário, um Pokémon de cada vez, lendo o HUD para saber se tinha dado certo.
// O jogo novo fala por chamadas com nome, e a equipe muda com quatro delas, todas medidas na conta
// do dono em 14/12/2026:
//
//   team.add     { creatureId }                      põe no fim da equipe
//   team.replace { slotCreatureId, creatureId }      troca um pelo outro NO MESMO LUGAR
//   team.remove  { creatureId, successorId }         tira (successor: quem assume se era o ativo)
//   team.reorder { order: [ids] }                    põe na ordem pedida
//
// e `team.setActive { creatureId }` escolhe quem luta — que é independente da ordem: medido, ele
// não mexeu na fila.
//
// POR QUE NÃO SÓ OS PRESETS DO JOGO. O jogo novo tem cinco times salvos próprios, e parte deles é
// VIP. Estes aqui não têm limite, e são os que o Ginásio e a Escada chamam pelo nome. Os dois
// convivem: nada aqui escreve nos presets do jogo.
//
// QUEM ESTÁ NA EQUIPE É O SERVIDOR QUE DIZ. Continua a regra paga caro no jogo antigo: a composição
// vem de `team.slots`, lida de novo depois de cada troca, e a troca só conta como feita quando a
// leitura bate com o pedido.
//
// OS TIMES ANTIGOS NÃO VOLTAM. O jogo novo começou do zero: dos 32 Pokémon guardados nos times da
// 1.41, nenhum existe na conta nova (medido: `pc.ids`, 16 Pokémon, 0 em comum). A chave antiga
// (`lioncode:times:guardados`) fica onde estava, intocada; estes moram em `lioncode:times:v2`.
(() => {
  'use strict';

  const MAX = 6;

  // ------------------------------------------------------------ a conta pura

  /**
   * Os passos para ir da equipe `atual` à equipe `alvo`, os dois como listas de ids.
   *
   * Pura de propósito — é a parte que decide o que sai e o que entra, e dá para exercitar sem o
   * jogo na frente (`testes/times.test.mjs`).
   *
   * A ordem dos passos não é enfeite:
   *   1. **trocar** antes de pôr e tirar. Uma troca nunca deixa a equipe com mais de seis nem com
   *      zero — e uma equipe vazia, ou cheia com alguém ainda por entrar, é onde o jogo recusa;
   *   2. **pôr** os que sobram, enquanto ainda há lugar;
   *   3. **tirar** os que sobram, nunca o último;
   *   4. **ordenar** só se a ordem final não for já a pedida.
   */
  const plano = (atual, alvo) => {
    const desejado = [...new Set(alvo)].slice(0, MAX);
    const sai = atual.filter((id) => !desejado.includes(id));
    const entra = desejado.filter((id) => !atual.includes(id));
    const passos = [];
    let equipe = [...atual];
    const trocas = Math.min(sai.length, entra.length);
    for (let i = 0; i < trocas; i += 1) {
      passos.push({ tipo: 'trocar', de: sai[i], para: entra[i] });
      equipe = equipe.map((id) => (id === sai[i] ? entra[i] : id));
    }
    for (const id of entra.slice(trocas)) {
      passos.push({ tipo: 'por', id });
      equipe.push(id);
    }
    for (const id of sai.slice(trocas)) {
      passos.push({ tipo: 'tirar', id, sucessor: desejado[0] ?? null });
      equipe = equipe.filter((x) => x !== id);
    }
    if (desejado.length && equipe.join() !== desejado.join()) passos.push({ tipo: 'ordenar', ordem: desejado });
    return passos;
  };

  if (typeof module === 'object' && module) module.exports = { plano };
  if (typeof PPX !== 'object' || !PPX) return;

/**
 * Os times guardados, inteiros: `[{ nome, ids }]`. `PPX.times.lista()` dá só os NOMES, e quem a leu
 * como se desse os times (Venda, Tarefas, Ginásio, Arena) ficou sem ids: a proteção "time guardado"
 * não protegia ninguém (até 22/12/2026). Lê do armazenamento, fora do módulo, para a proteção valer
 * mesmo com a ferramenta Times desligada.
 */
PPX.timesGuardados = () => {
  const v = PPX.lerChave('lioncode:times:v2', []);
  return (Array.isArray(v) ? v : [])
    .filter((t) => t && typeof t.nome === 'string' && Array.isArray(t.ids))
    .map((t) => ({ nome: t.nome, ids: [...t.ids] }));
};

PPX.modulo({ id: 'times', nome: 'Times', atalhos: 'Alt+T esconde · Alt+Y mostra' }, () => {
  'use strict';

  const CHAVE = 'lioncode:times:v2';
  const MINHA_VEZ = 'times';
  const { jogo, escapar } = globalThis.PPX;

  const ler = () => {
    const v = globalThis.PPX.lerChave(CHAVE, []);
    return Array.isArray(v) ? v.filter((t) => t && typeof t.nome === 'string' && Array.isArray(t.ids)) : [];
  };
  let times = ler();
  const gravar = () => globalThis.PPX.gravarChave(CHAVE, times);

  // ------------------------------------------------------------- o jogo

  /** `team.slots` e o evento `team.updated` trazem o mesmo `{ slots, team }` (medido em 14/12/2026). */
  const daEquipe = (r) => {
    const porId = new Map((r?.team || []).map((c) => [c.id, c]));
    const ids = (r?.slots || []).map((s) => s.creatureId).filter(Boolean);
    return ids.map((id) => {
      const c = porId.get(id) || {};
      return { id, nome: String(c.nickname || c.speciesId || '?'), nivel: Number(c.level) || 0 };
    });
  };
  const lerEquipe = async () => daEquipe(await jogo.chamar('team.slots'));

  const executar = async (passo) => {
    if (passo.tipo === 'trocar')
      return jogo.chamar('team.replace', { slotCreatureId: passo.de, creatureId: passo.para });
    if (passo.tipo === 'por') return jogo.chamar('team.add', { creatureId: passo.id });
    if (passo.tipo === 'tirar')
      return jogo.chamar('team.remove', { creatureId: passo.id, successorId: passo.sucessor });
    if (passo.tipo === 'ordenar') return jogo.chamar('team.reorder', { order: passo.ordem });
    return null;
  };

  /**
   * Monta um time guardado. É uma PEÇA: o Ginásio e a Escada chamam isto já com a vez na mão, e
   * pedir a vez outra vez daria impasse com o próprio chamador (AGENTS.md, armadilha 2). Quem
   * clica no painel passa por `usarComVez`, que pede.
   */
  const usar = async (qual, dizer = () => {}) => {
    const time = typeof qual === 'object' ? qual : times.find((t) => t.nome === qual);
    if (!time) throw new Error(`não há time chamado "${qual}"`);
    const atual = (await lerEquipe()).map((c) => c.id);
    const passos = plano(atual, time.ids);
    if (!passos.length) {
      dizer(`${time.nome} já é a equipe.`);
      return { ok: true, nada: true };
    }
    for (const [i, passo] of passos.entries()) {
      dizer(`Montando ${time.nome}… (${i + 1}/${passos.length})`);
      await executar(passo);
    }
    if (time.ids[0]) await jogo.chamar('team.setActive', { creatureId: time.ids[0] }).catch(() => {});
    const depois = (await lerEquipe()).map((c) => c.id);
    const pedido = [...new Set(time.ids)].slice(0, MAX);
    if (depois.join() !== pedido.join()) {
      const faltam = pedido.filter((id) => !depois.includes(id)).length;
      throw new Error(
        faltam
          ? `${faltam} Pokémon de ${time.nome} não entraram — foram vendidos, ou estão noutra atividade?`
          : `a ordem de ${time.nome} não ficou como guardada`,
      );
    }
    return { ok: true };
  };

  /** O nome do time guardado que é exatamente a equipe de agora, ou `''`. */
  const qual = async () => {
    const ids = (await lerEquipe()).map((c) => c.id).join();
    return times.find((t) => t.ids.join() === ids)?.nome || '';
  };

  globalThis.PPX.times = { usar, qual, lista: () => times.map((t) => t.nome), plano };

  // ------------------------------------------------------------- o painel

  const { corpo, dizer } = globalThis.PPX.painel({ id: 'times', titulo: 'Times', largura: 270 });
  corpo.innerHTML = `
    <div class="nota" data-agora>Lendo a equipe…</div>
    <div class="lista" data-lista></div>
    <label><input data-nome placeholder="Nome do time" maxlength="40"></label>
    <div class="botoes"><button class="b" data-guardar>Guardar a equipe atual</button></div>`;
  const $ = (s) => corpo.querySelector(s);

  let ocupado = false;
  let equipeAgora = [];

  const desenhar = () => {
    $('[data-agora]').innerHTML = equipeAgora.length
      ? `Agora: ${equipeAgora.map((c) => `${escapar(c.nome)} <small>Nv.${c.nivel}</small>`).join(', ')}`
      : 'Equipe vazia, ou ainda não lida.';
    const agora = equipeAgora.map((c) => c.id).join();
    const lista = $('[data-lista]');
    if (!times.length) {
      lista.innerHTML = '<div class="vazio">Nenhum time guardado ainda.</div>';
      return;
    }
    lista.innerHTML = times
      .map(
        (t, i) => `
        <div class="linha${t.ids.join() === agora ? ' atual' : ''}">
          <span class="nome" title="${escapar((t.nomes || []).join(', '))}">${escapar(t.nome)}
            <small>${t.ids.length} Pokémon</small></span>
          <button class="b" data-usar="${i}" ${ocupado ? 'disabled' : ''}>Usar</button>
          <button class="b" data-renomear="${i}" title="Renomear">✎</button>
          <button class="b" data-apagar="${i}" title="Apagar">×</button>
        </div>`,
      )
      .join('');
  };

  const atualizar = async () => {
    try {
      equipeAgora = await lerEquipe();
    } catch (e) {
      dizer(`Não consegui ler a equipe: ${e.message}`, true);
    }
    desenhar();
  };

  const usarComVez = async (time) => {
    if (ocupado) return;
    ocupado = true;
    desenhar();
    let soltar = null;
    try {
      soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
      if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
      const r = await usar(time, dizer);
      if (!r.nada) dizer(`Pronto: ${time.nome}.`);
    } catch (e) {
      dizer(`Não consegui: ${e.message}`, true);
    } finally {
      if (soltar) soltar();
      ocupado = false;
      await atualizar();
    }
  };

  $('[data-guardar]').addEventListener('click', async () => {
    const nome = $('[data-nome]').value.trim();
    if (!nome) return dizer('Escreva um nome para o time.', true);
    await atualizar();
    if (!equipeAgora.length) return dizer('A equipe está vazia.', true);
    const novo = { nome, ids: equipeAgora.map((c) => c.id), nomes: equipeAgora.map((c) => c.nome) };
    const i = times.findIndex((t) => t.nome === nome);
    if (i >= 0 && !confirm(`Já existe "${nome}". Trocar pelo que está na equipe agora?`)) return;
    if (i >= 0) times[i] = novo;
    else times.push(novo);
    gravar();
    $('[data-nome]').value = '';
    dizer(`Guardado: ${nome}.`);
    desenhar();
  });

  $('[data-lista]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = Number(b.dataset.usar ?? b.dataset.renomear ?? b.dataset.apagar);
    const t = times[i];
    if (!t) return;
    if (b.dataset.usar !== undefined) return void usarComVez(t);
    if (b.dataset.renomear !== undefined) {
      const novo = prompt('Novo nome', t.nome)?.trim();
      if (!novo || novo === t.nome) return;
      if (times.some((x) => x.nome === novo)) return dizer(`Já existe "${novo}".`, true);
      t.nome = novo;
    } else if (confirm(`Apagar o time "${t.nome}"?`)) times.splice(i, 1);
    else return;
    gravar();
    desenhar();
  });

  // Sem exportar e importar, de propósito: os ids são desta conta, e noutra conta não apontam
  // para Pokémon nenhum (AGENTS.md: "o que a extensão descobriu sozinha não viaja").

  // O evento já traz a equipe: reler daria uma chamada a mais por troca, e o servidor conta-as
  // (ver o ritmo em `jogo-main.js`).
  jogo.ouvir('team.updated', (d) => {
    if (!d?.slots) return;
    equipeAgora = daEquipe(d);
    desenhar();
  });
  addEventListener('keydown', (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k !== 't' && k !== 'y') return;
    e.preventDefault();
    const el = document.getElementById('lioncode-times');
    if (el) el.style.display = k === 'y' ? 'block' : 'none';
    globalThis.PPX?.anotar?.('times', k === 'y');
  });
  void atualizar();
});
})();
