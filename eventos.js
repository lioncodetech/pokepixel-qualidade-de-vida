// Eventos: resgata o presente diário e as missões concluídas, e entra na raid do World Boss quando
// ela abre — refeito para o jogo novo (14/12/2026).
//
// O QUE O JOGO NOVO DIZ, medido na conta do dono:
//
//   daily.status → { can_claim, claimed_today, current_day, cycle_days, next_reset_at, days[] }
//   daily.claim {} → { reward, status }           o "Presente diário" (28 dias)
//   quests.claimAll {} → { claimed }              o botão "Resgatar tudo" das missões
//   worldboss.state → { agenda[], raid: { available, participating, queuePosition, bossName, … } }
//   entrar na raid é pelo store do World Boss (ver `jogo-main.js`, ação `worldboss.entrar`), que
//   leva o treinador para a arena na tela, como o botão do jogo.
//
// Nada aqui gasta: resgatar é de graça, e a raid não cobra entrada.
(() => {
  'use strict';

  /** O que fazer agora, pelo que o jogo disse. Pura. */
  const tarefas = ({ cfg, diario, chefe }) => {
    const fazer = [];
    if (cfg.diario && diario?.enabled && diario.can_claim) fazer.push('diario');
    if (cfg.chefe && chefe?.raid?.available && !chefe.raid.participating && !(chefe.raid.queuePosition > 0)) fazer.push('chefe');
    return fazer;
  };

  if (typeof module === 'object' && module) module.exports = { tarefas };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'eventos', nome: 'Eventos', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const CHAVE = 'lioncode:eventos:v2';
    const MINHA_VEZ = 'eventos';
    const { jogo, escapar } = globalThis.PPX;
    const lido = globalThis.PPX.lerChave(CHAVE, null) || {};
    const cfg = { diario: false, missoes: false, chefe: false, ultimasMissoes: 0, ...lido };
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    const MISSOES_A_CADA = 60 * 60000;
    let ocupado = false;

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'eventos', titulo: 'Eventos', largura: 270, canto: { right: '16px', bottom: '16px' } });
    corpo.innerHTML = `
      <label><input type="checkbox" data-c="diario"> Resgatar o presente diário</label>
      <label><input type="checkbox" data-c="missoes"> Resgatar missões concluídas (de hora em hora)</label>
      <label><input type="checkbox" data-c="chefe"> Entrar na raid do World Boss quando abrir</label>
      <div class="nota" data-resumo>…</div>
      <div class="botoes"><button class="b" data-agora>Verificar agora</button></div>`;
    const $ = (s) => corpo.querySelector(s);

    const ler = async () => {
      const [diario, chefe] = [await jogo.chamar('daily.status'), await jogo.chamar('worldboss.state')];
      const proxChefe = (chefe?.agenda || [])[0];
      $('[data-resumo]').innerHTML =
        `Presente: dia ${diario?.current_day ?? '?'}/${diario?.cycle_days ?? 28} · ${diario?.can_claim ? '<b>pronto</b>' : 'já resgatado'}<br>` +
        `World Boss: ${
          chefe?.raid?.available
            ? `<b>${escapar(chefe.raid.bossName || 'aberto')}</b>${chefe.raid.participating ? ' · você está nele' : ''}`
            : proxChefe
              ? `próximo ${escapar(JSON.stringify(proxChefe).slice(0, 60))}`
              : 'nenhum marcado'
        }`;
      return { diario, chefe };
    };

    const verificar = async ({ forcarMissoes = false } = {}) => {
      if (ocupado) return;
      ocupado = true;
      let soltar = null;
      try {
        const lidos = await ler();
        const fazer = tarefas({ cfg, ...lidos });
        const missoes = cfg.missoes && (forcarMissoes || Date.now() - cfg.ultimasMissoes > MISSOES_A_CADA);
        if (!fazer.length && !missoes) return;
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return;
        const feito = [];
        if (fazer.includes('diario')) {
          const r = await jogo.chamar('daily.claim');
          feito.push(`presente do dia${r?.reward?.display_name ? ` (${r.reward.display_name})` : ''}`);
        }
        if (missoes) {
          cfg.ultimasMissoes = Date.now();
          gravar();
          const r = await jogo.chamar('quests.claimAll');
          if (Number(r?.claimed) > 0) feito.push(`${r.claimed} missão(ões)`);
        }
        if (fazer.includes('chefe')) {
          const r = await jogo.chamar('worldboss.entrar');
          feito.push(`raid do World Boss${r?.avisos?.length ? ` (${r.avisos.at(-1)})` : ''}`);
        }
        dizer(feito.length ? `Feito: ${feito.join(', ')}.` : 'Nada novo.');
        await ler();
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
      } finally {
        if (soltar) soltar();
        ocupado = false;
      }
    };

    for (const el of corpo.querySelectorAll('[data-c]')) {
      el.checked = cfg[el.dataset.c] === true;
      el.addEventListener('change', () => {
        cfg[el.dataset.c] = el.checked;
        gravar();
        if (el.checked) void verificar();
      });
    }
    $('[data-agora]').addEventListener('click', () => void verificar({ forcarMissoes: true }));

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'eventos',
      nome: 'Eventos',
      coletar: () => ({ diario: cfg.diario, missoes: cfg.missoes, chefe: cfg.chefe }),
      aplicar: (d) => {
        for (const k of ['diario', 'missoes', 'chefe']) cfg[k] = d?.[k] === true;
        gravar();
        for (const el of corpo.querySelectorAll('[data-c]')) el.checked = cfg[el.dataset.c];
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);


    // Um minuto basta: a raid abre com uma preparação, e o presente vale o dia todo.
    setInterval(() => {
      if (cfg.diario || cfg.missoes || cfg.chefe) void verificar();
    }, 60000);
    void ler().catch(() => {});
  });
})();
