// Rampage: uma tentativa por janela marcada, com o time de Rampage do jogo, e volta para a caçada —
// refeita para o jogo novo (14/12/2026).
//
// O QUE O JOGO NOVO DIZ, medido na conta do dono:
//
//   rampage.state → { enabled, day, days[{ elements, stages[{ name, fromLevel }] }],
//                     today: { used, running, attempts, limit, damage, lives }, week, team }
//     `limit: -1` = sem limite de tentativas no dia; cada uma dura `durationMs` (180 s).
//   rampage.enter {} → começa uma tentativa. Quem faz o treinador ir para a arena é o store da
//     Rampage (ver `jogo-main.js`, ação `rampage.entrar`), como o botão do jogo.
//   o time da Rampage é do jogo e separado da equipe de caçada (`rampage.team.save`); esta
//     ferramenta usa o que estiver salvo lá — o formato dos `slots` ainda não foi medido.
(() => {
  'use strict';

  /** Pode entrar agora? Pura. */
  const podeEntrar = (st) => {
    if (!st?.enabled) return 'a Rampage está desligada no jogo';
    const t = st.today || {};
    if (t.running) return 'já há uma tentativa a correr';
    if (Number(t.limit) >= 0 && Number(t.attempts) >= Number(t.limit)) return 'as tentativas de hoje acabaram';
    if (!(st.team || []).length) return 'o time da Rampage está vazio (monte-o na janela Rampage do jogo)';
    return '';
  };

  if (typeof module === 'object' && module) module.exports = { podeEntrar };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'rampage', nome: 'Rampage', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const CHAVE = 'lioncode:rampage:v2';
    const MINHA_VEZ = 'rampage';
    const { jogo, escapar } = globalThis.PPX;
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const lido = globalThis.PPX.lerChave(CHAVE, null) || {};
    const cfg = { ligado: false, horarios: '', dias: '', ultima: 0, ...lido };
    const gravar = () => globalThis.PPX.gravarChave(CHAVE, cfg);
    const moeda = (n) => Number(n || 0).toLocaleString('pt-BR');
    let ocupado = false;

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'rampage', titulo: 'Rampage', largura: 270, canto: { left: '300px', bottom: '16px' } });
    corpo.innerHTML = `
      <div class="nota" data-hoje>…</div>
      <div class="botoes"><button class="b" data-ler>Ler</button><button class="b" data-agora>Entrar agora</button></div>
      <div class="nota" style="margin-top:6px">Sozinha, uma tentativa por janela</div>
      <label>Horários <input data-horarios placeholder="21:00-22:00" style="width:150px"></label>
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

    const mostrar = (st) => {
      const d = (st?.days || []).find((x) => x.day === st.day) || {};
      const t = st?.today || {};
      const chefes = (d.stages || []).map((s) => s.name).join(' → ');
      $('[data-hoje]').innerHTML =
        `Hoje: <b>${escapar((d.elements || []).join(', ') || '?')}</b> · ${escapar(chefes)}<br>` +
        `Tentativas ${t.attempts ?? 0}${Number(t.limit) >= 0 ? `/${t.limit}` : ' (sem limite)'} · dano hoje ${moeda(t.damage)} · semana ${moeda(st?.week?.damage)}` +
        `<br>Time: ${escapar((st?.team || []).map((c) => `${c.name} Nv.${c.level}`).join(', ') || 'vazio')}`;
    };
    const ler = async () => {
      const st = await jogo.chamar('rampage.state');
      mostrar(st);
      return st;
    };

    const rodada = async () => {
      if (ocupado) return;
      ocupado = true;
      desenhar();
      let soltar = null;
      let voltarPara = null;
      try {
        soltar = await globalThis.PPX.esperarAVez(MINHA_VEZ, dizer);
        if (!soltar) return dizer('Desisti: o jogo ficou ocupado tempo demais.', true);
        const st = await ler();
        const nao = podeEntrar(st);
        if (nao) return dizer(`Não entrei: ${nao}.`);
        voltarPara = (await globalThis.PPX.lugares?.atual?.().catch(() => null))?.lugar || null;
        dizer('Entrando na Rampage…');
        const antes = Number(st.today?.attempts) || 0;
        const r = await jogo.chamar('rampage.entrar');
        await espera(1500);
        let agora = await ler();
        if (!agora.today?.running && (Number(agora.today?.attempts) || 0) <= antes)
          return dizer(`O jogo não começou a tentativa${r?.avisos?.length ? `: ${r.avisos.at(-1)}` : '.'}`, true);
        const ate = Date.now() + (Number(st.durationMs) || 180000) + 90000;
        while (agora.today?.running && Date.now() < ate) {
          dizer('Rampage em curso…');
          await espera(10000);
          agora = await ler();
        }
        dizer(`Rampage terminada: dano ${moeda(agora.today?.damage)}.`);
      } catch (e) {
        dizer(`Não consegui: ${e.message}`, true);
      } finally {
        try {
          if (voltarPara) await globalThis.PPX.lugares.entrar(voltarPara, dizer);
        } catch (e) {
          dizer(`Não consegui voltar para a caçada: ${e.message}`, true);
        }
        if (soltar) soltar();
        ocupado = false;
        desenhar();
      }
    };

    const desenhar = () => {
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
    $('[data-horarios]').addEventListener('change', (e) => {
      cfg.horarios = e.target.value.trim();
      gravar();
      agendar();
    });

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'rampage',
      nome: 'Rampage',
      coletar: () => ({ horarios: cfg.horarios, dias: cfg.dias }),
      aplicar: (d) => {
        if (ocupado) throw new Error('espere a tentativa terminar antes de importar');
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


    desenhar();
    agendar();
    void ler().catch(() => {});
  });
})();
