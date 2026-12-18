// Ocultar popups: Alt+B esconde os cartões que aparecem ao passar o mouse, Alt+N mostra de novo —
// refeito para o jogo novo (14/12/2026).
//
// O jogo novo desenha esses cartões com classes próprias, lidas do CSS dele em 14/12/2026:
//   .pp-hovercard  o cartão do Pokémon ao passar o mouse
//   .pp-ctip       o cartão das capturas e do diário de caçada
//   .pp-tooltip    as dicas de botões e itens
//   .pp-aetip      as dicas de efeitos e bônus ativos
// Só esconde: o jogo continua igual por baixo, e nada é pedido ao servidor.
//
// PACOTES ESPECIAIS (18/12/2026). Logo depois do login o próprio jogo abre a vitrine paga
// "Pacotes especiais" (a janela `founder`: Apoio Fundador, Advento de Natal…) sempre que há pacote
// à venda. O jogo não tem opção para isso — quem desliga a janela é o servidor. Com esta ferramenta
// ligada no menu, essa abertura automática é fechada como o X dela fecha (`closeWindow`, pela
// ponte), sem depender do Alt+B. Só a do login: a janela que aparece no primeiro minuto depois que o
// treinador entra. Abrir de propósito depois, pelo banner, fica aberto.
(() => {
  'use strict';

  const SELETORES = ['.pp-hovercard', '.pp-ctip', '.pp-tooltip', '.pp-aetip'];
  /** Quanto tempo depois do login uma janela de pacotes ainda conta como a abertura automática. */
  const JANELA_DO_LOGIN = 60000;
  /** Quanto se espera pelo login (a tela de entrar pode ficar aberta um bom tempo). */
  const ESPERA_DO_LOGIN = 30 * 60000;
  /** Ainda é a abertura automática? Pura. */
  const aindaNoLogin = (logadoEm, agora) => logadoEm > 0 && agora - logadoEm <= JANELA_DO_LOGIN;
  if (typeof module === 'object' && module) module.exports = { SELETORES, JANELA_DO_LOGIN, aindaNoLogin };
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

    // A vitrine de pacotes do login: olha a cada 2 s até o treinador entrar e, depois, por um
    // minuto; fecha uma vez e para.
    void (async () => {
      const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const fim = Date.now() + ESPERA_DO_LOGIN;
      let logadoEm = 0;
      while (Date.now() < fim) {
        await dormir(2000);
        let r = null;
        try {
          r = await PPX.jogo.chamar('janela.fecharPacotes', {}, { paciencia: 5000 });
        } catch {
          continue;
        }
        if (!r?.logado) continue;
        if (!logadoEm) logadoEm = Date.now();
        if (r.fechou || !aindaNoLogin(logadoEm, Date.now())) return;
      }
    })();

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
