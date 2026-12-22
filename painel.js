// PokePixel - qualidade de vida: a janelinha, partilhada.
//
// POR QUE EXISTE. Até a 1.41 cada ferramenta desenhava a própria janela: cabeçalho, minimizar,
// esconder, arrastar, lembrar o lugar, obedecer ao menu. Eram ~80 linhas iguais em cada arquivo, e
// uma correção num deles não chegava aos outros. Na reescrita para o jogo novo (14/12/2026) essa
// parte passou a morar aqui, uma vez.
//
// O CONTRATO COM O MENU continua o mesmo de sempre: `PPX.controlar(id, mostrar)` entrega ao menu o
// botão de mostrar e esconder, `PPX.visivel(id)` diz como a janela estava no último F5, e
// `PPX.anotar(id, false)` avisa o menu quando a pessoa fecha pelo ×.
(() => {
  'use strict';

  const ler = (chave, padrao) => {
    try {
      return JSON.parse(localStorage.getItem(chave)) ?? padrao;
    } catch {
      return padrao;
    }
  };
  const gravar = (chave, valor) => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      /* modo anônimo, ou armazenamento cheio. */
    }
  };

  const CSS = `
    .ppx-painel,.ppx-painel *{box-sizing:border-box}
    .ppx-painel{position:fixed;z-index:2147483000;background:var(--ppx-fundo);color:var(--ppx-texto);border:1px solid var(--ppx-borda);border-radius:var(--ppx-raio);font:var(--ppx-fonte);box-shadow:var(--ppx-sombra);max-height:var(--ppx-teto);overflow:auto;scrollbar-width:thin;scrollbar-color:var(--ppx-borda) transparent}
    .ppx-painel>header{display:flex;gap:8px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--ppx-borda);cursor:move;user-select:none}
    .ppx-painel>header strong{flex:1;font-size:13px}
    .ppx-painel>header button{border:0;background:none;color:var(--ppx-suave);font-size:16px;cursor:pointer;padding:0 2px}
    .ppx-painel .corpo{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:10px}
    .ppx-painel.minimizado .corpo{display:none}
    .ppx-painel label{display:flex;align-items:center;gap:6px;color:#c3ccda;font-size:12px}
    .ppx-painel input,.ppx-painel select{flex:1;min-width:0;border:1px solid var(--ppx-borda);border-radius:6px;background:var(--ppx-campo);color:var(--ppx-texto);padding:5px;font:inherit}
    .ppx-painel input[type=checkbox]{flex:none;margin:0}
    .ppx-painel button.b{cursor:pointer;border:1px solid var(--ppx-borda);border-radius:6px;background:var(--ppx-campo);color:var(--ppx-texto);padding:5px 8px;font:inherit}
    .ppx-painel button.b:disabled{opacity:.45;cursor:default}
    .ppx-painel button.b:hover:not(:disabled){background:#222b3d}
    .ppx-painel .botoes{display:flex;gap:6px;flex-wrap:wrap}
    .ppx-painel .botoes button{flex:1}
    .ppx-painel .lista{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;max-height:260px;overflow:auto}
    .ppx-painel .linha{display:flex;align-items:center;gap:6px;border:1px solid var(--ppx-borda);border-radius:6px;padding:5px 6px}
    .ppx-painel .linha .nome{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ppx-painel .linha .nome small{display:block;overflow:hidden;text-overflow:ellipsis}
    .ppx-painel .linha button{flex:none}
    .ppx-painel .linha small,.ppx-painel .nota{color:var(--ppx-suave);font-size:11px}
    .ppx-painel .linha.atual{border-color:#3a5a3f;background:#16241b}
    .ppx-painel .vazio{color:var(--ppx-suave);font-size:12px}
    .ppx-painel .estado{margin:0;font-size:12px;color:var(--ppx-suave);padding:0 10px 10px}
    .ppx-painel .mau{color:#f85149}`;

  let estiloPosto = false;
  const porEstilo = () => {
    if (estiloPosto) return;
    estiloPosto = true;
    const s = document.createElement('style');
    s.textContent = CSS;
    document.documentElement.append(s);
  };

  /**
   * Monta a janela de uma ferramenta. Devolve `{ el, corpo, dizer, mostrar, campo }`.
   *
   * `corpo` é onde a ferramenta põe o que é dela; o resto — o cabeçalho, o lugar, minimizar e
   * esconder — é daqui.
   */
  const painel = ({ id, titulo, largura = 260, canto = { left: '16px', top: '16px' } }) => {
    porEstilo();
    const CHAVE_POS = `lioncode:${id}:posicao`;
    const CHAVE_MIN = `lioncode:${id}:minimizado`;

    const el = document.createElement('div');
    el.id = `lioncode-${id}`;
    el.className = 'ppx-painel';
    el.style.width = `${largura}px`;
    el.innerHTML = `
      <header>
        <strong></strong>
        <button type="button" data-min title="Minimizar">–</button>
        <button type="button" data-fechar title="Esconder">×</button>
      </header>
      <div class="corpo"></div>
      <p class="estado">—</p>`;
    el.querySelector('header strong').textContent = titulo;
    const corpo = el.querySelector('.corpo');
    const linha = el.querySelector('.estado');

    const dizer = (texto, mau = false) => {
      linha.textContent = texto;
      linha.classList.toggle('mau', mau === true);
    };

    let minimizado = ler(CHAVE_MIN, false) === true;
    const recolocar = () => {
      if (globalThis.PPX?.canto?.aplicar(el, ler(CHAVE_POS, null))) return;
      el.style.left = canto.left ?? 'auto';
      el.style.top = canto.top ?? 'auto';
      el.style.right = canto.right ?? 'auto';
      el.style.bottom = canto.bottom ?? 'auto';
    };
    const desenharJanela = () => {
      el.classList.toggle('minimizado', minimizado);
      el.querySelector('[data-min]').textContent = minimizado ? '□' : '–';
      recolocar();
    };
    el.querySelector('[data-min]').addEventListener('click', () => {
      minimizado = !minimizado;
      gravar(CHAVE_MIN, minimizado);
      desenharJanela();
    });

    const mostrar = (sim) => {
      el.style.display = sim ? 'block' : 'none';
    };
    el.querySelector('[data-fechar]').addEventListener('click', () => {
      mostrar(false);
      globalThis.PPX?.anotar?.(id, false);
    });

    let arrasto = null;
    el.querySelector('header').addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const r = el.getBoundingClientRect();
      arrasto = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    addEventListener('pointermove', (e) => {
      if (!arrasto) return;
      el.style.left = `${e.clientX - arrasto.x}px`;
      el.style.top = `${e.clientY - arrasto.y}px`;
      el.style.right = 'auto';
      el.style.bottom = 'auto';
    });
    addEventListener('pointerup', () => {
      if (!arrasto) return;
      arrasto = null;
      const p = globalThis.PPX?.canto?.medir(el);
      if (p) gravar(CHAVE_POS, p);
    });
    addEventListener('resize', recolocar);

    document.documentElement.append(el);
    desenharJanela();
    globalThis.PPX?.controlar?.(id, mostrar);
    mostrar(globalThis.PPX?.visivel?.(id) !== false);

    return { el, corpo, dizer, mostrar, campo: (sel) => el.querySelector(sel) };
  };

  /** Texto seguro para pôr em HTML: nome de Pokémon e de time vêm do jogo e da pessoa. */
  const escapar = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /**
   * Pede a vez na fila antes de agir — a regra do AGENTS.md, num lugar só.
   * Devolve a função que solta a vez, ou `null` se desistiu.
   */
  const esperarAVez = async (minhaVez, dizer) => {
    const vez = globalThis.PPX?.vez;
    if (!vez?.pedir) return () => {};
    const dono = vez.dono();
    if (dono && dono.id !== minhaVez) dizer(`Esperando o ${vez.nome(dono.id)} terminar…`);
    return vez.pedir(minhaVez);
  };

  if (typeof globalThis.PPX === 'object' && globalThis.PPX)
    Object.assign(globalThis.PPX, { painel, escapar, esperarAVez, lerChave: ler, gravarChave: gravar });
})();
