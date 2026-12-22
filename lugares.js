// PokePixel - qualidade de vida: os lugares de caçada do jogo novo, lidos uma vez e partilhados.
//
// O QUE O JOGO DIZ, medido em 14/12/2026:
//
//   - `hunt.list` traz `spots` — 320 lugares `{ mapId, mapName, element, speciesId, dex, minLevel,
//     maxLevel }`, com `minLevel === maxLevel` em todos — e `regions`, quais regiões a conta já
//     abriu (`{ kanto: true, johto: false, … }`);
//   - um MAPA tem várias espécies, de níveis e regiões diferentes: a Pedra II tem Omanyte 35,
//     Kabuto 35, Lileep 36, Onix 37, Anorith 37 e Nosepass 38;
//   - o `hunt.status` diz o ALVO do momento, não o lugar escolhido. "Em que caçada estou" responde-se
//     pelo mapa, que o store do jogo dá (`cacada.estado`).
//
// Caçadas e Escada usam isto; antes cada uma tinha a sua cópia da leitura, e foi numa delas que a
// região faltou.
(() => {
  'use strict';

  if (typeof globalThis.PPX !== 'object' || !globalThis.PPX) return;
  const PPX = globalThis.PPX;

  /** A lista muda pouco (regiões abrem com a Elite 4); relê-se no máximo a cada 5 minutos. */
  const VALIDADE = 5 * 60000;
  let cache = null;
  let lidoEm = 0;
  let lendo = null;

  const ler = async ({ fresco = false } = {}) => {
    if (cache && !fresco && Date.now() - lidoEm < VALIDADE) return cache;
    if (lendo) return lendo;
    lendo = (async () => {
      const r = await PPX.jogo.chamar('hunt.list');
      const abertas = r?.regions || {};
      const regiaoDoDex = PPX.tipos?.regiaoDoDex || (() => '');
      const lista = (r?.spots || []).map((s) => {
        const regiao = regiaoDoDex(s.dex);
        return {
          mapId: String(s.mapId),
          speciesId: String(s.speciesId),
          mapa: String(s.mapName || ''),
          elemento: String(s.element || ''),
          dex: Number(s.dex) || 0,
          nivel: Number(s.maxLevel) || Number(s.minLevel) || 0,
          regiao,
          // Região desconhecida não é região fechada: um dex fora das faixas fica aberto, e é o
          // jogo quem diz que não, com o motivo.
          aberta: !regiao || abertas[regiao] === true,
        };
      });
      cache = lista;
      lidoEm = Date.now();
      return lista;
    })().finally(() => {
      lendo = null;
    });
    return lendo;
  };

  /**
   * Onde o treinador está: `{ mapa, alvo, lugar }` ou `null` fora de caçada.
   * `lugar` é o escolhido, que o store do jogo guarda; sem ele, o do alvo do momento, se for desse
   * mapa; senão, o primeiro lugar do mapa. É para ele que se volta depois do Ginásio ou da raid.
   */
  const atual = async () => {
    const estado = await PPX.jogo.chamar('cacada.estado');
    if (!estado?.ativa) return null;
    const todos = await ler();
    const doMapa = todos.filter((s) => s.mapa === estado.mapa);
    let alvo = '';
    try {
      alvo = String((await PPX.jogo.chamar('hunt.status'))?.speciesId || '');
    } catch {
      /* sem o alvo, fica o mapa. */
    }
    return {
      mapa: estado.mapa,
      alvo,
      doMapa,
      lugar:
        todos.find((s) => s.mapId === estado.lugar?.mapId && s.speciesId === estado.lugar?.speciesId) ||
        doMapa.find((s) => s.speciesId === alvo) ||
        doMapa[0] ||
        null,
    };
  };

  /**
   * Entra num lugar. Se o jogo mandar esperar ("Aguarde 11 s para trocar de caçada"), espera e
   * tenta outra vez — até duas. Qualquer outra recusa sobe com o motivo que o jogo deu.
   */
  const entrar = async (lugar, dizer = () => {}) => {
    for (let tentativa = 0; ; tentativa += 1) {
      try {
        return await PPX.jogo.chamar('cacada.entrar', { mapId: lugar.mapId, speciesId: lugar.speciesId });
      } catch (e) {
        if (!(e.espera > 0) || tentativa >= 2) throw e;
        dizer(`O jogo pediu ${e.espera} s entre trocas de caçada — esperando…`);
        await new Promise((ok) => setTimeout(ok, (e.espera + 1) * 1000));
      }
    }
  };

  /**
   * Volta para `lugar` se o treinador estiver fora de caçada. Já caçando, não mexe: o jogo ou a
   * pessoa chegou primeiro. Devolve se viajou.
   */
  const voltar = async (lugar, dizer = () => {}) => {
    const estado = await PPX.jogo.chamar('cacada.estado');
    if (estado?.ativa || estado?.viajando) return false;
    dizer('Voltando para a caçada…');
    await entrar(lugar, dizer);
    return true;
  };

  /**
   * Está dentro da raid? `raid` vem de worldboss.state; estados lidos no cliente do jogo em
   * 22/12/2026: scheduled e staging (preparação, ainda caçando), active (na arena). Pura.
   */
  const naRaid = (raid) =>
    Boolean(raid) &&
    raid.available !== false &&
    (raid.state === undefined || ['scheduled', 'staging', 'active'].includes(raid.state)) &&
    (raid.participating === true || Number(raid.queuePosition) > 0);

  /**
   * O que segura o treinador fora da caçada agora — 'no Safari', 'na raid' — ou ''. O Safari pausa
   * a caçada e o próprio jogo a devolve no fim (texto do jogo, 22/12/2026): caçar no meio estragaria.
   */
  const foraPorque = async () => {
    const s = await PPX.jogo.chamar('safari.overview').catch(() => null);
    if ((s?.data || s)?.where === 'session') return 'no Safari';
    const raid = (await PPX.jogo.chamar('worldboss.state').catch(() => null))?.raid;
    return naRaid(raid) && raid.participating === true && raid.state === 'active' ? 'na raid do World Boss' : '';
  };

  PPX.lugares = { ler, atual, entrar, voltar, naRaid, foraPorque };
})();
