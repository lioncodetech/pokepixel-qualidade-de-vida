// Ocultar popups: Alt+B esconde os cartões que aparecem ao passar o mouse, Alt+N mostra de novo —
// refeito para o jogo novo (14/12/2026).
//
// O jogo novo desenha esses cartões com classes próprias, lidas do CSS dele em 14/12/2026:
//   .pp-hovercard  o cartão do Pokémon ao passar o mouse
//   .pp-ctip       o cartão das capturas e do diário de caçada
//   .pp-tooltip    as dicas de botões e itens
//   .pp-aetip      as dicas de efeitos e bônus ativos
// Só esconde: o jogo continua igual por baixo, e nada é pedido ao servidor.
(() => {
  'use strict';

  const SELETORES = ['.pp-hovercard', '.pp-ctip', '.pp-tooltip', '.pp-aetip'];
  if (typeof module === 'object' && module) module.exports = { SELETORES };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'ocultar-popups', nome: 'Ocultar popups', atalhos: 'Alt+B esconde · Alt+N mostra' }, () => {
    const CHAVE = 'lmi-ocultar-popups';
    const CLASSE = 'lmi-sem-popups';
    const estilo = document.createElement('style');
    estilo.textContent = `${SELETORES.map((s) => `html.${CLASSE} ${s}`).join(',\n')} { visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; }`;
    (document.head || document.documentElement).appendChild(estilo);

    const aplicar = (sim) => {
      document.documentElement.classList.toggle(CLASSE, sim);
      try {
        localStorage.setItem(CHAVE, sim ? '1' : '0');
      } catch {
        /* sem armazenamento: vale até recarregar */
      }
    };
    let ligado = false;
    try {
      ligado = localStorage.getItem(CHAVE) === '1';
    } catch {
      ligado = false;
    }
    aplicar(ligado);

    addEventListener(
      'keydown',
      (e) => {
        if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const k = e.key.toLowerCase();
        if (k !== 'b' && k !== 'n') return;
        e.preventDefault();
        aplicar(k === 'b');
      },
      true,
    );
  });
})();
