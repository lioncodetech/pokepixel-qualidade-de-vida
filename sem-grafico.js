// Sem gráfico: Alt+Shift+G desliga o desenho do mapa, Alt+Shift+H liga de novo — refeito para o jogo novo
// (14/12/2026). Roda no mundo da página (`world: "MAIN"`), porque precisa de alcançar o ritmo de
// quadros do próprio jogo.
//
// O QUE O JOGO NOVO DESENHA, medido na conta do dono: o mapa, o treinador e as caçadas são um
// único `<canvas>` WebGL2 dentro de `div.canvas`, redesenhado a cada quadro pelo
// `requestAnimationFrame` — umas **2.100 chamadas de desenho por segundo** parado na cidade. O
// resto (HUD, janelas, chat) é página comum, fora desse canvas.
//
// O CORTE. Com a ferramenta ligada:
//   1. o canvas do mapa fica escondido (o fundo fica escuro);
//   2. o `requestAnimationFrame` passa a correr **uma vez por segundo**. Medido: de ~2.100 para
//      ~70 chamadas de desenho por segundo, e o jogo continuou a funcionar — as caçadas, a luta e
//      a experiência são do servidor, não do desenho.
// As janelas e o HUD continuam iguais; só as animações delas ficam aos saltos.
//
// Desligar devolve o `requestAnimationFrame` original na hora.
(() => {
  'use strict';

  const CHAVE = 'pp-sem-grafico';
  const CHAVE_LIGADOS = 'lioncode:pokepixel:modulos';
  const RITMO = 1000;
  const ID_ESTILO = 'ppx-sem-grafico';
  const CSS = 'div.canvas > canvas{visibility:hidden!important}div.canvas{background:#10141c!important}';

  const ferramentaLigada = () => {
    try {
      return (JSON.parse(localStorage.getItem(CHAVE_LIGADOS)) ?? {})['sem-grafico'] !== false;
    } catch {
      return true;
    }
  };
  if (!ferramentaLigada()) return;

  const rafOriginal = window.requestAnimationFrame.bind(window);
  const cancelOriginal = window.cancelAnimationFrame.bind(window);
  const lentos = new Map();
  let proximo = 1;
  const rafLento = (cb) => {
    const id = -proximo++;
    lentos.set(id, setTimeout(() => {
      lentos.delete(id);
      cb(performance.now());
    }, RITMO));
    return id;
  };
  const cancelLento = (id) => {
    if (id < 0) {
      clearTimeout(lentos.get(id));
      lentos.delete(id);
    } else cancelOriginal(id);
  };

  let ativo = false;
  try {
    ativo = localStorage.getItem(CHAVE) === '1';
  } catch {
    ativo = false;
  }

  const aplicar = () => {
    window.requestAnimationFrame = ativo ? rafLento : rafOriginal;
    window.cancelAnimationFrame = ativo ? cancelLento : cancelOriginal;
    const posto = document.getElementById(ID_ESTILO);
    if (!ativo) return posto?.remove();
    if (posto) return;
    const estilo = document.createElement('style');
    estilo.id = ID_ESTILO;
    estilo.textContent = CSS;
    (document.head || document.documentElement).appendChild(estilo);
  };

  const contar = () =>
    document.dispatchEvent(new CustomEvent('ppx-estado', { detail: JSON.stringify({ id: 'sem-grafico', visivel: ativo }) }));

  const ligar = (sim) => {
    ativo = sim;
    try {
      localStorage.setItem(CHAVE, ativo ? '1' : '0');
    } catch {
      /* sem armazenamento: vale até recarregar */
    }
    aplicar();
    contar();
  };

  const aviso = (texto) => {
    const caixa = document.createElement('div');
    caixa.textContent = texto;
    caixa.style.cssText =
      'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483647;background:#11151dE0;color:#e6e9ef;' +
      'font:13px system-ui,sans-serif;padding:8px 14px;opacity:.88;border:1px solid #3a4152;border-radius:8px;pointer-events:none';
    document.body.appendChild(caixa);
    setTimeout(() => caixa.remove(), 1400);
  };

  addEventListener(
    'keydown',
    (e) => {
      // Com Shift: o Alt+G/Alt+H sem Shift é do Ginásio. Na 1.41 os dois usavam a mesma tecla, e o
      // Sem gráfico engolia o atalho do Ginásio.
      if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k !== 'g' && k !== 'h') return;
      e.preventDefault();
      e.stopPropagation();
      ligar(k === 'g');
      aviso(ativo ? 'Gráfico desligado (Alt+Shift+H liga)' : 'Gráfico ligado (Alt+Shift+G desliga)');
    },
    true,
  );

  // O menu do pacote mora no mundo isolado e fala com esta ferramenta pelo DOM.
  document.addEventListener('ppx-visivel', (e) => {
    try {
      const pedido = JSON.parse(e.detail);
      if (pedido.id === 'sem-grafico') ligar(pedido.mostrar === true);
    } catch {
      /* recado malformado */
    }
  });

  aplicar();
  contar();
})();
