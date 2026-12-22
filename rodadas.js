// O que PvP, Guilda e Cruzamento têm em comum: o painel com agenda, a rodada que pede a vez e
// acompanhar uma partida da Arena até o fim (22/12/2026).
//
// LIDO NO CÓDIGO DO JOGO em 22/12/2026, ainda NÃO medido numa conta:
//
//   pvp.state {} → { arena: { open, opensAt, closesAt }, queue, match, profile }
//     match: { id, mode: 'ranked' | 'duel' | …, bet, cup, guildWar, status, player: { team }, result }
//     status: accepting → countdown → fighting → completed | cancelled
//   pvp.ready { matchId, ids } diz a ordem; pvp.ack fecha o resultado.
//   A caçada segue durante a luta de PvP. Desistir ou não aparecer não conta: partida aceita vai até o fim.
(() => {
  'use strict';

  const FIM = new Set(['completed', 'cancelled']);

  /** Um valor de campo, sempre válido: o que veio torto vira o padrão. Pura. */
  const validar = (campo, v) => {
    if (campo.tipo === 'sim') return v === undefined ? campo.padrao === true : v === true;
    if (campo.tipo === 'time') return typeof v === 'string' ? v : '';
    const n = Math.floor(Number(v));
    if (v === '' || v === null || v === undefined || !Number.isFinite(n)) return campo.padrao;
    return Math.min(campo.max, Math.max(campo.min, n));
  };

  if (typeof module === 'object' && module) module.exports = { validar };
  if (typeof globalThis.PPX !== 'object' || !globalThis.PPX) return;
  const PPX = globalThis.PPX;
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

  const equipe = async () => (await PPX.jogo.chamar('team.slots'))?.team || [];

  /** Os ids do time guardado `nome`, ou os da equipe do momento. */
  const idsDoTime = async (nome) => {
    if (!nome) return (await equipe()).map((c) => c.id);
    const t = PPX.timesGuardados().find((x) => x.nome === nome);
    if (!t) throw new Error(`não há time chamado "${nome}"`);
    return t.ids;
  };

  /** Faz `fn` com o time `nome` montado e devolve a equipe como estava. */
  const comTime = async (nome, dizer, falhas, fn) => {
    if (!nome) return fn();
    const antes = (await equipe()).map((c) => c.id);
    try {
      await PPX.times.usar(nome, dizer);
      return await fn();
    } finally {
      await PPX.times.usar({ nome: 'o time de antes', ids: antes }, dizer).catch((e) => falhas.push(`devolver o time: ${e.message}`));
    }
  };

  /**
   * Leva uma partida até o fim e fecha-a. Devolve o `result` do jogo, ou `null` se foi cancelada.
   * Só aceita pela ação `pvp.aceitar`, que recusa duelo e aposta na própria ponte.
   */
  const seguirPartida = async (inicial, nome, dizer) => {
    const { id } = inicial;
    const ate = Date.now() + 20 * 60000;
    let m = inicial;
    let aceitei = false;
    let pronto = false;
    let erros = 0;
    while (m && m.id === id && !FIM.has(m.status)) {
      if (Date.now() > ate) throw new Error(`${nome}: a partida passou de 20 minutos; deixei-a no jogo`);
      dizer(`${nome}: ${m.status === 'fighting' ? 'em luta' : 'preparando'}…`);
      try {
        if (m.status === 'accepting' && !aceitei) {
          await PPX.jogo.chamar('pvp.aceitar', { matchId: id });
          aceitei = true;
        } else if (m.status === 'countdown' && !pronto) {
          pronto = true;
          const ids = (m.player?.team || []).map((c) => c.id);
          await PPX.jogo.chamar('pvp.ready', { matchId: id, ids: ids.length ? ids : (await equipe()).map((c) => c.id) });
        }
        await espera(2500);
        m = (await PPX.jogo.chamar('pvp.state'))?.match || null;
        erros = 0;
      } catch (e) {
        erros += 1;
        if (erros >= 5) throw e;
        await espera(2500);
      }
    }
    if (!m || m.id !== id || m.status === 'cancelled') return null;
    await PPX.jogo.chamar('pvp.fechar', { matchId: id }).catch(() => {});
    return m.result || {};
  };

  /**
   * Monta a ferramenta: painel, campos, agenda, Exportar/Importar e a rodada com a vez na mão.
   * `campos`: { chave: { tipo: 'sim' | 'numero' | 'time', rotulo, padrao, min, max } }.
   * `ler({ cfg })` devolve a frase do botão Ler; `fazer({ cfg, dizer, feito, falhas })` é a rodada.
   */
  const montar = ({ id, nome, chave, canto, campos, nota, exemplo, rotuloAgora, pedirVez, ler, fazer }) => {
    const { escapar } = PPX;
    const lido = PPX.lerChave(chave, null) || {};
    const cfg = { auto: { ligado: false, horarios: '', dias: '', ultima: 0, ...(lido.auto || {}) } };
    for (const [k, c] of Object.entries(campos)) cfg[k] = validar(c, lido[k]);
    const gravar = () => PPX.gravarChave(chave, cfg);
    let ocupado = false;

    const { corpo, dizer } = PPX.painel({ id, titulo: nome, largura: 290, canto });
    const linha = ([k, c]) =>
      c.tipo === 'sim'
        ? `<label><input type="checkbox" data-c-${k}> ${c.rotulo}</label>`
        : c.tipo === 'time'
          ? `<label>${c.rotulo} <select data-c-${k}></select></label>`
          : `<label>${c.rotulo} <input type="number" data-c-${k} min="${c.min}" max="${c.max}" style="width:80px"></label>`;
    corpo.innerHTML = `
      ${Object.entries(campos).map(linha).join('')}
      <div class="nota">${nota}</div>
      <div class="botoes"><button class="b" data-ler>Ler</button><button class="b" data-agora>${rotuloAgora}</button></div>
      <div class="nota" style="margin-top:6px">Sozinho, uma vez por janela</div>
      <label>Horários <input data-horarios placeholder="${exemplo}" style="width:150px"></label>
      <div class="botoes"><button class="b" data-auto></button></div>
      <div class="nota" data-proxima></div>`;
    const $ = (s) => corpo.querySelector(s);

    const desenhar = () => {
      const times = PPX.timesGuardados?.() || [];
      for (const [k, c] of Object.entries(campos)) {
        const el = $(`[data-c-${k}]`);
        if (c.tipo === 'sim') el.checked = cfg[k];
        else {
          if (c.tipo === 'time')
            el.innerHTML =
              '<option value="">a equipe que estiver</option>' +
              // Um time apagado aparece como tal: a rodada recusa, em vez de lutar com outro calada.
              [...times.map((t) => t.nome), ...(cfg[k] && !times.some((t) => t.nome === cfg[k]) ? [cfg[k]] : [])]
                .map((n) => `<option value="${escapar(n)}">${escapar(n)}</option>`)
                .join('');
          el.value = cfg[k];
        }
      }
      $('[data-horarios]').value = cfg.auto.horarios;
      $('[data-auto]').textContent = cfg.auto.ligado ? 'Desligar' : 'Ligar';
      $('[data-agora]').disabled = ocupado;
      $('[data-ler]').disabled = ocupado;
    };

    const rodada = async () => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      let soltar = null;
      const feito = [];
      const falhas = [];
      try {
        soltar = await pedirVez(dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        const fora = await PPX.lugares.foraPorque();
        if (fora) return dizer(`Não comecei: você está ${fora}.`, true);
        const luta = (await PPX.jogo.chamar('gym.current'))?.battle;
        if (luta && !FIM.has(luta.status)) return dizer('Não comecei: há uma luta em andamento.', true);
        await fazer({ cfg, dizer, feito, falhas });
      } catch (e) {
        falhas.push(e.message);
      } finally {
        if (feito.length || falhas.length)
          dizer(`${feito.length ? `${feito.join('; ')}.` : ''}${falhas.length ? ` Não consegui: ${falhas.join('; ')}.` : ''}`.trim(), falhas.length > 0);
        if (soltar) soltar();
        ocupado = false;
        desenhar();
      }
    };

    const editorDias = PPX.agenda?.montarControles({
      resumoDe: (dias) => PPX.agenda.resumo({ dias, horarios: cfg.auto.horarios }),
    });
    if (editorDias) {
      $('[data-horarios]').parentElement.after(editorDias.el);
      editorDias.escrever(cfg.auto.dias);
      editorDias.campo.addEventListener('change', () => {
        cfg.auto.dias = editorDias.campo.value;
        gravar();
        agendar();
      });
    }

    let relogio = 0;
    const agendar = () => {
      clearTimeout(relogio);
      const ms = cfg.auto.ligado
        ? (PPX.agenda?.esperaDaAgenda({ horarios: cfg.auto.horarios, dias: cfg.auto.dias }, cfg.auto.ultima) ?? null)
        : null;
      // O setTimeout não aceita mais de ~24,8 dias: esperas maiores dormem em pedaços.
      const LIMITE = 2 ** 31 - 1;
      if (ms !== null)
        relogio = setTimeout(
          () => {
            if (ms > LIMITE) return agendar();
            cfg.auto.ultima = Date.now();
            gravar();
            void rodada().finally(agendar);
          },
          Math.min(ms, LIMITE),
        );
      $('[data-proxima]').textContent = !cfg.auto.ligado
        ? 'Desligado.'
        : ms === null
          ? 'Ligado, mas sem horário válido.'
          : `Próximo: ${new Date(Date.now() + ms).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.`;
    };

    $('[data-ler]').addEventListener('click', async () => {
      try {
        dizer(await ler({ cfg }));
      } catch (e) {
        dizer(`Não consegui ler: ${e.message}`, true);
      }
    });
    $('[data-agora]').addEventListener('click', () => void rodada());
    $('[data-auto]').addEventListener('click', () => {
      cfg.auto.ligado = !cfg.auto.ligado;
      gravar();
      desenhar();
      agendar();
    });
    corpo.addEventListener('change', (e) => {
      const t = e.target;
      const campo = Object.entries(campos).find(([k]) => t.matches(`[data-c-${k}]`));
      if (campo) {
        const [k, c] = campo;
        cfg[k] = validar(c, c.tipo === 'sim' ? t.checked : t.value);
        if (c.tipo === 'numero') t.value = cfg[k];
      } else if (t.matches('[data-horarios]')) cfg.auto.horarios = t.value.trim().slice(0, 200);
      else return;
      gravar();
      agendar();
    });

    const botoes = PPX.config?.montarBotoes({
      id,
      nome,
      // Nome de time é desta conta e não viaja; o carimbo também não.
      coletar: () => ({
        ...Object.fromEntries(Object.entries(campos).filter(([, c]) => c.tipo !== 'time').map(([k]) => [k, cfg[k]])),
        horarios: cfg.auto.horarios,
        dias: cfg.auto.dias,
      }),
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a rodada terminar antes de importar');
        for (const [k, c] of Object.entries(campos)) if (c.tipo !== 'time') cfg[k] = validar(c, d?.[k]);
        cfg.auto = { ...cfg.auto, ligado: false, horarios: String(d?.horarios ?? '').slice(0, 200), dias: String(d?.dias ?? '').slice(0, 200) };
        editorDias?.escrever(cfg.auto.dias);
        gravar();
        desenhar();
        agendar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    desenhar();
    agendar();
  };

  PPX.rodadas = { espera, equipe, idsDoTime, comTime, seguirPartida, montar };
})();
