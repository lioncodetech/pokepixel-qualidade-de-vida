// Layout padrão: guarda onde estão as janelas do jogo e os painéis do pacote, e põe tudo de volta
// num clique (Alt+L) — refeito para o jogo novo (14/12/2026).
//
// COMO O JOGO NOVO LEMBRA AS JANELAS, medido na conta do dono: cada janela (`.pp-window`) lê ao
// abrir a sua posição em `localStorage["pokepixel.win.pos.<id>"]` (`{ x, y }`) e o tamanho em
// `pokepixel.win.size.<id>` (`{ w, h }`), e grava-os quando é arrastada. Por isso arrumar as
// janelas do jogo é escrever essas chaves: uma janela fechada abre no lugar novo; uma que já está
// aberta vai para lá quando for reaberta (ou no próximo F5).
//
// Os painéis do pacote guardam o canto em `lioncode:<id>:posicao`, e o menu em
// `lioncode:pokepixel:menu-pos`; esses mudam na hora.
//
// O layout viaja (Exportar/Importar) para outra janela do LionMultInstance: posição de janela não é
// coisa de uma conta. O que chega de fora só é escrito se o nome da chave e a forma do valor
// baterem com o que está aqui.
(() => {
  'use strict';

  const DO_JOGO = /^pokepixel\.win\.(pos|size)\.[\w-]{1,60}$/;
  const DO_PACOTE = /^lioncode:([\w-]{1,40}):posicao$|^lioncode:pokepixel:menu-pos$/;
  const num = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 20000;

  /** O valor tem a forma que o jogo grava? Pura. */
  const valorDoJogo = (chave, v) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const ks = Object.keys(v).sort().join(',');
    if (/\.pos\./.test(chave)) return ks === 'x,y' && num(v.x) && num(v.y);
    return ks === 'h,w' && num(v.w) && num(v.h) && v.w > 0 && v.h > 0;
  };

  /** Só o que passa pela lista e pela forma. Pura; usada na foto e na importação. */
  const filtrar = (perfil, cantoValido = () => true) => {
    const jogo = {};
    const pacote = {};
    for (const [k, v] of Object.entries(perfil?.jogo || {})) if (DO_JOGO.test(k) && valorDoJogo(k, v)) jogo[k] = v;
    for (const [k, v] of Object.entries(perfil?.pacote || {})) if (DO_PACOTE.test(k) && cantoValido(v)) pacote[k] = v;
    return { jogo, pacote };
  };

  if (typeof module === 'object' && module) module.exports = { filtrar, valorDoJogo, DO_JOGO, DO_PACOTE };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'layout-padrao', nome: 'Layout padrão', atalhos: 'Alt+J esconde · Alt+K mostra · Alt+L arruma' }, () => {
    'use strict';

    const CHAVE = 'lioncode:layout-padrao:v2';
    const lerJSON = (k) => {
      try {
        return JSON.parse(localStorage.getItem(k));
      } catch {
        return null;
      }
    };
    /** Um canto de painel aceitável: o formato do núcleo, com números de verdade. */
    const cantoValido = (v) => {
      if (!v || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).length > 6) return false;
      const pos = globalThis.PPX?.canto?.doGuardado?.(v);
      return Boolean(pos) && num(Number(pos.x)) && num(Number(pos.y));
    };

    const fotografar = () => {
      const bruto = { jogo: {}, pacote: {} };
      for (const k of Object.keys(localStorage)) {
        if (DO_JOGO.test(k)) bruto.jogo[k] = lerJSON(k);
        else if (DO_PACOTE.test(k) && k !== 'lioncode:layout-padrao:posicao') bruto.pacote[k] = lerJSON(k);
      }
      return { ...filtrar(bruto, cantoValido), quando: new Date().toISOString() };
    };

    const aplicar = (perfil) => {
      const { jogo, pacote } = filtrar(perfil, cantoValido);
      for (const [k, v] of Object.entries(jogo)) localStorage.setItem(k, JSON.stringify(v));
      let mexidos = 0;
      for (const [k, v] of Object.entries(pacote)) {
        localStorage.setItem(k, JSON.stringify(v));
        const id = k.match(/^lioncode:([\w-]+):posicao$/)?.[1];
        const el = id ? document.getElementById(`lioncode-${id}`) : null;
        if (el && globalThis.PPX?.canto?.aplicar?.(el, v)) mexidos++;
      }
      return { jogo: Object.keys(jogo).length, pacote: Object.keys(pacote).length, mexidos };
    };

    const { corpo, dizer } = globalThis.PPX.painel({ id: 'layout-padrao', titulo: 'Layout padrão', largura: 250, canto: { right: '16px', top: '60px' } });
    corpo.innerHTML = `
      <div class="nota" data-resumo></div>
      <div class="botoes"><button class="b" data-guardar>Guardar o layout atual</button></div>
      <div class="botoes"><button class="b" data-arrumar>Arrumar tudo (Alt+L)</button></div>
      <div class="nota">As janelas do jogo que estiverem abertas vão para o lugar quando forem reabertas.</div>`;
    const $ = (s) => corpo.querySelector(s);
    const resumo = () => {
      const p = globalThis.PPX.lerChave(CHAVE, null);
      $('[data-resumo]').textContent = p
        ? `Guardado em ${new Date(p.quando).toLocaleString('pt-BR')}: ${Object.keys(p.jogo || {}).length} medidas de janelas do jogo e ${Object.keys(p.pacote || {}).length} painéis do pacote.`
        : 'Nenhum layout guardado ainda.';
    };
    const arrumar = () => {
      const p = globalThis.PPX.lerChave(CHAVE, null);
      if (!p) return dizer('Guarde um layout primeiro.', true);
      const r = aplicar(p);
      dizer(`Arrumado: ${r.mexidos} painel(éis) do pacote agora, e ${r.jogo} medida(s) de janelas do jogo para a próxima vez que abrirem.`);
    };

    $('[data-guardar]').addEventListener('click', () => {
      const p = fotografar();
      globalThis.PPX.gravarChave(CHAVE, p);
      resumo();
      dizer('Layout guardado.');
    });
    $('[data-arrumar]').addEventListener('click', arrumar);

    const botoes = globalThis.PPX?.config?.montarBotoes({
      id: 'layout-padrao',
      nome: 'Layout padrão',
      coletar: () => globalThis.PPX.lerChave(CHAVE, null) || fotografar(),
      aplicar: (d) => {
        const p = { ...filtrar(d, cantoValido), quando: new Date().toISOString() };
        if (!Object.keys(p.jogo).length && !Object.keys(p.pacote).length) throw new Error('o arquivo não tem nenhuma posição que eu reconheça');
        globalThis.PPX.gravarChave(CHAVE, p);
        resumo();
        arrumar();
      },
      avisar: dizer,
    });
    if (botoes) corpo.append(botoes.el);

    addEventListener('keydown', (e) => {
      if (!e.altKey || e.shiftKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k === 'l') {
        e.preventDefault();
        return arrumar();
      }
      if (k !== 'j' && k !== 'k') return;
      e.preventDefault();
      const el = document.getElementById('lioncode-layout-padrao');
      if (el) el.style.display = k === 'k' ? 'block' : 'none';
      globalThis.PPX?.anotar?.('layout-padrao', k === 'k');
    });

    resumo();
  });
})();
