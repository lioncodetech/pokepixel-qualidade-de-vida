// Cruzamento no Centro de Criação, pago só em dólar e sem nenhum item (22/12/2026, pedido do dono).
//
// LIDO NO CÓDIGO E NOS TEXTOS DO JOGO em 22/12/2026, ainda NÃO medido numa conta:
//
//   breeding.state → { now, slots[{ slot, eggId, ready, access }], parents[{ creature, groups,
//     genderless, blocked }], dittos[{ id, ivs, readyAt }] }
//   breeding.preview → { quote: { gold_cost, items[] }, blocked } e breeding.breed com os mesmos
//     parâmetros. Quem cruza é a ação `creche.cruzar` da ponte: ela manda tudo sem item, confere na
//     prévia do jogo que `items` veio vazio e que o preço cabe, e só então cruza.
//
// O QUE SE GASTA ALÉM DO DÓLAR: cada cruzamento tira 1 CARGA de cada pai, e carga não volta (texto do
// jogo). Por isso ficam de fora a equipe, os times guardados, shiny, inicial, e, se a pessoa não
// marcar, os travados e as raridades altas. O Ditto não gasta carga: só descansa. Vai primeiro.
(() => {
  'use strict';

  const IVS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
  const COMUNS = new Set(['comum', 'raro']);
  const soma = (ivs) => IVS.reduce((t, k) => t + (Number(ivs?.[k]) || 0), 0);

  /** Pode ser pai? Pura. */
  const podeSerPai = (p, cfg, protegidos) => {
    const c = p?.creature;
    return Boolean(
      c?.id &&
        !p.blocked &&
        Number(c.fertility) > 0 &&
        !protegidos.has(c.id) &&
        !c.shiny &&
        !c.starter &&
        c.origin !== 'starter_gift' &&
        (cfg.travados || !c.locked) &&
        (cfg.raros || COMUNS.has(String(c.quality || ''))),
    );
  };

  /** O melhor par por soma de IVs: `{ firstId, secondId, dittoId, nomes }` ou null. Pura. */
  const escolherPar = (st, cfg, protegidos = new Set(), pular = new Set()) => {
    const pais = (st?.parents || [])
      .filter((p) => podeSerPai(p, cfg, protegidos) && !pular.has(p.creature.id))
      .sort((a, b) => soma(b.creature.ivs) - soma(a.creature.ivs));
    if (!pais.length) return null;
    if (cfg.ditto) {
      const d = (st.dittos || []).filter((x) => Number(x.readyAt) <= Number(st.now)).sort((a, b) => soma(b.ivs) - soma(a.ivs))[0];
      if (d) return { firstId: pais[0].creature.id, secondId: '', dittoId: d.id, nomes: `${pais[0].creature.speciesId} + Ditto` };
    }
    let melhor = null;
    const machos = pais.filter((p) => !p.genderless && p.creature.gender === 'm');
    for (const f of pais.filter((p) => !p.genderless && p.creature.gender === 'f')) {
      // `machos` vem do maior IV para o menor: o primeiro compatível é o melhor para esta fêmea.
      const m = machos.find(
        (x) => (!cfg.mesma || x.creature.speciesId === f.creature.speciesId) && (x.groups || []).some((g) => (f.groups || []).includes(g)),
      );
      const total = m ? soma(m.creature.ivs) + soma(f.creature.ivs) : -1;
      if (m && (!melhor || total > melhor.total))
        melhor = { total, firstId: f.creature.id, secondId: m.creature.id, dittoId: '', nomes: `${f.creature.speciesId} + ${m.creature.speciesId}` };
    }
    if (!melhor) return null;
    const { total, ...par } = melhor;
    return par;
  };

  /** As chocadeiras abertas e vazias. Pura. */
  const livres = (st) => (st?.slots || []).filter((s) => s.access === 'open' && !s.eggId).map((s) => s.slot);

  if (typeof module === 'object' && module) module.exports = { podeSerPai, escolherPar, livres };
  if (typeof PPX !== 'object' || !PPX) return;

  PPX.modulo({ id: 'cruzamento', nome: 'Cruzamento', atalhos: 'configuração pelo menu (Alt+Q)' }, () => {
    'use strict';

    const { jogo, rodadas } = globalThis.PPX;

    const protegidos = async () => {
      const ids = new Set((await rodadas.equipe()).map((c) => c.id));
      for (const t of globalThis.PPX.timesGuardados()) for (const id of t.ids) ids.add(id);
      return ids;
    };
    const semVaga = (st) =>
      (st?.slots || []).some((s) => s.eggId && s.ready)
        ? 'chocadeira ocupada por um ovo pronto: recolha-o, ou ligue os ovos no Eventos'
        : 'nenhuma chocadeira livre';

    const cruzar = async ({ cfg, dizer, feito, falhas }) => {
      const guardar = await protegidos();
      const pular = new Set();
      let recusas = 0;
      let feitos = 0;
      let porque = '';
      while (feitos < cfg.vezes) {
        const st = await jogo.chamar('breeding.state');
        const [slot] = livres(st);
        if (slot === undefined) {
          porque = semVaga(st);
          break;
        }
        const par = escolherPar(st, cfg, guardar, pular);
        if (!par) {
          porque = 'nenhum par que sirva';
          break;
        }
        const ouro = Number((await jogo.chamar('state.sync'))?.trainer?.gold) || 0;
        const maximo = Math.min(cfg.teto, ouro - cfg.reserva);
        if (!(maximo > 0)) {
          porque = 'o dólar está na reserva';
          break;
        }
        dizer(`Cruzando ${par.nomes}…`);
        try {
          const r = await jogo.chamar('creche.cruzar', { firstId: par.firstId, secondId: par.secondId, dittoId: par.dittoId, slot, maximo });
          feito.push(`${par.nomes} por ${Number(r?.custo).toLocaleString('pt-BR')} dólares`);
          feitos += 1;
        } catch (e) {
          recusas += 1;
          pular.add(par.firstId);
          if (recusas >= 3) {
            falhas.push(`${par.nomes}: ${e.message}`);
            break;
          }
        }
      }
      if (porque) feito.push(feitos ? `parei: ${porque}` : `Nada cruzado: ${porque}`);
    };

    rodadas.montar({
      id: 'cruzamento',
      nome: 'Cruzamento',
      chave: 'lioncode:cruzamento:v1',
      canto: { left: '380px', top: '60px' },
      campos: {
        vezes: { tipo: 'numero', rotulo: 'Cruzamentos por rodada', padrao: 1, min: 1, max: 3 },
        teto: { tipo: 'numero', rotulo: 'Pagar no máximo', padrao: 10000, min: 1, max: 100000000 },
        reserva: { tipo: 'numero', rotulo: 'Guardar em dólares', padrao: 100000, min: 0, max: 1000000000 },
        mesma: { tipo: 'sim', rotulo: 'Só casais da mesma espécie', padrao: true },
        ditto: { tipo: 'sim', rotulo: 'Usar Ditto descansado primeiro', padrao: true },
        travados: { tipo: 'sim', rotulo: 'Usar também os travados' },
        raros: { tipo: 'sim', rotulo: 'Usar também épico, lendário e mítico' },
      },
      nota: 'Só dólar, sem nenhum item. Cada cruzamento gasta 1 carga de cada pai, e carga não volta. Nunca usa a equipe, os times guardados nem shiny.',
      exemplo: '09:00-09:20, 21:30-21:50',
      rotuloAgora: 'Cruzar agora',
      pedirVez: (dizer) => globalThis.PPX.esperarAVez('cruzamento', dizer),
      ler: async ({ cfg }) => {
        const st = await jogo.chamar('breeding.state');
        const vagas = livres(st).length;
        const par = escolherPar(st, cfg, await protegidos());
        return `${vagas ? `${vagas} chocadeira(s) livre(s)` : semVaga(st)}; ${par ? `próximo par: ${par.nomes}` : 'nenhum par que sirva'}.`;
      },
      fazer: cruzar,
    });
  });
})();
