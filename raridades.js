// Raridades: todos os seus Pokémon numa lista, com o número da qualidade, o IV e onde estão —
// refeita para o jogo novo (14/12/2026). Só lê; não clica em nada e não muda nada.
//
// De onde vem, medido na conta do dono: a equipe e a mochila em `state.sync` (`team`, `bag`) e o
// depósito em `pc.box` (`box`). Cada Pokémon traz `quality` ("comum"…"mitico"), `qualityMult`
// (1,2 a 2,6), `ivs`, `shiny` e `level`. As faixas de cada qualidade vêm de `awakening.config`
// (comum 1,20–1,30, raro 1,31–1,40, épico 1,41–1,55, lendário 1,56–1,70, …).
(() => {
  'use strict';

  const ORDEM = ['mitico', 'lendario', 'epico', 'raro', 'comum'];
  const NOMES = { comum: 'Comum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário', mitico: 'Mítico' };
  const ivTotal = (c) => Object.values(c?.ivs || {}).reduce((a, n) => a + (Number(n) || 0), 0);

  /** Junta e ordena: melhor qualidade primeiro. Pura. */
  const linhas = ({ equipe = [], mochila = [], deposito = [] }) => {
    const vistos = new Set();
    const fora = [];
    for (const [onde, lista] of [['equipe', equipe], ['mochila', mochila], ['depósito', deposito]])
      for (const c of lista || []) {
        if (!c?.id || vistos.has(c.id)) continue;
        vistos.add(c.id);
        fora.push({ id: c.id, nome: c.nickname || c.speciesId, nivel: c.level, qualidade: c.quality, mult: Number(c.qualityMult) || 0, iv: ivTotal(c), shiny: !!c.shiny, onde });
      }
    return fora.sort((a, b) => Number(b.shiny) - Number(a.shiny) || b.mult - a.mult);
  };

  if (typeof module === 'object' && module) module.exports = { linhas, ORDEM };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'raridades', nome: 'Raridades', atalhos: 'Alt+A esconde · Alt+S mostra' }, () => {
    'use strict';
    const { jogo, escapar } = globalThis.PPX;
    const { corpo, dizer } = globalThis.PPX.painel({ id: 'raridades', titulo: 'Raridades', largura: 320, canto: { left: '300px', top: '16px' } });
    corpo.innerHTML = `
      <div class="botoes"><input data-busca placeholder="filtrar: nome, qualidade, onde" style="flex:1"><button class="b" data-ler>Ler</button></div>
      <div class="nota" data-resumo></div>
      <div class="lista" data-lista style="max-height:360px"></div>`;
    const $ = (s) => corpo.querySelector(s);
    let todas = [];

    const desenhar = () => {
      const f = $('[data-busca]').value.trim().toLowerCase();
      const vis = todas.filter((l) => !f || `${l.nome} ${l.qualidade} ${NOMES[l.qualidade] || ''} ${l.onde}${l.shiny ? ' shiny' : ''}`.toLowerCase().includes(f));
      const conta = {};
      for (const l of todas) conta[l.qualidade] = (conta[l.qualidade] || 0) + 1;
      $('[data-resumo]').textContent = `${todas.length} Pokémon · ${ORDEM.filter((q) => conta[q]).map((q) => `${conta[q]} ${NOMES[q]}`).join(' · ')}`;
      $('[data-lista]').innerHTML = vis
        .map(
          (l) =>
            `<div class="linha"><span class="nome">${l.shiny ? '✨ ' : ''}${escapar(l.nome)} <small>${escapar(NOMES[l.qualidade] || l.qualidade)} ×${l.mult.toFixed(2)} · IV ${l.iv} · Nv.${l.nivel} · ${escapar(l.onde)}</small></span></div>`,
        )
        .join('');
    };

    const ler = async () => {
      try {
        const st = await jogo.chamar('state.sync');
        const pc = await jogo.chamar('pc.box');
        todas = linhas({ equipe: st?.team, mochila: st?.bag, deposito: pc?.box });
        desenhar();
      } catch (e) {
        dizer(`Não consegui ler: ${e.message}`, true);
      }
    };
    $('[data-ler]').addEventListener('click', () => void ler());
    $('[data-busca]').addEventListener('input', desenhar);

    addEventListener('keydown', (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const k = e.key.toLowerCase();
      if (k !== 'a' && k !== 's') return;
      e.preventDefault();
      const el = document.getElementById('lioncode-raridades');
      if (el) el.style.display = k === 's' ? 'block' : 'none';
      globalThis.PPX?.anotar?.('raridades', k === 's');
      if (k === 's') void ler();
    });
  });
})();
