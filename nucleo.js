// PokePixel - qualidade de vida: o menu que liga e desliga as ferramentas.
//
// Cada ferramenta continua sendo o seu proprio arquivo, avaliado pelo navegador por conta propria.
// Isso e' de proposito: um erro dentro de uma nao impede as outras de carregar, que era a maior
// perda ao juntar cinco extensoes separadas numa so'.
//
// Este arquivo vem antes de todos no manifest e so' publica `PPX`; quem monta a interface e' o
// `setTimeout(0)` la' embaixo, depois de todos os modulos terem se registrado.

(() => {
  'use strict';

  const CHAVE_LIGADOS = 'lioncode:pokepixel:modulos';
  const CHAVE_POS = 'lioncode:pokepixel:menu-pos';
  const CHAVE_ABERTO = 'lioncode:pokepixel:menu-aberto';
  const CHAVE_VISIVEIS = 'lioncode:pokepixel:visiveis';
  const CHAVE_VEZ = 'lioncode:pokepixel:vez';
  const CHAVE_SUMICO = 'lioncode:pokepixel:sumico';

  /**
   * Os valores visuais que todos os paineis do pacote partilham.
   *
   * Eles estavam escritos a mao em doze ficheiros, e tinham derivado em duas familias quase
   * iguais: fundo #10151e/#11161f, borda #2a3240/#2a3244, cantos 12/10 px, letra 12/13 px. Perto
   * demais para parecer uma escolha e longe demais para passar despercebido — le-se como engano,
   * que e' o pior tipo de inconsistencia. Aqui ficam uma vez so'.
   *
   * Vao para o documento, e nao para o shadow root do menu: o menu e' fechado, os paineis vivem
   * na pagina, e uma regra la' dentro nao chega a eles.
   *
   * `--ppx-teto` e' o que impede qualquer painel de crescer para fora da tela. Medido em
   * 30/10/2026: so' quatro dos doze tinham tecto, e o Ginasio chegou a 1185 px numa tela de 785 —
   * o fim do painel, com o campo do reset e o botao de parar, ficava inalcancavel.
   *
   * `--ppx-fonte-densa` existe porque densidade nao e' deriva. Os quatro paineis com listas e
   * tabelas — Times, Loja rapida, Venda rapida e Layout — sao mais apertados de proposito.
   * Medido em 30/10/2026 ao subi-los para 13 px: a linha de time do Times passou a pedir 491 px
   * numa caixa de 418, contra 464 px a 12 px, e o painel ganhou barra horizontal. O que nao
   * encolhe sao os botoes da linha, que crescem com a letra. A cor, o canto e a sombra ficam
   * iguais aos dos outros: era isso que se lia como engano.
   */
  const VALORES = `:root{
    --ppx-fundo:#11161f; --ppx-texto:#e7edf6; --ppx-suave:#8b97a8;
    --ppx-borda:#2a3244; --ppx-campo:#182030;
    --ppx-raio:10px; --ppx-fonte:13px/1.45 system-ui,sans-serif;
    --ppx-fonte-densa:12px/1.45 system-ui,sans-serif;
    --ppx-sombra:0 8px 24px rgba(0,0,0,.5); --ppx-teto:calc(100vh - 16px);
  }`;
  const porValores = () => {
    if (document.getElementById('ppx-valores')) return;
    const el = document.createElement('style');
    el.id = 'ppx-valores';
    el.textContent = VALORES;
    (document.head || document.documentElement).append(el);
  };
  porValores();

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
      /* modo anonimo, ou armazenamento cheio: continua funcionando, so' nao lembra. */
    }
  };

  // --------------------------------------------------------------- a vez
  //
  // ATE' AQUI NAO HAVIA FILA NENHUMA. Cada ferramenta se protegia de si mesma — a venda nao comeca
  // duas vendas, o ginasio nao comeca dois ginasios — e nenhuma sabia que as outras existiam. Com
  // tres relogios automaticos no ar (venda, compra e ginasio), o cruzamento nao e' hipotese: e'
  // questao de tempo. E o cruzamento pior e' calado:
  //
  // - o ginasio da' **dois F5** no meio da corrida dele. Uma venda a meio caminho morre ali, sem
  //   dizer nada, e volta a ser tentada so' no proximo intervalo;
  // - o ginasio fecha os menus da barra de cima e as janelas abertas para conseguir abrir a dele.
  //   A janela que ele fecha pode ser a loja que a compra estava a usar;
  // - venda e compra disputam a mesma loja do Mark, cada uma lendo uma mochila que a outra esta' a
  //   mudar.
  //
  // Daqui em diante ha' uma fila: quem quer agir pede a vez, e espera a sua.
  //
  // **A vez mora na `sessionStorage`, e isso e' uma escolha, nao um detalhe.** Ela tem de
  // atravessar os F5 do ginasio — senao a venda tomaria a vez no meio da recarga, que e' justamente
  // o buraco que se quer tapar. E tem de ser **por aba**: o LionMultInstance abre varias janelas do
  // jogo ao mesmo tempo, e uma fila partilhada faria a instancia A esperar pela B sem razao
  // nenhuma. `sessionStorage` e' as duas coisas: sobrevive a' recarga e nao sai da aba.

  /** De quanto em quanto tempo quem esta' com a vez diz que ainda esta' vivo. */
  const BATIDA = 2000;
  /**
   * Sem dar sinal por este tempo, a vez e' dada por abandonada.
   *
   * Tem de ser maior do que a recarga mais lenta do ginasio: durante o F5 ninguem bate, e o
   * ginasio so' retoma depois de esperar a tela limpar (ate' 15 s). Curto demais, a venda rouba a
   * vez no meio da recarga. Longo demais, uma ferramenta que estourou segura a fila. 45 s fica com
   * folga dos dois lados.
   */
  const ABANDONO = 45000;

  const lerVez = () => {
    try {
      return JSON.parse(sessionStorage.getItem(CHAVE_VEZ)) || null;
    } catch {
      return null;
    }
  };
  const gravarVez = (valor) => {
    try {
      if (valor) sessionStorage.setItem(CHAVE_VEZ, JSON.stringify(valor));
      else sessionStorage.removeItem(CHAVE_VEZ);
    } catch {
      /* sem armazenamento: a fila vale so' em memoria, que ainda e' melhor do que nada. */
    }
  };

  /** A vez de agora, ja' descontando a abandonada. */
  const vezViva = () => {
    const vez = lerVez();
    if (!vez?.id) return null;
    if (Date.now() - Number(vez.batida || 0) > ABANDONO) {
      gravarVez(null);
      return null;
    }
    return vez;
  };

  /** Quem esta' a' espera, em ordem de chegada. So' em memoria: um F5 e todos pedem de novo. */
  const fila = [];
  let pulso = 0;
  const avisos = new Set();
  const avisar = () => {
    for (const fn of avisos) {
      try {
        fn(vezViva(), fila.map((e) => e.id));
      } catch {
        /* quem ouve nao derruba quem fala */
      }
    }
  };

  const bater = (id) => {
    const vez = lerVez();
    if (vez?.id === id) gravarVez({ ...vez, batida: Date.now() });
  };

  const tomar = (id) => {
    gravarVez({ id, desde: Date.now(), batida: Date.now() });
    clearInterval(pulso);
    pulso = setInterval(() => bater(id), BATIDA);
    avisar();
  };

  const largar = (id) => {
    const vez = lerVez();
    if (vez && vez.id !== id) return; // nao se solta a vez de outro
    clearInterval(pulso);
    pulso = 0;
    gravarVez(null);
    avisar();
    const seguinte = fila.shift();
    if (seguinte) {
      clearTimeout(seguinte.prazo);
      tomar(seguinte.id);
      seguinte.ok(() => largar(seguinte.id));
    }
  };

  const VEZ = {
    /**
     * Pede a vez e espera por ela. Devolve a funcao que a solta, ou `null` se o prazo acabou.
     *
     * Reentrante por dono: quem ja' tem a vez a recebe de volta na hora. E' o que permite ao
     * ginasio atravessar os proprios F5 — do outro lado da recarga ele pede outra vez, e a vez
     * ainda e' dele.
     */
    pedir(id, { espera = 15 * 60 * 1000 } = {}) {
      return new Promise((ok) => {
        const dono = vezViva();
        if (!dono || dono.id === id) {
          tomar(id);
          return ok(() => largar(id));
        }
        const entrada = { id, ok, prazo: 0 };
        entrada.prazo = setTimeout(() => {
          const onde = fila.indexOf(entrada);
          if (onde >= 0) fila.splice(onde, 1);
          avisar();
          ok(null);
        }, espera);
        fila.push(entrada);
        avisar();
      });
    },

    /** Quem esta' com a vez agora, ou `null`. */
    dono: () => vezViva(),

    /**
     * O nome de mostrar de uma ferramenta, para o painel que espera poder dizer por quem espera.
     *
     * "Esperando o Ginásio do dia terminar" e' uma frase; "esperando gym" e' um identificador
     * interno vazado para a tela de quem nao tem de saber que ele existe.
     */
    nome: (id) => CATALOGO.find((f) => f.id === id)?.nome || id,

    /** Quem esta' na fila, em ordem. */
    esperando: () => fila.map((e) => e.id),

    /** Sai da fila sem ter chegado a agir. */
    desistir(id) {
      for (let i = fila.length - 1; i >= 0; i -= 1)
        if (fila[i].id === id) {
          clearTimeout(fila[i].prazo);
          fila[i].ok(null);
          fila.splice(i, 1);
        }
      avisar();
    },

    /** Avisa sempre que a vez ou a fila mudam, para os paineis poderem dizer o que esperam. */
    aoMudar(fn) {
      avisos.add(fn);
      return () => avisos.delete(fn);
    },
  };

  // Uma aba que fecha no meio de uma corrida nao pode deixar a vez presa para a seguinte. Fora
  // isto, quem resolve e' o `ABANDONO`.
  addEventListener('pagehide', () => {
    const vez = lerVez();
    // So' se nao houver tarefa a atravessar a recarga: o ginasio recarrega de proposito, e ali a
    // vez TEM de continuar dele.
    if (vez && !localStorage.getItem('lioncode:gym:tarefa')) gravarVez(null);
  });

  /**
   * As ferramentas que este pacote tem, com nome e atalho, independentemente de terem conseguido
   * se registrar.
   *
   * "Sem grafico" roda no mundo da propria pagina (`world: MAIN` no manifest), porque precisa
   * alcancar o desenho do jogo. De la' ela nao enxerga este `globalThis`, so' o `localStorage`,
   * que os dois mundos partilham. Por isso ela entra no menu por esta lista, e nao pelo registro:
   * sem ela aqui, a unica ferramenta que nao daria para desligar seria justamente a que mais pesa.
   */
  const CATALOGO = [
    // `efeito` troca o verbo do botao do meio: numa janela ele mostra e esconde, nestas duas ele
    // liga e desliga o que a ferramenta faz com a pagina, que e' tudo o que elas tem.
    {
      id: 'ocultar-popups',
      nome: 'Ocultar popups',
      atalhos: 'Alt+B esconde · Alt+N mostra',
      efeito: true,
      proprio: true,
    },
    {
      id: 'sem-grafico',
      nome: 'Sem gráfico',
      atalhos: 'Alt+Shift+G desliga · Alt+Shift+H liga',
      efeito: true,
      externo: true,
      proprio: true,
    },
    { id: 'senha', nome: 'Senha', atalhos: 'botões na tela de login' },
    { id: 'loja-rapida', nome: 'Loja rápida', atalhos: 'Alt+C esconde · Alt+V mostra' },
    { id: 'venda-rapida', nome: 'Venda rápida', atalhos: 'Alt+D esconde · Alt+F mostra' },
    {
      id: 'layout-padrao',
      nome: 'Layout padrão',
      atalhos: 'Alt+J esconde · Alt+K mostra · Alt+L arruma',
    },
    { id: 'times', nome: 'Times', atalhos: 'Alt+T esconde · Alt+Y mostra' },
    { id: 'gym', nome: 'Ginásio do dia', atalhos: 'Alt+G esconde · Alt+H mostra' },
    { id: 'batalhas', nome: 'Elite 4 e Torre', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'pvp', nome: 'PvP ranqueada', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'guilda', nome: 'Guerra e Masmorra', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'cruzamento', nome: 'Cruzamento', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'cacadas', nome: 'Caçadas', atalhos: 'Alt+W esconde · Alt+E mostra' },
    { id: 'escada', nome: 'Escada de caçadas', atalhos: 'Alt+U esconde · Alt+I mostra' },
    { id: 'raridades', nome: 'Raridades', atalhos: 'Alt+A esconde · Alt+S mostra' },
    // Alt+M e o unico par de teclas livre: A a Z ja' estao tomadas pelas outras onze, pelo
    // menu (Alt+Q), pelo LionMultInstance (Alt+R) e pelo Alt+Z/Alt+X que esconde tudo. Por
    // isso esta usa a mesma tecla com e sem Shift, e e' a unica que o faz.
    { id: 'arena', nome: 'Arena de Defesa', atalhos: 'Alt+M esconde · Alt+Shift+M mostra' },
    { id: 'rampage', nome: 'Rampage', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'eventos', nome: 'Eventos', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'tarefas', nome: 'Tarefas', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'ilhas', nome: 'Ilhas Lendárias', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'genetica', nome: 'Genética', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'expedicao', nome: 'Expedição', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'awakening', nome: 'Awakening', atalhos: 'configuração pelo menu (Alt+Q)' },
    { id: 'cassino', nome: 'Cassino', atalhos: 'configuração pelo menu (Alt+Q)' },
  ];
  /**
   * As ferramentas já refeitas para o jogo novo (14/12/2026).
   *
   * O jogo trocou de motor e nenhuma das ferramentas antigas acha mais o que procurava: nem a
   * `PokeIdle.Api`, nem as janelas do jogo antigo. Uma ferramenta que procura uma janela que não
   * existe fica a esperar calada; uma que acha uma parecida pode clicar no sítio errado. Por isso
   * as que ainda não foram refeitas **não arrancam**, e o menu diz porquê em vez de as esconder.
   * Cada uma entra nesta lista no dia em que for refeita e medida no jogo novo.
   */
  const NO_JOGO_NOVO = new Set(['times', 'cacadas', 'escada', 'loja-rapida', 'venda-rapida', 'gym', 'batalhas', 'pvp', 'guilda', 'cruzamento', 'rampage', 'eventos', 'tarefas', 'cassino', 'ocultar-popups', 'raridades', 'sem-grafico', 'layout-padrao', 'arena', 'senha']);
  const modulos = CATALOGO.map((f) => ({
    ...f,
    legado: !NO_JOGO_NOVO.has(f.id),
    iniciar: null,
    vivo: false,
    erro: '',
  }));
  let montado = false;
  let relogio = 0;

  // Quem nunca escolheu nada fica com tudo ligado: trocar as cinco avulsas por este pacote nao
  // pode fazer a pessoa perder ferramenta nenhuma sem ter pedido.
  const escolhas = () => ler(CHAVE_LIGADOS, {});
  const ligado = (id) => escolhas()[id] !== false;

  /**
   * Mostrar e esconder atravessa o F5.
   *
   * Uma janela que a pessoa mandou sumir tem de continuar sumida na proxima carga: e' o que ela
   * pediu, e nao um estado de tela. Cada ferramenta le isto ao montar e obedece sem piscar.
   */
  const visiveis = () => ler(CHAVE_VISIVEIS, {});
  /**
   * Duas ferramentas ja' guardavam o seu estado antes deste menu existir, cada uma na sua chave, e
   * os atalhos delas continuam gravando la'. Para o menu nao virar uma segunda verdade que
   * discorda da primeira, dessas ele so' reflete o que elas informam (`proprio`).
   */
  const estaVisivel = (id) => {
    const m = modulos.find((x) => x.id === id);
    if (m && m.proprio) return m.estado === true;
    return visiveis()[id] !== false;
  };
  /** Enquanto a ferramenta nao se anuncia, o menu nao tem o que dizer sobre ela. */
  const sabido = (m) => !m.proprio || m.estado !== undefined;

  /**
   * Posicao de janelinha flutuante que sobrevive a mudar o tamanho da janela.
   *
   * Pixels contados do canto de cima a esquerda nao sobrevivem: encolher a janela — rearranjar as
   * views do LionMultInstance faz isso o tempo todo — joga a peca para fora, e o recorte que a traz
   * de volta e' definitivo, entao crescer de novo nao a devolve ao canto onde ela estava. Pior: num
   * quadrante baixo, uma peca guardada a 430px do topo simplesmente nao aparece.
   *
   * Por isso o que fica guardado e' a distancia ate' a borda mais proxima de cada eixo, e a posicao
   * e' recontada a cada tamanho de tela. Quem estava no canto de baixo a direita fica no canto de
   * baixo a direita, em qualquer quadrante, e voltar ao tamanho grande devolve tudo ao lugar.
   */
  const canto = {
    /** Le a posicao atual do elemento como distancia ate' as bordas mais proximas. */
    medir(el) {
      const c = el.getBoundingClientRect();
      const direita = c.left + c.width / 2 > innerWidth / 2;
      const baixo = c.top + c.height / 2 > innerHeight / 2;
      return {
        x: Math.round(direita ? innerWidth - c.right : c.left),
        y: Math.round(baixo ? innerHeight - c.bottom : c.top),
        direita,
        baixo,
      };
    },

    /**
     * Escreve `left`/`top` a partir do canto guardado, sempre dentro da tela.
     *
     * Devolve `false` quando nao havia o que aplicar: sem posicao guardada, ou com a peca
     * escondida — escondida ela nao tem caixa, e posicionar pelo zero a mandaria para o canto
     * errado. Quem chama reaplica quando ela volta a aparecer.
     */
    aplicar(el, guardado) {
      const pos = canto.doGuardado(guardado);
      if (!pos) return false;
      const c = el.getBoundingClientRect();
      if (!c.width && !c.height) return false;
      const x = pos.direita ? innerWidth - pos.x - c.width : pos.x;
      const y = pos.baixo ? innerHeight - pos.y - c.height : pos.y;
      const limite = (v, folga) => Math.max(0, Math.min(Math.max(0, folga), Math.round(v)));
      el.style.left = `${limite(x, innerWidth - c.width)}px`;
      el.style.top = `${limite(y, innerHeight - c.height)}px`;
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      return true;
    },

    /** Aceita o formato antigo, em pixels do canto de cima a esquerda, gravado antes desta versao. */
    doGuardado(v) {
      if (!v) return null;
      if (typeof v.direita === 'boolean') return v;
      const x = parseFloat(v.x ?? v.left);
      const y = parseFloat(v.y ?? v.top);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      return { x, y, direita: false, baixo: false };
    },
  };

  // ------------------------------------------------------------ o jogo novo

  /**
   * Falar com o jogo, a partir do mundo isolado.
   *
   * Desde 14/12/2026 o PokePixel é outro por baixo (ver `jogo-main.js`): não há mais
   * `PokeIdle.Api`, há o cliente do jogo, com chamadas por nome. A ponte mora no mundo da página;
   * daqui fala-se com ela por eventos, que é a única coisa que os dois mundos partilham além do DOM.
   *
   * `chamar` devolve os dados ou LANÇA. Uma ferramenta que recebesse `null` calado acharia que o
   * jogo disse "nada", e "nada" é uma resposta que leva a decisões erradas.
   */
  const JOGO_PEDIDO = 'lioncode:jogo:pedido';
  const JOGO_RESPOSTA = 'lioncode:jogo:resposta';
  const JOGO_ASSINAR = 'lioncode:jogo:assinar';
  const JOGO_EVENTO = 'lioncode:jogo:evento';
  let ecoDoJogo = 0;

  const pontePronta = async (paciencia = 15000) => {
    const fim = Date.now() + paciencia;
    while (document.documentElement.dataset.lioncodeJogo !== 'pronto') {
      if (Date.now() >= fim) return false;
      await new Promise((ok) => setTimeout(ok, 200));
    }
    return true;
  };

  const JOGO = {
    pronto: pontePronta,

    async chamar(metodo, params = {}, { paciencia = 25000 } = {}) {
      if (!(await pontePronta())) throw new Error('a ponte com o jogo não carregou — recarregue a página (F5)');
      const eco = `j${Date.now()}-${(ecoDoJogo += 1)}`;
      const r = await new Promise((resolver) => {
        let prazo = 0;
        const ouvir = (evento) => {
          if (evento?.detail?.eco !== eco) return;
          clearTimeout(prazo);
          removeEventListener(JOGO_RESPOSTA, ouvir);
          resolver(evento.detail);
        };
        addEventListener(JOGO_RESPOSTA, ouvir);
        prazo = setTimeout(() => {
          removeEventListener(JOGO_RESPOSTA, ouvir);
          resolver({ erro: `o jogo não respondeu a ${metodo}` });
        }, paciencia);
        dispatchEvent(new CustomEvent(JOGO_PEDIDO, { detail: { eco, metodo, params } }));
      });
      if (r?.erro) {
        const e = new Error(r.erro);
        e.semCliente = r.semCliente === true;
        // Segundos que o jogo mandou esperar ("Aguarde 11 s para trocar de caçada"), quando disse.
        e.espera = Number(r.espera) || 0;
        throw e;
      }
      return r.dados;
    },

    /** Escuta um evento que o servidor empurra. Devolve a função que para de escutar. */
    ouvir(evento, fn) {
      const nome = String(evento);
      const ouvinte = (e) => {
        if (e?.detail?.evento !== nome) return;
        try {
          fn(e.detail.dados);
        } catch (erro) {
          console.error(`[PokePixel] ouvinte de ${nome}:`, erro);
        }
      };
      addEventListener(JOGO_EVENTO, ouvinte);
      pontePronta().then((ok) => {
        if (ok) dispatchEvent(new CustomEvent(JOGO_ASSINAR, { detail: { evento: nome } }));
      });
      return () => removeEventListener(JOGO_EVENTO, ouvinte);
    },
  };

  globalThis.PPX = {
    /** O canto guardado, partilhado por todas as janelinhas do pacote. */
    canto,

    /** O jogo novo: `PPX.jogo.chamar('team.presets')`, `PPX.jogo.ouvir('team.updated', fn)`. */
    jogo: JOGO,

    /** A fila: quem quer agir no jogo pede a vez aqui. Ver o bloco "a vez", acima. */
    vez: VEZ,

    /** A ferramenta entrega aqui como se mostra e se esconde; o menu passa a comandar isso. */
    controlar(id, aplicar) {
      const m = modulos.find((x) => x.id === id);
      if (!m) return;
      m.aplicar = aplicar;
      desenhar();
    },

    /** O que ficou gravado da ultima vez, para a ferramenta ja' montar do jeito certo. */
    visivel: estaVisivel,

    /** A ferramenta avisa que mudou sozinha — por atalho, ou porque leu a propria chave. */
    anotar(id, valor) {
      const m = modulos.find((x) => x.id === id);
      if (!m) return;
      m.estado = valor !== false;
      // O atalho da ferramenta vale tanto quanto o botao do menu: tambem tem de atravessar o F5.
      if (!m.proprio) {
        const atual = visiveis();
        atual[id] = m.estado;
        gravar(CHAVE_VISIVEIS, atual);
      }
      if (montado) desenhar();
    },

    /**
     * Registra uma ferramenta. `iniciar` so' roda se ela estiver ligada nesta janela, e roda uma
     * vez so': os modulos foram escritos para montar na carga da pagina, nao para ir e voltar.
     */
    modulo(info, iniciar) {
      const m = modulos.find((x) => x.id === info.id);
      if (!m) return;
      m.iniciar = iniciar;
      agendarMontagem();
    },

    /** O config.js pendura aqui o backup único depois que o menu já existe. */
    colocarConfigGeral(el) {
      const lugar = menu?.querySelector?.('[data-config-geral]');
      if (lugar && el && !lugar.contains(el)) lugar.append(el);
    },
  };

  const iniciarModulo = (m) => {
    if (m.vivo || m.erro || m.legado || !m.iniciar) return;
    try {
      m.iniciar();
      m.vivo = true;
    } catch (e) {
      // Uma ferramenta que estourou nao pode levar as outras junto, nem sumir sem explicacao: o
      // menu passa a mostrar o erro ao lado do nome dela.
      m.erro = String((e && e.message) || e).slice(0, 80);
    }
  };

  /**
   * A roda do rato rola o que for nosso — porque na pagina do jogo ela nao rolava nada.
   *
   * Relatado em 05/11/2026, com a 1.39.1 instalada: no menu, a barra lateral arrastava e a roda
   * nao fazia nada. A pagina do jogo escuta `wheel` e chama `preventDefault` — e' assim que ela
   * da' zoom no mapa —, e isso cancela a rolagem **de qualquer coisa** por baixo. Nao da' para
   * desfazer o `preventDefault` de outro; da' para nao depender dele.
   *
   * POR QUE AQUI, E NAO EM CADA PAINEL. O menu foi o que o dono viu, mas o travao e' da pagina:
   * atinge o corpo do Ginasio, a lista da Escada e todo painel que role, hoje e os que vierem.
   * Doze copias da mesma linha seriam doze sitios para esquecer uma.
   *
   * So' mexe no que e' nosso — um painel `#lioncode-…` ou o proprio menu, achados pelo caminho do
   * evento, que atravessa o shadow root. Fora disso a roda e' do jogo, e fica do jogo: a captura
   * nao chama `preventDefault` nenhum, apenas devolve.
   */
  const PASSO_RODA = { 0: 1, 1: 16, 2: 100 };
  const rolavel = (el) =>
    el instanceof Element &&
    el.scrollHeight > el.clientHeight &&
    /auto|scroll/.test(getComputedStyle(el).overflowY);
  document.addEventListener(
    'wheel',
    (e) => {
      const caminho = e.composedPath();
      if (!caminho.some((n) => n === raiz || n?.id?.startsWith?.('lioncode-'))) return;
      const alvo = caminho.find(rolavel);
      if (!alvo) return;
      e.preventDefault();
      e.stopPropagation();
      alvo.scrollTop += e.deltaY * (PASSO_RODA[e.deltaMode] || 1);
    },
    { passive: false, capture: true },
  );

  const raiz = document.createElement('div');
  for (const [prop, valor] of [
    ['all', 'initial'],
    ['position', 'fixed'],
    ['z-index', '2147483646'],
    ['font', '13px system-ui, sans-serif'],
    ['color', '#e6e9ef'],
    ['visibility', 'visible'],
  ])
    raiz.style.setProperty(prop, valor, 'important');
  const sombra = raiz.attachShadow({ mode: 'open' });
  const estilo = document.createElement('style');
  estilo.textContent = `
    * { box-sizing: border-box; }
    .menu, .aba {
      position: fixed; right: 14px; bottom: 56px;
      background: #1d2433; color: #e6e9ef; border: 1px solid #3a4152; border-radius: 10px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      opacity: .82; transition: opacity .15s;
    }
    .menu:hover, .menu:focus-within, .aba:hover, .aba:focus { opacity: 1; }
    /* LARGURA ESCRITA, E TECTO. Medido na banca em 05/11/2026, numa tela de 1172x830 com as
       dezoito ferramentas registadas: o menu media **1156x880** — a largura inteira da tela e
       cinquenta pixels mais alto do que ela. Os nomes ficavam de um lado e as chaves do outro,
       a meia tela de distância, e as primeiras entradas saíam por cima da borda de cima
       (top: -106). Duas causas, as duas aqui:

       - a largura era auto entre um right: 14px e um left que o navegador resolveu pela
         posição estática, e não pelo conteúdo. Uma largura escrita acaba com a ambiguidade;
       - a lista não tinha tecto. Dezoito ferramentas não cabem numa tela de portátil, e sem
         max-height o menu crescia para fora dela em vez de rolar. O --ppx-teto é o mesmo
         que todos os painéis usam.

       O min-height: 0 da lista não é enfeite: sem ele um filho de flex recusa-se a encolher
       abaixo do próprio conteúdo, e o tecto não produziria rolagem nenhuma. */
    .menu { display: none; flex-direction: column; width: 320px; max-height: calc(100vh - 72px); }
    .menu.aberto { display: flex; }
    .menu ul { overflow-y: auto; min-height: 0; overscroll-behavior: contain;
      scrollbar-width: thin; scrollbar-color: #3a4152 transparent; }
    .cabeca {
      display: flex; align-items: center; gap: 6px;
      padding: 6px 8px; border-bottom: 1px solid #3a4152; user-select: none;
    }
    .alca { color: #8b93a5; font-size: 15px; cursor: move; touch-action: none; }
    .titulo { flex: 1; color: #e6e9ef; line-height: 1.1; }
    .titulo small { display: block; color: #6f7789; font-size: 11px; }
    .relogio {
      display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap;
      padding: 5px 10px; border-bottom: 1px solid #2a3243;
      color: #c8d2e0; font-variant-numeric: tabular-nums;
    }
    .relogio b { font-weight: 600; letter-spacing: .02em; }
    .relogio small { color: #6f7789; font-size: 11px; }
    .relogio.mau { color: #d29922; }
    .legenda {
      padding: 4px 10px 0; color: #6f7789; font-size: 11px; line-height: 1.35;
      border-top: 1px solid #2a3243; margin-top: 2px;
    }
    .config-geral { padding: 6px 10px; }
    .config-geral .ppx-cfg-geral { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
    .config-geral button {
      background: #19202c; color: #c8d2e0; border: 1px solid #2a3240; border-radius: 6px;
      padding: 5px 7px; font: inherit; cursor: pointer;
    }
    .config-geral small { grid-column: 1 / -1; color: #6f7789; line-height: 1.25; }
    .fechar {
      background: none; border: 0; color: #8b93a5; cursor: pointer; font: inherit;
      padding: 0 4px; border-radius: 6px;
    }
    .fechar:hover { color: #e6e9ef; background: #2a3243; }
    ul { list-style: none; margin: 0; padding: 4px; }
    li { display: flex; align-items: center; gap: 8px; padding: 5px 6px; border-radius: 7px; }
    li:hover { background: #222a39; }
    .nome { flex: 1; }
    .nome small { display: block; color: #6f7789; }
    .nome .erro { color: #f0a9a9; }
    .olho {
      flex: none; background: #2a3243; border: 1px solid #3a4152; color: #c3c9d6;
      border-radius: 7px; padding: 2px 7px; cursor: pointer; font: inherit; font-size: 11px;
      min-width: 62px;
    }
    .olho:hover:not(:disabled) { background: #333d52; color: #e6e9ef; }
    .olho.apagado { color: #6f7789; background: #1a2030; }
    .olho:disabled { opacity: .45; cursor: default; }
    .chave {
      flex: none; width: 34px; height: 18px; border-radius: 10px; border: 1px solid #3a4152;
      background: #11151d; cursor: pointer; padding: 0; position: relative;
    }
    .chave span {
      position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%;
      background: #6f7789; transition: left .15s, background .15s;
    }
    .chave[aria-checked="true"] { background: #1e3326; border-color: #3a5a3f; }
    .chave[aria-checked="true"] span { left: 18px; background: #9ae6a8; }
    .rodape { padding: 6px 10px; border-top: 1px solid #3a4152; color: #6f7789; }
    .rodape button {
      background: #2a3243; border: 1px solid #3a4152; color: #e6e9ef; border-radius: 7px;
      padding: 3px 8px; cursor: pointer; font: inherit; margin-left: 6px;
    }
    .aba {
      display: none; align-items: center; gap: 6px; padding: 7px 11px; cursor: pointer;
      border: 1px solid #3a4152; font: inherit; color: #e6e9ef;
    }
    .aba.aberta { display: inline-flex; }
    .aba:hover { background: #2a3243; }
  `;

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.innerHTML = `
    <div class="cabeca">
      <span class="alca" title="Arraste daqui para mover">⠿</span>
      <span class="titulo">PokePixel<small>qualidade de vida</small></span>
      <button class="fechar" title="Fechar o menu (Alt+Q)">—</button>
    </div>
    <div class="relogio" data-relogio>
      <b data-hora>perguntando a hora…</b>
      <small data-hora-nota></small>
    </div>
    <ul></ul>
    <div class="legenda">
      O botão do meio mostra, esconde ou liga o efeito — e fica assim no próximo F5.
      A chave verde ativa ou desativa a ferramenta inteira nesta janela.
      <b>Alt+Z</b> esconde todas as janelas de uma vez; <b>Alt+X</b> traz de volta as que estavam à vista.
    </div>
    <div class="config-geral" data-config-geral></div>
    <div class="rodape"></div>`;
  const lista = menu.querySelector('ul');
  const rodape = menu.querySelector('.rodape');

  const aba = document.createElement('button');
  aba.className = 'aba';
  aba.textContent = 'PokePixel';
  aba.title = 'Abrir o menu das ferramentas (Alt+Q)';

  // ------------------------------------------------------------ a hora do servidor

  /**
   * O relogio do topo do menu.
   *
   * **NAO HA' CAIXINHA DE HORARIO DE VERAO, E ISSO E' UMA DECISAO MEDIDA.** O jogo diz o fuso em
   * que vive — `getDailyLogin()` devolveu `America/Sao_Paulo` em 27/10/2026 —, e o `Intl` do
   * navegador sabe sozinho se naquele dia, naquele fuso, o relogio estava adiantado ou nao. Sao
   * Paulo nem tem horario de verao desde 2019; Portugal tem, e muda num domingo diferente do de
   * quase toda a gente. Uma caixinha "é verao?" seria uma pergunta que a maquina ja' sabe
   * responder, e uma caixinha esquecida numa posicao errada e' um relogio errado o ano inteiro.
   *
   * A diferenca mostrada e' entre os dois **relogios de parede**, e nao entre instantes: o
   * instante e' o mesmo para os dois. E' por isso que ela se calcula formatando o mesmo momento
   * nos dois fusos, em vez de somar horas a' mao.
   */
  const PACIENCIA_HORA = 15000;
  const RESSINCRONIZAR = 5 * 60000;
  /** Quanto o relogio desta maquina esta' atrasado em relacao ao do servidor, em ms. */
  let desvioDaMaquina = null;
  let fusoDoServidor = '';
  let erroDaHora = '';
  let tiqueDaHora = 0;
  let ultimaSincronia = 0;
  /**
   * O ultimo carimbo aceite, e a viagem minima para uma resposta contar como medicao.
   *
   * **UMA RESPOSTA DO CACHE NAO E' UMA MEDICAO.** Medido na conta do dono em 27/10/2026:
   * `getGameConfig()` chamado 20 s depois devolveu o MESMO `server_time`, em **1 ms** de viagem —
   * sem rede pelo meio —, enquanto os pedidos de verdade levaram entre 330 e 575 ms. Tomar esse
   * carimbo por "agora" punha o relogio 20 s atras, e com cinco minutos entre sincronias foi assim
   * que ele apareceu **1m41s atrasado** no jogo logado, na primeira versao desta linha.
   *
   * Sao duas condicoes, e as duas sao precisas: um carimbo igual ao anterior nunca e' novo, e uma
   * resposta instantanea nunca veio do servidor. Uma medicao recusada **nao apaga** a que ja'
   * havia — um relogio de maquina nao derrapa minutos em cinco minutos.
   */
  let ultimoCarimbo = null;
  const VIAGEM_MINIMA = 20;

  const ponteDoNucleo = () => JOGO.pronto(PACIENCIA_HORA);

  /**
   * A hora, no jogo novo (14/12/2026): `server.status` devolve `now`, o instante do servidor, e
   * `daily.status` devolve `timezone`, o fuso civil dele. A regra da viagem não mudou: o carimbo
   * vale para o MEIO do pedido, não para a chegada.
   */
  const perguntarAHora = async () => {
    try {
      const antes = Date.now();
      const st = await JOGO.chamar('server.status', {}, { paciencia: PACIENCIA_HORA });
      const depois = Date.now();
      const servidor = Date.parse(String(st?.now || ''));
      if (!Number.isFinite(servidor)) return { erro: 'o jogo não disse que horas são' };
      let fuso = '';
      try {
        fuso = String((await JOGO.chamar('daily.status', {}, { paciencia: PACIENCIA_HORA }))?.timezone || '');
      } catch {
        // Sem o fuso ainda há hora; sem a hora não há relógio.
      }
      return { ok: true, servidor, medidoEm: Math.round((antes + depois) / 2), viagem: depois - antes, fuso };
    } catch (e) {
      return { erro: String(e?.message || e), semApi: e?.semCliente === true };
    }
  };

  const sincronizarHora = async () => {
    ultimaSincronia = Date.now();
    if (!(await ponteDoNucleo())) {
      erroDaHora = 'a ponte com o jogo não carregou — recarregue a página (F5)';
      pintarHora();
      return 'erro';
    }
    const r = await perguntarAHora();
    if (r?.erro) {
      erroDaHora = r.erro;
      pintarHora();
      return r.semApi === true ? 'semApi' : 'erro';
    }
    if (r.servidor === ultimoCarimbo || r.viagem < VIAGEM_MINIMA) {
      // Nao e' um erro do jogo: e' uma resposta que nao serve para medir o tempo.
      if (desvioDaMaquina === null)
        erroDaHora = 'o jogo respondeu do cache — ainda não consegui medir a hora';
      pintarHora();
      return desvioDaMaquina === null ? 'cache' : 'ok';
    }
    erroDaHora = '';
    ultimoCarimbo = r.servidor;
    // O carimbo do servidor vale para o **meio** da viagem do pedido, nao para a chegada.
    desvioDaMaquina = r.servidor - r.medidoEm;
    fusoDoServidor = r.fuso || '';
    pintarHora();
    return 'ok';
  };

  /**
   * A primeira pergunta insiste enquanto for "ainda nao ha' API".
   *
   * O menu monta-se antes de o jogo acabar de carregar; perguntar uma vez so' deixava a linha a
   * dizer "sem a hora do servidor" depois de ja' haver hora. Insiste-se **so'** nesse caso: um
   * erro de verdade nao melhora por ser repetido.
   */
  const TENTATIVAS_DE_ARRANQUE = 5;
  const ESPERA_ENTRE_TENTATIVAS = 3000;
  const primeiraHora = async () => {
    for (let tentativa = 1; tentativa <= TENTATIVAS_DE_ARRANQUE; tentativa += 1) {
      // Insiste tambem quando a resposta veio do cache: tambem e' um "ainda nao", e tambem passa.
      const como = await sincronizarHora();
      if (como !== 'semApi' && como !== 'cache') return;
      if (tentativa < TENTATIVAS_DE_ARRANQUE)
        await new Promise((ok) => setTimeout(ok, ESPERA_ENTRE_TENTATIVAS));
    }
  };

  /** O relogio de parede daquele fuso, naquele instante, como um numero comparavel. */
  const relogioDeParede = (quando, zona) => {
    const partes = new Intl.DateTimeFormat('en-CA', {
      timeZone: zona,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(quando)
      .reduce((m, x) => ((m[x.type] = x.value), m), {});
    return Date.UTC(+partes.year, +partes.month - 1, +partes.day, +partes.hour, +partes.minute, +partes.second);
  };

  const diferencaDeFuso = (quando) => {
    if (!fusoDoServidor) return null;
    try {
      const aqui = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return Math.round((relogioDeParede(quando, fusoDoServidor) - relogioDeParede(quando, aqui)) / 60000);
    } catch {
      return null;
    }
  };

  const emHoras = (minutos) => {
    const m = Math.abs(minutos);
    return m % 60 === 0 ? `${m / 60} h` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
  };

  function pintarHora() {
    const campo = menu.querySelector('[data-hora]');
    const nota = menu.querySelector('[data-hora-nota]');
    const linha = menu.querySelector('[data-relogio]');
    if (!campo || !nota || !linha) return;

    if (desvioDaMaquina === null) {
      // **Sem hora, nao se inventa uma.** Mostrar o relogio da maquina com o rotulo "servidor"
      // seria a pior das saidas: parece certo e nao e'.
      linha.classList.add('mau');
      campo.textContent = erroDaHora ? 'sem a hora do servidor' : 'perguntando a hora…';
      nota.textContent = erroDaHora;
      linha.title = erroDaHora;
      return;
    }

    const agora = Date.now() + desvioDaMaquina;
    const zona = fusoDoServidor || 'UTC';
    const hora = new Date(agora).toLocaleTimeString('pt-BR', {
      timeZone: zona, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    linha.classList.remove('mau');
    campo.textContent = `servidor ${hora}${fusoDoServidor ? '' : ' UTC'}`;

    const minutos = diferencaDeFuso(agora);
    const recados = [];
    if (minutos === null) recados.push(fusoDoServidor ? '' : 'o jogo não disse o fuso');
    else if (minutos === 0) recados.push('a mesma hora que a sua');
    else recados.push(`${emHoras(minutos)} ${minutos > 0 ? 'à frente' : 'atrás'} do seu relógio`);
    // **Um relogio de maquina errado estraga todos os horarios do pacote**, que sao marcados por
    // ele. Meio minuto ja' e' muito para um reset que vira a' meia-noite em ponto, e quem nao for
    // avisado vai culpar a ferramenta.
    if (Math.abs(desvioDaMaquina) >= 30000)
      recados.push(`o relógio desta máquina está ${Math.round(Math.abs(desvioDaMaquina) / 1000)} s ${desvioDaMaquina > 0 ? 'atrasado' : 'adiantado'}`);
    nota.textContent = recados.filter(Boolean).join(' · ');
    linha.title = `${zona}${fusoDoServidor ? '' : ' (o jogo não disse o fuso)'}`;
  }

  /** O relogio so' anda com o menu aberto: fechado, ninguem o le', e um tique por segundo a' toa
   * e' trabalho que o jogo nao precisa de dividir. */
  const moverORelogio = (ligar) => {
    clearInterval(tiqueDaHora);
    tiqueDaHora = 0;
    if (!ligar) return;
    pintarHora();
    // **Abrir o menu sem hora pergunta de novo na hora**, e nao daqui a cinco minutos: quem abriu
    // abriu para ver a hora, e e' o unico momento em que se sabe que alguem esta' a olhar.
    if (desvioDaMaquina === null || Date.now() - ultimaSincronia >= RESSINCRONIZAR)
      void sincronizarHora();
    tiqueDaHora = setInterval(() => {
      pintarHora();
      if (Date.now() - ultimaSincronia >= RESSINCRONIZAR) void sincronizarHora();
    }, 1000);
  };

  let aberto = ler(CHAVE_ABERTO, false) === true;
  // A lista do que estava a' vista quando se escondeu tudo, ou `null` quando nao se escondeu.
  // Mora aqui em cima porque `pintar` a consulta, e ela tem de existir antes do primeiro desenho.
  let sumico = ler(CHAVE_SUMICO, null);
  const pintar = () => {
    menu.classList.toggle('aberto', aberto);
    // A abinha **nao** sai com o Alt+Z. Ela e' o menu geral, e e' por ela que se volta: quem
    // escondeu tudo costuma querer a tela do jogo limpa, nao o pacote inteiro desaparecido. Alt+Q
    // tambem abre o menu, mas depender so' do atalho e' uma porta sem macaneta para quem esqueceu.
    aba.classList.toggle('aberta', !aberto);
    // Quem acabou de aparecer so' agora tem medidas: e' aqui que ele vai para o canto guardado.
    if (montado) colocar();
    // O relogio anda so' com o menu a' vista.
    moverORelogio(aberto);
  };
  const abrir = (sim) => {
    aberto = sim;
    pintar();
    gravar(CHAVE_ABERTO, sim);
  };
  menu.querySelector('.fechar').onclick = () => abrir(false);

  function desenhar() {
    lista.textContent = '';
    for (const m of modulos) {
      const li = document.createElement('li');
      const nome = document.createElement('span');
      nome.className = 'nome';
      nome.textContent = m.nome;
      const sub = document.createElement('small');
      sub.textContent = m.legado
        ? 'sendo refeita para o jogo novo'
        : m.erro
          ? `erro: ${m.erro}`
          : m.atalhos || '';
      if (m.erro && !m.legado) sub.className = 'erro';
      nome.appendChild(sub);

      // Dois comandos por ferramenta, e eles nao sao a mesma coisa: o do meio mostra e esconde
      // (ou liga e desliga o efeito) sem tirar a ferramenta do ar; a chave desinstala da janela.
      const olho = document.createElement('button');
      olho.className = 'olho';
      const vendo = estaVisivel(m.id);
      const conhecido = sabido(m);
      olho.textContent = !conhecido
        ? '—'
        : m.efeito
          ? vendo
            ? 'ligado'
            : 'desligado'
          : vendo
            ? 'à vista'
            : 'oculta';
      olho.classList.toggle('apagado', !vendo);
      // Sem a ferramenta no ar nao ha' o que mostrar nem o que esconder: o botao fica apagado em
      // vez de prometer uma acao que nao aconteceria.
      olho.disabled = m.legado || !ligado(m.id) || !!m.erro || !conhecido || (!m.aplicar && !m.externo);
      olho.title = m.efeito
        ? 'Liga e desliga o efeito nesta janela'
        : 'Mostra e esconde a janela desta ferramenta';
      olho.onclick = () => alternarVisivel(m);

      const chave = document.createElement('button');
      chave.className = 'chave';
      chave.setAttribute('role', 'switch');
      chave.setAttribute('aria-checked', String(ligado(m.id)));
      chave.title = ligado(m.id)
        ? 'Desativar a ferramenta nesta janela'
        : 'Ativar a ferramenta nesta janela';
      chave.appendChild(document.createElement('span'));
      chave.onclick = () => alternar(m);

      li.append(nome, olho, chave);
      lista.appendChild(li);
    }
  }

  /**
   * Mostra ou esconde, e grava.
   *
   * A ferramenta que roda no mundo da pagina nao e' alcancavel daqui por chamada de funcao: o
   * recado vai por um evento no DOM, que os dois mundos partilham.
   */
  function aplicarVisivel(m, mostrar) {
    if (m.proprio) {
      // Quem guarda e' a propria ferramenta, na chave dela; aqui so' se manda aplicar.
      m.estado = mostrar;
    } else {
      const atual = visiveis();
      atual[m.id] = mostrar;
      gravar(CHAVE_VISIVEIS, atual);
    }
    if (m.aplicar) {
      try {
        m.aplicar(mostrar);
      } catch (e) {
        m.erro = String((e && e.message) || e).slice(0, 80);
      }
    } else if (m.externo) {
      document.dispatchEvent(
        new CustomEvent('ppx-visivel', { detail: JSON.stringify({ id: m.id, mostrar }) }),
      );
    }
    desenhar();
  }

  const alternarVisivel = (m) => aplicarVisivel(m, !estaVisivel(m.id));

  /**
   * Esconder tudo, e trazer de volta exatamente o que estava a' vista.
   *
   * SAO DOIS ATALHOS, e nao um que alterna — a mesma regra de cada ferramenta deste pacote, e pelo
   * mesmo motivo: com um atalho so' nunca se sabe em que estado se esta' sem olhar, e quem aperta
   * duas vezes volta ao comeco. Alt+Z esconde, Alt+X mostra, e apertar o mesmo de novo nao desfaz
   * nada.
   *
   * **ESCONDER DUAS VEZES NAO PODE APAGAR A LISTA.** E' o unico jeito de este par se estragar:
   * com tudo ja' escondido, um segundo Alt+Z gravaria uma lista vazia por cima da boa, e o Alt+X
   * seguinte nao teria o que trazer de volta. Por isso o segundo Alt+Z nao faz nada.
   *
   * **O QUE VOLTA E' O QUE ESTAVA**, e nao tudo. Quem escondeu o Raridades ontem nao o quer de
   * volta por ter dado um Alt+Z hoje. A lista do que estava a' vista fica guardada, e e' por ela
   * que a volta se faz.
   *
   * **AS FERRAMENTAS DE EFEITO NAO ENTRAM.** "Ocultar popups" e "Sem grafico" nao tem janela
   * nenhuma na tela: o botao delas liga e desliga o que elas fazem com a pagina. Apaga-las aqui
   * nao limparia a tela — mudaria o comportamento do jogo, que nao e' o que estes atalhos prometem.
   *
   * **A ABINHA DO MENU FICA.** Ela e' o menu geral do pacote, nao uma das janelas que se quer
   * tirar da frente: o que estorva a vista do jogo sao os paineis das ferramentas. Deixa-la a'
   * vista mantem o caminho de volta a um clique, sem depender de lembrar o Alt+X.
   *
   * **A SENHA FICA, E E' REGRA, NAO GOSTO.** A caixa de login so' aparece onde ha' senha para
   * digitar — a tela em que o jogo ainda nao comecou e nao ha' vista nenhuma a desimpedir. Um
   * Alt+Z dado por engano ali escondia justamente o botao de entrar, e so' o menu do pacote o
   * trazia de volta. Ela some' pelo que a pessoa aponta, e nao de carona: o botao de esconder
   * dela, no menu. `FORA_DO_SUMICO` e' a lista de quem nao entra nesta conta.
   */
  const FORA_DO_SUMICO = ['senha'];
  const comJanela = () =>
    modulos.filter((m) => !m.efeito && m.aplicar && !FORA_DO_SUMICO.includes(m.id));

  /** O jogo cria o Votar com o chat e remove os dois quando o próprio chat é minimizado. */
  const minimizarChatEVoto = () => {
    const minimizar = [...document.querySelectorAll('button')].find((b) => {
      const nome = `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''} ${b.textContent || ''}`;
      return /minimizar chat/i.test(nome);
    });
    minimizar?.click();
  };

  function esconderTudo() {
    // O chat pode ter sido reaberto à mão mesmo se as janelas do pacote já estavam escondidas.
    minimizarChatEVoto();
    // Ja' escondido, nao ha' nada a esconder — e refazer a lista aqui seria apaga-la.
    if (Array.isArray(sumico)) return;
    const janelas = comJanela();
    sumico = janelas.filter((m) => estaVisivel(m.id)).map((m) => m.id);
    gravar(CHAVE_SUMICO, sumico);
    for (const m of janelas) if (estaVisivel(m.id)) aplicarVisivel(m, false);
    // O menu aberto por cima da tela limpa seria a unica janela restante.
    if (aberto) abrir(false);
    pintar();
    desenhar();
  }

  /**
   * O jogo so' cria o botao "Votar" enquanto o chat esta' aberto. Quando ele e' minimizado, o
   * botao deixa de existir no DOM — nao ha' `display` para desfazer. Alt+X e' o pedido explicito
   * de devolver o que se usa na tela, por isso restaura o chat e deixa o proprio jogo recriar o
   * botao. Isto corre mesmo quando nenhuma janela do pacote estava escondida.
   */
  const restaurarChatParaVotar = () => {
    const botoes = [...document.querySelectorAll('button')];
    const votar = botoes.find((b) => /^votar!?$/i.test((b.textContent || '').trim()));
    if (votar) return;
    const restaurar = botoes.find((b) => {
      const nome = `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''} ${b.textContent || ''}`;
      return /restaurar chat/i.test(nome);
    });
    restaurar?.click();
  };

  function mostrarTudo() {
    restaurarChatParaVotar();
    if (!Array.isArray(sumico)) return;
    const voltam = sumico;
    sumico = null;
    gravar(CHAVE_SUMICO, null);
    for (const m of comJanela())
      if (voltam.includes(m.id) && !estaVisivel(m.id)) aplicarVisivel(m, true);
    pintar();
    desenhar();
  }

  /**
   * Ligar vale na hora; desligar so' na proxima carga.
   *
   * As ferramentas montam a interface, prendem atalhos e deixam relogios rodando. Desfazer tudo
   * isso em ordem seria uma segunda implementacao de cada uma, so' para o botao desligar — e e'
   * exatamente onde nasceriam os bugs. Recarregar a pagina faz isso de graca e sem engano.
   */
  function alternar(m) {
    const atual = escolhas();
    const novo = !ligado(m.id);
    atual[m.id] = novo;
    gravar(CHAVE_LIGADOS, atual);
    if (novo) iniciarModulo(m);
    desenhar();
    rodape.textContent = novo ? '' : 'Desligada a partir da próxima carga da página.';
    if (!novo) {
      const botao = document.createElement('button');
      botao.textContent = 'recarregar agora';
      botao.onclick = () => location.reload();
      rodape.appendChild(botao);
    }
  }

  const dentro = (el, x, y) => {
    const r = el.getBoundingClientRect();
    el.style.left = `${Math.max(0, Math.min(x, innerWidth - r.width))}px`;
    el.style.top = `${Math.max(0, Math.min(y, innerHeight - r.height))}px`;
    el.style.right = 'auto';
    el.style.bottom = 'auto';
  };
  let pos = ler(CHAVE_POS, null);
  // So' um dos dois esta' a vista de cada vez; o escondido nao tem caixa para medir, e por isso
  // `pintar` reaplica assim que ele aparece.
  const colocar = () => {
    canto.aplicar(menu, pos);
    canto.aplicar(aba, pos);
  };

  /**
   * Arrastar, tanto pelo ⠿ do menu aberto quanto pelo proprio botao quando ele esta' minimizado.
   *
   * No botao nao da' para ter uma alca separada — ele e' do tamanho do texto. Entao ele e' as duas
   * coisas, e quem decide e' a distancia: andou menos de 4px, foi um clique e o menu abre; andou
   * mais, foi arrasto e o clique nao conta.
   */
  function arrastavel(pegador, movido, aoClicar) {
    let dx = 0;
    let dy = 0;
    let partida = null;
    let andou = false;
    pegador.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const r = movido.getBoundingClientRect();
      dx = e.clientX - r.left;
      dy = e.clientY - r.top;
      partida = { x: e.clientX, y: e.clientY };
      andou = false;
      pegador.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    pegador.addEventListener('pointermove', (e) => {
      if (!partida) return;
      if (!andou && Math.abs(e.clientX - partida.x) + Math.abs(e.clientY - partida.y) < 4) return;
      andou = true;
      dentro(movido, e.clientX - dx, e.clientY - dy);
    });
    const soltar = (e) => {
      if (!partida) return;
      partida = null;
      try {
        pegador.releasePointerCapture(e.pointerId);
      } catch {
        /* ponteiro ja solto */
      }
      if (!andou) {
        if (aoClicar) aoClicar();
        return;
      }
      pos = canto.medir(movido);
      gravar(CHAVE_POS, pos);
      colocar();
    };
    pegador.addEventListener('pointerup', soltar);
    pegador.addEventListener('pointercancel', soltar);
  }

  arrastavel(menu.querySelector('.alca'), menu);
  // O menu e o botao partilham o mesmo canto guardado: arrastar um leva o outro junto, senao
  // minimizar faria a janelinha reaparecer longe de onde o menu estava.
  arrastavel(aba, aba, () => abrir(true));

  // Rearranjar as views muda o tamanho da janela; sem isto o menu ficaria pendurado para fora.
  let ajuste = 0;
  addEventListener('resize', () => {
    clearTimeout(ajuste);
    ajuste = setTimeout(colocar, 150);
  });

  // Alt+Q abre e fecha o menu. O atalho para aqui: deixar passar dispararia tambem o que o jogo
  // tiver em Alt.
  addEventListener(
    'keydown',
    (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      // Alt+Z limpa a tela inteira de uma vez; Alt+X traz de volta o que estava a' vista.
      if (e.code === 'KeyZ' || e.code === 'KeyX') {
        e.preventDefault();
        e.stopPropagation();
        if (e.code === 'KeyZ') esconderTudo();
        else mostrarTudo();
        return;
      }
      if (e.code !== 'KeyQ') return;
      e.preventDefault();
      e.stopPropagation();
      abrir(!aberto);
    },
    true,
  );

  /**
   * Monta quando o DOM existir e os registros pararem de chegar.
   *
   * Os arquivos nao entram todos ao mesmo tempo: "ocultar popups" vem em `document_start`, junto
   * com este, e os outros em `document_idle`, bem depois. Um `setTimeout(0)` montaria o menu antes
   * de metade das ferramentas existir, e elas ficariam de fora da lista.
   */
  function montar() {
    if (montado) return;
    montado = true;
    for (const m of modulos) if (ligado(m.id)) iniciarModulo(m);
    sombra.append(estilo, menu, aba);
    document.body.appendChild(raiz);
    desenhar();
    pintar();
    colocar();
  }

  function agendarMontagem() {
    if (montado) {
      // Registro atrasado: entra agora, para nao ficar fora do menu nem deixar de iniciar.
      for (const m of modulos) if (ligado(m.id)) iniciarModulo(m);
      desenhar();
      return;
    }
    if (!document.body) {
      addEventListener('DOMContentLoaded', agendarMontagem, { once: true });
      return;
    }
    clearTimeout(relogio);
    relogio = setTimeout(montar, 200);
  }

  // O mundo da pagina nao alcanca este `globalThis`, so' o DOM: e' por ele que a ferramenta de la'
  // conta em que estado esta'.
  document.addEventListener('ppx-estado', (e) => {
    try {
      const { id, visivel } = JSON.parse(e.detail);
      globalThis.PPX.anotar(id, visivel);
    } catch {
      /* recado malformado: nao e' motivo para derrubar o menu */
    }
  });

  // Sem nenhuma ferramenta registrada — todas desligadas, ou todas com erro — o menu ainda precisa
  // aparecer: e' por ele que se liga qualquer uma de volta.
  // A primeira pergunta sai sozinha, e nao fica' a' espera de alguem abrir o menu: quem abre quer
  // ver a hora, nao ver "perguntando a hora…" e esperar a volta do pedido.
  void primeiraHora();

  if (document.body) agendarMontagem();
  else addEventListener('DOMContentLoaded', agendarMontagem, { once: true });
})();
