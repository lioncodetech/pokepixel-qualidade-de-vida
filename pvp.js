// PvP ranqueada: entra na fila, joga N partidas com o time escolhido e devolve o time (22/12/2026).
//
// O formato do jogo está em `rodadas.js`. Lido no código, ainda não medido.
//
// O QUE NUNCA FAZ: aceitar duelo (pode trazer aposta em dólar ou diamante) nem partida de torneio, e
// desistir. A derrota tira PDL: por isso há um limite de partidas e de derrotas seguidas.
(() => {
  'use strict';

  /** Uma partida que esta ferramenta pode jogar. Pura. */
  const ranqueada = (m) => Boolean(m) && m.mode === 'ranked' && !m.cup && !m.guildWar && !(Number(m.bet?.amount) > 0);

  /** Por que não procurar partida agora, ou `''`. Pura. */
  const motivoParaNao = (st, tamanho) => {
    if (st?.match && !['completed', 'cancelled'].includes(st.match.status)) return 'há uma partida ou um convite aberto no jogo';
    if (st?.arena?.open !== true) return 'a Arena PvP está fechada';
    if (tamanho !== 6) return `a ranqueada pede seis Pokémon (o time tem ${tamanho})`;
    return '';
  };

  if (typeof module === 'object' && module) module.exports = { ranqueada, motivoParaNao };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'pvp', nome: 'PvP ranqueada', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const { jogo, rodadas } = globalThis.PPX;
    const estado = () => jogo.chamar('pvp.state');

    /** Entra na fila e espera a partida. Sai da fila se ninguém aparecer. */
    const procurar = async (minutos, dizer) => {
      const ate = Date.now() + minutos * 60000;
      let st = await estado();
      if (!st?.queue) await jogo.chamar('pvp.queue');
      dizer('Procurando oponente…');
      for (;;) {
        st = await estado();
        if (st?.match && !['completed', 'cancelled'].includes(st.match.status)) return st.match;
        if (Date.now() >= ate) break;
        await rodadas.espera(3000);
      }
      await jogo.chamar('pvp.cancel');
      // A partida pode ter saído no instante de cancelar: aí ela é jogada, não abandonada.
      const ultima = (await estado())?.match;
      return ultima && !['completed', 'cancelled'].includes(ultima.status) ? ultima : null;
    };

    const jogar = async ({ cfg, dizer, feito }) => {
      let vitorias = 0;
      let derrotas = 0;
      let empates = 0;
      let seguidas = 0;
      let porque = '';
      try {
        // As voltas a mais cobrem a partida que o rival não aceitou.
        for (let i = 0; i < cfg.partidas * 2 && vitorias + derrotas + empates < cfg.partidas; i += 1) {
          porque = motivoParaNao(await estado(), (await rodadas.equipe()).length);
          if (porque) break;
          const m = await procurar(cfg.espera, dizer);
          if (!m) {
            porque = 'ninguém apareceu na fila';
            break;
          }
          if (!ranqueada(m)) {
            porque = 'chegou um convite que não é ranqueada; deixei-o para você';
            break;
          }
          const r = await rodadas.seguirPartida(m, `Partida ${vitorias + derrotas + empates + 1}`, dizer);
          if (!r) continue;
          if (r.draw) empates += 1;
          else if (r.won) vitorias += 1;
          else derrotas += 1;
          seguidas = r.won || r.draw ? 0 : seguidas + 1;
          if (cfg.derrotas > 0 && seguidas >= cfg.derrotas) {
            porque = `${seguidas} derrota(s) seguida(s)`;
            break;
          }
        }
      } finally {
        // Nunca deixa a conta na fila sem ninguém para aceitar.
        if ((await estado().catch(() => null))?.queue) await jogo.chamar('pvp.cancel').catch(() => {});
        feito.push(`PvP: ${vitorias} vitória(s), ${derrotas} derrota(s)${empates ? `, ${empates} empate(s)` : ''}${porque ? `; parei: ${porque}` : ''}`);
      }
    };

    rodadas.montar({
      id: 'pvp',
      nome: 'PvP ranqueada',
      chave: 'lioncode:pvp:v1',
      canto: { left: '340px', top: '160px' },
      campos: {
        time: { tipo: 'time', rotulo: 'Time' },
        partidas: { tipo: 'numero', rotulo: 'Partidas por rodada', padrao: 3, min: 1, max: 20 },
        derrotas: { tipo: 'numero', rotulo: 'Parar após derrotas seguidas (0 = não)', padrao: 2, min: 0, max: 20 },
        espera: { tipo: 'numero', rotulo: 'Minutos na fila', padrao: 5, min: 1, max: 30 },
      },
      nota: 'Só ranqueada. Nunca aceita duelo nem aposta. Derrota tira PDL.',
      exemplo: '20:00-20:20',
      rotuloAgora: 'Jogar agora',
      pedirVez: (dizer) => globalThis.PPX.esperarAVez('pvp', dizer),
      ler: async ({ cfg }) => {
        const porque = motivoParaNao(await estado(), (await rodadas.idsDoTime(cfg.time)).length);
        return porque ? `Agora não: ${porque}.` : 'Pronto para procurar partida.';
      },
      fazer: async (x) => {
        const porque = motivoParaNao(await estado(), (await rodadas.idsDoTime(x.cfg.time)).length);
        if (porque) return x.dizer(`Não joguei: ${porque}.`);
        return rodadas.comTime(x.cfg.time, x.dizer, x.falhas, () => jogar(x));
      },
    });
  });
})();
