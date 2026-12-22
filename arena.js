// Arena de Defesa: faz os ataques grátis do dia, dentro da janela de horário marcada — refeita
// para o jogo novo (14/12/2026).
//
// O QUE O JOGO NOVO DIZ, medido na conta do dono:
//
//   pvp.defense.state → { attempts: { used, limit: 5, remaining, extra_diamonds, … },
//                         defense: { complete, required: 6 }, opponents[{ trainer_id, name, power,
//                         points, used, win_points, loss_points }], rules }
//     rules: team_size 6, require_defense_to_attack (sem defesa de 6 não se ataca),
//            unique_species, pair_daily_limit 1, battle_timeout_seconds 240
//   pvp.defense.attack { opponent_id, creature_ids, max_tickets, max_diamonds, idempotency_key }
//     a própria tela do jogo manda max_tickets/max_diamonds para dizer quanto aceita pagar.
//
// O QUE ESTA FERRAMENTA NUNCA FAZ. O dono foi explícito na 1.41: **nunca comprar entrada nem
// atualização com cristal**. Aqui isso é código: só ataca com `attempts.remaining > 0` (as grátis),
// manda sempre `max_tickets: 0` e `max_diamonds: 0`, e não atualiza a lista de rivais.
(() => {
  'use strict';

  /** O rival a atacar: o de menor poder ainda não usado hoje. Pura. */
  const escolherRival = (opponents) =>
    (opponents || [])
      .filter((o) => o && !o.used && o.trainer_id)
      .sort((a, b) => (Number(a.power) || 0) - (Number(b.power) || 0) || (Number(b.win_points) || 0) - (Number(a.win_points) || 0))[0] || null;

  /** Por que não atacar agora — ou `''`. Pura. */
  const motivoParaNao = (st, equipe) => {
    if (!st?.enabled) return 'a Arena está desligada no jogo';
    if (st.rules?.require_defense_to_attack && !st.defense?.complete)
      return `monte a defesa no jogo primeiro (${st.defense?.valid_count ?? 0}/${st.defense?.required ?? 6})`;
    if (!(Number(st.attempts?.remaining) > 0)) return 'os ataques grátis de hoje acabaram';
    const precisa = Number(st.rules?.team_size) || 6;
    if ((equipe || []).length < precisa) return `a equipe de ataque precisa de ${precisa} Pokémon (tem ${(equipe || []).length})`;
    if (!escolherRival(st.opponents)) return 'nenhum rival disponível hoje';
    return '';
  };

  if (typeof module === 'object' && module) module.exports = { escolherRival, motivoParaNao };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'arena', nome: 'Arena de Defesa', atalhos: 'Alt+M esconde · Alt+Shift+M mostra' }, () => {
    'use strict';

    const CHAVE = 'lioncode:arena:v2';
    const MINHA_VEZ = 'arena';
    const { jogo, escapar } = globalThis.PPX;
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const lido = globalThis.PPX.lerChave(CHAVE, null) || {};
    const cfg = { time: '', ligado: false, horarios: '', dias: '', ultima: 0, ...lido };
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    let ocupado = false;

    const chave = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

    const equipeDeAtaque = async () => {
      const t = cfg.time && (globalThis.PPX.timesGuardados?.() || []).find((x) => x.nome === cfg.time);
      if (t) return t.ids;
      return ((await jogo.chamar('team.slots'))?.team || []).map((c) => c.id);
    };

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'arena', titulo: 'Arena de Defesa', largura: 280, canto: { right: '320px', bottom: '16px' } });
    corpo.innerHTML = `
      <div class="nota" data-resumo>…</div>
      <label>Atacar com <select data-time></select></label>
      <div class="nota">Só os ataques grátis do dia. Nunca paga com diamante nem com ticket.</div>
      <div class="botoes"><button class="b" data-ler>Ler</button><button class="b" data-agora>Atacar agora</button></div>
      <div class="nota" style="margin-top:6px">Sozinha, os ataques grátis numa janela</div>
      <label>Horários <input data-horarios placeholder="22:00-23:00" style="width:150px"></label>
      <div class="botoes"><button class="b" data-auto></button></div>
      <div class="nota" data-proxima></div>`;
    const $ = (s) => corpo.querySelector(s);

    const editorDias = globalThis.PPX?.agenda?.montarControles({
      resumoDe: (dias) => globalThis.PPX.agenda.resumo({ dias, horarios: cfg.horarios }),
    });
    if (editorDias) {
      $('[data-horarios]').parentElement.after(editorDias.el);
      editorDias.escrever(cfg.dias);
      editorDias.campo.addEventListener('change', () => {
        cfg.dias = editorDias.campo.value;
        gravar();
        agendar();
      });
    }

    const ler = async () => {
      const st = await jogo.chamar('pvp.defense.state');
      const a = st?.attempts || {};
      const p = st?.profile || {};
      const r = escolherRival(st?.opponents);
      $('[data-resumo]').innerHTML =
        `${escapar(p.tier?.name || '')} · ${p.points ?? '?'} pontos · ataques grátis ${a.remaining ?? '?'}/${a.limit ?? '?'}<br>` +
        `Defesa: ${st?.defense?.complete ? 'pronta' : `${st?.defense?.valid_count ?? 0}/${st?.defense?.required ?? 6} (monte no jogo)`}` +
        (r ? `<br>Próximo rival: ${escapar(r.name)} (poder ${r.power}, +${r.win_points}/−${r.loss_points})` : '');
      return st;
    };

    const rodada = async () => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      let soltar = null;
      try {
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        let feitos = 0;
        for (let volta = 0; volta < 5; volta++) {
          const st = await ler();
          const equipe = await equipeDeAtaque();
          const nao = motivoParaNao(st, equipe);
          if (nao) {
            dizer(feitos ? `${feitos} ataque(s) feito(s). Parei: ${nao}.` : `Não ataquei: ${nao}.`, !feitos && volta === 0 && !/acabaram/.test(nao));
            return;
          }
          const rival = escolherRival(st.opponents);
          const precisa = Number(st.rules?.team_size) || 6;
          const ataquesAntes = Number(st.profile?.attacks) || 0;
          dizer(`Atacando ${rival.name}…`);
          await jogo.chamar('pvp.defense.attack', {
            opponent_id: rival.trainer_id,
            creature_ids: equipe.slice(0, precisa),
            max_tickets: 0,
            max_diamonds: 0,
            idempotency_key: chave(),
          });
          // A luta corre no servidor (contagem de 30 s, no máximo 240 s). Espera ela contar.
          const ate = Date.now() + 300000;
          for (;;) {
            await espera(10000);
            const agora = await jogo.chamar('pvp.defense.state');
            if ((Number(agora?.profile?.attacks) || 0) > ataquesAntes || Date.now() > ate) break;
            dizer(`Lutando contra ${rival.name}…`);
          }
          feitos++;
        }
        dizer(`${feitos} ataque(s) feito(s).`);
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
      } finally {
        if (soltar) soltar();
        ocupado = false;
        desenhar();
        void ler().catch(() => {});
      }
    };

    const desenhar = () => {
      const times = globalThis.PPX.timesGuardados?.() || [];
      $('[data-time]').innerHTML =
        `<option value="">a equipe que estiver</option>` + times.map((t) => `<option value="${escapar(t.nome)}">${escapar(t.nome)}</option>`).join('');
      $('[data-time]').value = times.some((t) => t.nome === cfg.time) ? cfg.time : '';
      $('[data-horarios]').value = cfg.horarios;
      $('[data-auto]').textContent = cfg.ligado ? 'Desligar' : 'Ligar';
      $('[data-agora]').disabled = ocupado;
    };
    let relogio = 0;
    const agendar = () => {
      clearTimeout(relogio);
      const ms = cfg.ligado ? (globalThis.PPX?.agenda?.esperaDaAgenda({ horarios: cfg.horarios, dias: cfg.dias }, cfg.ultima) ?? null) : null;
      if (ms !== null)
        relogio = setTimeout(() => {
          cfg.ultima = Date.now();
          gravar();
          void rodada().finally(agendar);
        }, ms);
      $('[data-proxima]').textContent = !cfg.ligado
        ? 'Desligada.'
        : ms === null
          ? 'Ligada, mas sem horário válido.'
          : `Próxima por volta das ${new Date(Date.now() + ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`;
    };

    $('[data-ler]').addEventListener('click', () => void ler().catch((e) => dizer(`Não consegui ler: ${e.message}`, true)));
    $('[data-agora]').addEventListener('click', () => void rodada());
    $('[data-auto]').addEventListener('click', () => {
      cfg.ligado = !cfg.ligado;
      gravar();
      desenhar();
      agendar();
    });
    corpo.addEventListener('change', (e) => {
      if (e.target.matches('[data-time]')) cfg.time = e.target.value;
      else if (e.target.matches('[data-horarios]')) cfg.horarios = e.target.value.trim();
      else return;
      gravar();
      agendar();
    });

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'arena',
      nome: 'Arena de Defesa',
      coletar: () => ({ horarios: cfg.horarios, dias: cfg.dias }),
      aplicar: (d) => {
        if (ocupado) throw new Error('espere os ataques terminarem antes de importar');
        cfg.horarios = String(d?.horarios ?? '').slice(0, 200);
        cfg.dias = String(d?.dias ?? '').slice(0, 200);
        cfg.ligado = false;
        editorDias?.escrever(cfg.dias);
        gravar();
        desenhar();
        agendar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    addEventListener('keydown', (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.key.toLowerCase() !== 'm') return;
      e.preventDefault();
      const el = document.getElementById('lioncode-arena');
      if (el) el.style.display = e.shiftKey ? 'block' : 'none';
      globalThis.PPX?.anotar?.('arena', e.shiftKey);
      if (e.shiftKey) void ler().catch(() => {});
    });

    desenhar();
    agendar();
  });
})();
