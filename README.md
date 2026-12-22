# PokePixel — qualidade de vida

## 2.6 — PvP, guerra e masmorra da guilda, cruzamento

Três ferramentas novas, todas desligadas de fábrica: **PvP ranqueada**, **Guerra e Masmorra** e
**Cruzamento** (só dólar, sem item). Escritas a partir do código do jogo; **ainda não vistas rodando
no jogo de verdade**. No primeiro uso, clique em **Ler** e olhe junto.

## 2.5 — escada com times, Elite 4 e Torre

- **Os times guardados voltaram a ser protegidos** na Venda rápida e nos Shards: desde a 2.0 (Venda)
  e a 2.2 (Tarefas) a lista vinha sem os Pokémon, e eles podiam ir embora.
- **Escada**: fila de vários times, um depois do outro, até o nível final.
- **Quem sai da caçada volta para ela**, inclusive depois da raid do World Boss.
- **Elite 4 e Torre**: ferramenta nova, só com as tentativas grátis.
- **Eventos**: Passe de Batalha e missões de PvP, ovos prontos da Creche, Jornada de 7 dias, tickets
  de voto e pacotes de cartas presos à conta. Tudo nasce desligado.

As batalhas e os resgates novos foram lidos no código do jogo e testados com um jogo simulado.

## 2.4 — vender quando a caixa encher

A **Venda rápida** ganhou "Quando a caixa encher": ao chegar na quantidade que você escolher (550 de
fábrica, de 600), transforma alguns em Shard (10) e vende o resto, só das raridades marcadas ali.
Nasce desligado. Épico, lendário e mítico podem ser marcados nesse gatilho, com confirmação; na venda
comum continuam travados. O painel também não passa mais da altura da tela.

## 2.3 — aviso do Arquipélago Laranja

O **Eventos** ganhou a caixa "Avisar quando o Arquipélago Laranja abrir": um cartão no alto da tela
quando o evento abre e quando a guilda abre a expedição da semana, com as tentativas que sobram e
os tickets que você tem. Só avisa; entrar e largar continuam no jogo. Medido em 18/12/2026: o
Arquipélago ainda não foi aberto pelo próprio jogo — não é a guilda que precisa habilitar, como a
2.2.1 dizia.

## 2.2.1 — sem a vitrine de pacotes no login

O **Ocultar popups** fecha a janela paga "Pacotes especiais" (Advento de Natal, Apoio Fundador) que
o jogo abre sozinho logo depois do login, como o X dela fecha; aberta depois pelo banner, ela fica.
O README registra o que o Arquipélago Laranja é no jogo novo, e por que as Ilhas Lendárias ainda não
voltaram.

## 2.2 — tarefas e guilda

Nova ferramenta **Tarefas**: faz, nos horários que você escolher, as tarefas diárias, semanais e
mensais que não pedem equipe — forja de Stone com Fragmentos (até 10 tentativas por rodada), sacrifício
de comuns repetidos (sempre guardando o melhor de cada espécie, nunca a equipe), giros de Despertar
nos Shards, corrida no Safari com ticket e, se você ligar, doação em dólar à guilda acima de uma
reserva. Os Eventos ganharam a linha **Missões da guilda**, que resgata as missões prontas.

## 2.1 — compras e resgates com horário

A Loja rápida volta a comprar sozinha, como na 1.41: um "ter" por item com margem de ± %, reserva
de dólares e agenda ("a cada X a Y min" ou janelas de horário com dias). Os Eventos ganharam uma
agenda por linha para as tarefas diárias, semanais e mensais, a Jornada e as metas de espécie, e o
"pegar tudo" da Fazenda e da Mina. Só resgata e coleta: nunca melhora, evolui, troca nem acelera as
instalações.

## 2.0 — o jogo novo

Em dezembro de 2026 o PokePixel trocou de motor: saiu o jogo antigo e entrou um cliente novo, com
outra tela e outra forma de falar com o servidor. Nada do que a 1.41 usava ficou de pé, e o jogo
recomeçou do zero: os times e os atalhos guardados na 1.41 apontam para Pokémon e caçadas que não
existem na conta nova. Por isso a 2.0 é uma reescrita, ferramenta a ferramenta.

**Já refeitas para o jogo novo:** Times, Caçadas, Escada de caçadas, Loja rápida, Venda rápida, Ginásio do dia, Rampage, Eventos, Tarefas, Cassino, Ocultar popups, Raridades, Sem gráfico, Layout padrão, Arena de Defesa e Senha.

**Ainda não vistas rodando de verdade no jogo novo:** a luta do Ginásio, o ataque da Arena, a
entrada na Rampage e no World Boss, a venda de Pokémon e o "Colar login" da Senha. A conta usada
nas medições não tinha equipe nem defesa para isso, e vender não se desfaz. A leitura de cada uma
foi conferida ao vivo, e as regras de segurança estão nos testes; o primeiro uso real, olhe junto.

**O jogo novo agora faz sozinho:** Awakening e Genética viraram um sistema só, de Shards —
sacrificar Pokémon (até 250 de uma vez) e refinar a qualidade com uma roleta —, e a tela do próprio
jogo já faz em lote, inclusive "refinar até uma meta" com teto de Shards; cada giro cobra dólares e
corre numa fila de tarefas do servidor. Refazer isso por fora seria duplicar o jogo com risco de
apagar ou gastar errado, então não volta. A extração genética é a opção "Transformar capturas em
Shard" do Auto-Helper.

**Ainda por refazer:** Ilhas Lendárias e Expedição. As Ilhas não têm equivalente direto: o mais
parecido é o Arquipélago Laranja (Nv. 60), e ele é outra coisa. Medido em 18/12/2026 (`arq.get`):
é uma masmorra cooperativa da guilda, de sexta a domingo, que o próprio jogo ainda não abriu ("O
Arquipélago Laranja ainda não está aberto"); largar a expedição gasta um ticket de quem larga, e
cada corrida de 30 min passa por 5 ilhas da semana — coletar, vencer ondas, puxar
alavancas, resolver pistas, guardiões "hard" e a chefe "nightmare". A Expedição não existe mais
(o Telegram só servia para ela). Enquanto isso, o **Eventos** avisa quando o Arquipélago abrir. Enquanto não voltam, o menu (Alt+Q) mostra-as com "sendo refeita para o jogo novo", e elas não arrancam. O
código da 1.41 está em `legado/`, como referência, e não entra no pacote.

**O Auto-Helper do jogo novo** faz sozinho, para todos, poção, reviver, troca do Pokémon desmaiado e
captura de Pokémon normais. A venda automática exige VIP Hunt ou a Licença de Auto Venda, e a compra
automática ("Auto Refil") é exclusiva do VIP Hunt — por isso a Loja rápida (que agora também compra
sozinha, por agenda) e a Venda rápida ainda fazem falta a quem não tem VIP.

### Times

Guarda a equipe com um nome e volta a ela num clique. Os times desta ferramenta não têm limite e
não mexem nos cinco times salvos do próprio jogo. A troca usa as chamadas do jogo (`team.replace`,
`team.add`, `team.remove`, `team.reorder`) e só se dá por feita quando a equipe lida de volta do
servidor bate com a pedida. Uma troca de seis por seis é feita só com trocas no lugar, sem passar
por equipe vazia nem por sete.

Uma regra do jogo novo: **só um Pokémon de cada espécie na equipe** ("Você só pode equipar um
Pokémon de cada espécie.").

### Loja rápida

A loja do Mark virou, no jogo novo, a aba **Dólar** da Loja. A Loja rápida mostra os mesmos itens —
Pokébolas, Poções, Revives e o Ticket do Arquipélago —, com o preço e quanto você tem, e compra
cada um na quantidade que você deixar escrita ao lado (guardada por item). Por padrão pede
confirmação com o total antes de gastar; dá para desligar.

Compra pela mesma chamada do botão Comprar do jogo (`shop.buy`), lendo o saldo na hora: nunca pede
mais do que o saldo paga, e nunca mais de 10.000 de uma vez. Só dá a compra por feita se o saldo
baixou. Medido em 14/12/2026: 1 Poké Ball, de 762 para 763, e o saldo de $14.803 para $14.798.

**Comprar sozinha** (17/12/2026, como era na 1.41). Cada item ganha um campo "ter": quanto você
quer ter dele (vazio é "não comprar este"). Ligada, a loja faz uma rodada **a cada X a Y minutos**
(sorteado de novo a cada rodada) ou **uma vez dentro de cada janela de horário** — `08:00-09:00,
20:00-21:00` — nos dias escolhidos (vazio é todo dia; `seg, qui`, `1, 15`, `última sexta`… o mesmo
calendário da Venda rápida e do Ginásio). Por minutos, ligar já faz a primeira rodada; por horário,
ela cai dentro da próxima janela.

Em cada rodada o "ter" de cada item é sorteado dentro da margem **± %** escolhida (10% por padrão:
"ter 1000" vira um número entre 900 e 1100), para a mochila não terminar sempre no mesmo número
redondo, e compra-se só a diferença para o que você já tem — ter mais não devolve nada, só não
compra. O campo "Nunca gastar abaixo de $" é uma reserva: a soma das compras da rodada cabe sempre no
saldo menos a reserva, item a item, na ordem da loja (Pokébolas primeiro).

Cada compra pede a vez na fila das ferramentas e só conta se o saldo baixou. Os "ter", a margem, a
reserva e a agenda viajam no Exportar; ligada não — importar sempre chega desligado. A conta é
`planoDeCompra`, pura e com testes em `testes/jogo-novo.test.mjs`.

### Venda rápida

Vende da mochila e do depósito os Pokémon das qualidades marcadas, até um nível e, se quiser, até
um IV total. **Procurar** só lê e mostra o que iria e quanto rende; **Vender** relê e vende, em lotes
de até 250 (o máximo do jogo), e só dá por feito se o saldo subiu. A venda fica na **Recompra** da
loja do jogo. Pode rodar sozinha a cada tantos minutos ou em horários.

Nunca vão: épico, lendário e mítico (salvo a exceção abaixo); shiny; travados; o inicial; Ditto; a equipe; quem está num time
guardado no Times; e os Pokémon trazidos da conta antiga enquanto o jogo os mantém presos.
Vender itens ainda não: o formato da chamada não foi medido.

**Quando a caixa encher** (20/12/2026): a caixa guarda no máximo 600 (medido). Ligado, este
gatilho olha a quantidade a cada minuto e, ao chegar no número escolhido (550 de fábrica), transforma
alguns em Shard (10) e vende o resto, em lotes de 250. Sai só o que for das raridades marcadas ali —
todas aparecem, comum e raro já vêm marcadas — e só da caixa, nunca da bolsa. Viram Shard os de
melhor qualidade, porque o Shard nasce da qualidade e a venda paga igual. Shard não tem volta.

É o único lugar onde épico, lendário e mítico podem sair, e marcar um deles pede confirmação. As
outras proteções continuam todas, e o nível e o IV máximos do painel valem aqui também. "Ver o que
sairia" só lê e conta. Nasce desligado, ligar pede confirmação, e importar um arquivo não liga nem
destrava épico para cima. A conta é `planoDaCaixa`, pura e com testes.
Medido em 20/12/2026, com o limite em 150: de 218 na caixa, 10 raros viraram 10 Shards (136 a 139) e
190 foram vendidos por $34.200; ficaram os 18 épicos, a bolsa e a equipe. A venda em mais de um lote
(acima de 250) ainda não foi vista no jogo.

### Ginásio do dia

Lê os ginásios abertos hoje nas regiões que a conta já abriu, diz o que falta para cada um (o jogo
novo pede equipe de 3 a 6 Pokémon e nível mínimo) e desafia só com a **tentativa grátis** do dia.
Nunca paga, nem com dólar nem com diamante. Sai da caçada, monta o time escolhido, luta, e devolve
time e caçada. Pode rodar sozinho em horários.

### PvP ranqueada

Entra na fila, joga as partidas pedidas com o time escolhido e devolve a equipe. Para depois de N
derrotas seguidas, porque derrota tira PDL. Se ninguém aparecer no prazo, sai da fila. A caçada
continua durante a luta. Nunca aceita duelo (pode ter aposta), partida de torneio, nem desiste.

### Guerra e Masmorra

- **Guerra** (Torneio das Guildas): faz o que a fase do dia pede. Na inscrição, inscreve os seus seis
  Pokémon (espécies diferentes; ficam reservados até os ataques abrirem); na preparação, põe os trios,
  começando pela sugestão da liderança; nos ataques, faz os seus dois. Inscrever a **guilda** só com a
  opção marcada, e só líder ou sub-líder consegue. Como as fases mudam ao longo dos dias, use um
  horário diário.
- **Masmorra**: entra na sala com o Pokémon de maior nível da equipe e espera alguém iniciar. Só sai
  da caçada quando a expedição começa, e volta para ela no fim. Se ninguém iniciar no prazo, sai da
  sala. Iniciar só com a opção marcada, com o mínimo de membros pedido. Não manda o aviso "Chamar a
  guilda". Enquanto espera ou luta, as outras automações aguardam na fila.

### Cruzamento

Cruza no Centro de Criação pagando **só dólar**. A ponte manda todos os itens vazios e confere na
prévia do jogo que nada será consumido e que o preço cabe no limite; senão, recusa. Há um preço
máximo e uma reserva em dólares.

**Cada cruzamento gasta 1 carga de cada pai, e carga não volta.** Por isso nunca usa a equipe, os times
guardados, shiny nem inicial, e só usa travados e épico, lendário ou mítico se você marcar. O Ditto
descansado vai primeiro, porque não gasta carga. O ovo pronto é recolhido pelo **Eventos** (linha dos
ovos); com ela desligada, a chocadeira fica ocupada.

### Elite 4 e Torre

Faz as batalhas que têm tentativa grátis, com o time escolhido, e no fim devolve o time e a caçada
(22/12/2026). Marque uma ou as duas:

- **Elite 4**: uma tentativa grátis por semana em cada região que a conta abriu (a semana vira na
  segunda, 00h de Brasília). Luta membro a membro até vencer ou perder. Recomeçar depois de uma
  derrota é pago, e isso ela não faz;
- **Battle Tower**: sobe até o número de andares pedido por rodada (padrão 10) e continua dali na
  rodada seguinte. Começar e vencer não gastam nada; a derrota gasta uma das tentativas grátis do
  mês. Uma derrota encerra a rodada, e uma tentativa comprada com diamantes nunca é usada.

Não começa com uma luta aberta, no Safari ou na raid. Pode rodar sozinha em horários, e nasce
desligada. Enquanto luta, a caçada fica parada. **Lida no código do jogo, ainda não medida numa conta.**

### Rampage

Mostra o elemento e os chefes do dia, as tentativas e o dano. **Entrar agora** faz uma tentativa
com o time de Rampage salvo no jogo (ele é separado da equipe de caçada) e volta para a caçada no
fim. Pode rodar sozinha, uma tentativa por janela de horário.

### Eventos

Cada coisa tem a sua caixa; nada disso gasta dólar nem diamante:

- **presente diário** (o calendário de 28 dias), assim que libera;
- **tarefas diárias, semanais e mensais** (17/12/2026): as concluídas e não resgatadas de cada aba,
  pelo mesmo pedido do botão "Resgatar" do jogo. O painel mostra os pontos de hoje, da semana e do
  mês; as recompensas por pontos (Safari Ticket aos 100 do dia, caixas e cartas da semana e do mês)
  o jogo entrega sozinho;
- **quests da Jornada** ("Alcance o nível 75"…), só quando há alguma pronta;
- **metas de captura e de derrota** por espécie (as bolas que o jogo dá aos 25, 100, 500… de cada
  Pokémon);
- **Fazenda e Mina** (17/12/2026): o "pegar tudo" de cada uma — o mesmo pedido do botão do jogo — e,
  se houver, os achados raros. Elas guardam até 12 horas de produção, então o padrão é 09:00 e 21:00;
  só pega, nunca melhora, evolui, troca de trabalhador nem acelera (isso gasta);
- **missões da guilda** (17/12/2026): as que o jogo marca como prontas (10.000 derrotas e 500
  capturas no dia, contribuição, andares de dungeon na semana…), pelo "Resgatar todas" do jogo. Sem
  guilda, não faz nada. Doar e comprar na loja da guilda gastam e ficam de fora; padrão 15:00 e 23:00;
- **Passe de Batalha e missões de PvP** (22/12/2026): o "Resgatar tudo" de cada passe ativo e das
  missões de PvP prontas. Não ativa o Premium; jogar é na ferramenta PvP ranqueada;
- **ovos da Creche** (22/12/2026): recolhe os prontos e **trava o filhote** na hora, para a Venda
  rápida e os Shards não o levarem. Se não conseguir travar, avisa. Não acelera; cruzar é na ferramenta
  Cruzamento;
- **Jornada de 7 dias** (22/12/2026): o presente do dia, só para conta nova;
- **tickets de voto** (22/12/2026): gasta-os na roleta, que é a única coisa para que servem, até 20
  por rodada. Votar continua com você;
- **pacotes de cartas** (22/12/2026): abre só os presos à conta, até 20 por rodada. Uma pilha com
  algum pacote que se possa vender não é tocada;
- **raid do World Boss**: entra quando abre e, quando ela termina, volta para a caçada de onde saiu
  (22/12/2026). O jogo deixa o treinador parado na arena; a volta sai em até um minuto. Se você já
  estiver caçando, não mexe;
- **aviso do Arquipélago Laranja** (18/12/2026): só avisa, não entra. Um cartão laranja aparece no
  alto da tela, e fica até você fechar, quando o evento abre (sexta a domingo) e quando a guilda abre
  a expedição da semana. Ele diz as tentativas que sobram e quantos tickets você tem, porque largar
  a expedição gasta um (a Vendedora e a Loja de Fragmentos vendem). Cada situação avisa uma vez por
  semana. O painel mostra o estado de agora: "o jogo ainda não abriu o evento", fora dos dias, já na
  expedição etc. Lê de 5 em 5 minutos, e na hora quando o servidor avisa que algo mudou. Entrar,
  largar, emprestar Pokémon e a loja do Arquipélago ficam no jogo.

O presente e a raid são conferidos a cada minuto. **Tarefas diárias, semanais, mensais, "Jornada e
metas", "Fazenda e Mina" e "Missões da guilda" e os cinco de 22/12/2026** têm cada uma a sua agenda (17/12/2026): as janelas de horário que você quiser, separadas por
vírgula — `10:00-10:10, 15:00-15:10, 23:00-23:10` — e os dias, pelo mesmo calendário da Loja e da
Venda: todo dia, dias da semana (`dom` = uma vez por semana), dias do mês (`último` = uma vez por
mês) ou "última sexta". O resgate acontece uma vez dentro de cada janela, num instante sorteado
nela, e o painel mostra quando é o próximo. Os padrões caem antes de cada virada medida no jogo: as
diárias às 10h, 15h e 23h; as semanais no domingo às 23h (a semana vira na segunda); as mensais no
último dia do mês às 23h; Jornada e metas às 10h e 23h. "Resgatar tudo agora" resgata na hora o que
estiver ligado, sem gastar as janelas.

Fazer as tarefas fica com a ferramenta **Tarefas**, abaixo; o Eventos só resgata.

### Tarefas

Faz as tarefas diárias, semanais e mensais (e as missões de contribuição da guilda) que não pedem
equipe, num horário próprio (padrão 14:00 e 22:00, antes do resgate das 23h). Cada parte tem a sua
caixa:

- **Forja** — a Stone elemental do Ferreiro, que gasta 10 Fragmentos de Pedra (os da Mina) e
  nenhum dólar; forja o que falta da tarefa de "criar itens" mais atrasada. A forja **falha** (30%
  de acerto no nível 1 do Ferreiro, sobe com o nível), e a falha gasta os Fragmentos sem contar para
  a tarefa: por isso há "Forjas por rodada, no máximo" (padrão 10, ou 100 Fragmentos). "Guardar
  Fragmentos" deixa um tanto de lado.
- **Shards** — transforma em Shard o que falta da tarefa, **só comum repetido**: nunca shiny,
  travado, inicial, Ditto, quem está na equipe ou num time guardado, raro para cima, e o melhor de
  cada espécie sempre fica. No máximo 10 por rodada. Não se desfaz.
- **Giros de Despertar** — o "refinar Shard" do jogo: gira o Shard mais baixo, comendo um igual (ou o segundo mais
  baixo come o primeiro); um Shard perto do teto da raridade o jogo recusa girar. Não
  mexe em Pokémon e não gasta dólar. A tarefa conta pedidos, então é um giro por pedido.
- **Safari** — com ticket (vem aos 100 pontos do dia), abre uma corrida solo na primeira região
  aberta.
- **Doar dólar à guilda** — desligado de início. Doa a caixa escolhida ($25.000 ou $250.000) só
  enquanto houver missão de contribuição aberta e só se o saldo continuar acima de "Só doar se
  sobrar $". Diamante nunca: a ponte confere a moeda na lista do jogo antes de doar. Se uma doação
  não fizer a missão andar, a ferramenta desliga a doação e avisa.

Ficam de fora: Ginásio e Elite Four (têm ferramenta própria), PvP e Creche (idem),
PokéBomber e Tactics (partidas ao vivo contra outras pessoas),
EV Workout (pede 10 Stones do mesmo tipo) e o Mercado (não entra na extensão). "Ataque o World
Boss" anda com a caixa da raid do Eventos.

### Cassino

Compra Eevees misteriosas em lotes de até 10, até a quantidade pedida, sem passar do saldo, e
confere cada compra pelo saldo. Em 14/12/2026 o Cassino estava fechado no jogo.

### Raridades

Todos os Pokémon numa lista, com a qualidade (×1,22 a ×2,6), o IV e onde estão. Só lê.

### Arena de Defesa

Faz os **ataques grátis** do dia (5) contra o rival de menor poder ainda não enfrentado, com a equipe
ou um time do Times, e pode rodar sozinha numa janela de horário. Nunca paga: só ataca com tentativa
grátis sobrando, manda sempre `max_diamonds: 0` e `max_tickets: 0`, e não atualiza a lista de
rivais. O jogo novo exige defesa montada com 6 Pokémon e equipe de ataque de 6, sem espécie
repetida; sem isso a ferramenta diz o que falta e não tenta.

### Senha

Na tela de login aparecem dois botões: **definir** guarda o e-mail e a senha (no armazenamento da
extensão, não no da página; a senha não volta para a tela depois de guardada) e **Colar login**
preenche os dois. O jogo novo tem outros formulários com senha — trocar a senha, a verificação em
duas etapas e **excluir a conta** —, e a caixa não aparece em nenhum deles: só num formulário com
exatamente dois campos, e-mail e senha, sem senha nova nem código.

### Sem gráfico

**Alt+Shift+G** desliga o desenho do mapa e **Alt+Shift+H** liga de novo (na 1.41 era Alt+G/Alt+H,
que também são do Ginásio). O jogo novo desenha mapa, treinador e caçadas num canvas WebGL redesenhado
a cada quadro — medido, ~2.100 chamadas de desenho por segundo. Desligado, o canvas some e o jogo passa
a desenhar uma vez por segundo (~70 chamadas); caçadas, lutas e experiência continuam, porque são do
servidor. O HUD e as janelas ficam; só as animações delas andam aos saltos.

### Layout padrão

**Guardar o layout atual** fotografa onde estão as janelas do jogo (o jogo novo guarda posição e
tamanho de cada uma em `pokepixel.win.pos/size.<janela>`) e os painéis do pacote. **Arrumar tudo**
(Alt+L) põe de volta: os painéis na hora, e as janelas do jogo quando forem reabertas. Exportar e
Importar levam o layout para outra janela do LionMultInstance. Só são escritas chaves de posição com
a forma que o jogo grava; nada mais do armazenamento do jogo é lido ou levado.

### Ocultar popups

Alt+B esconde os cartões que aparecem ao passar o mouse; Alt+N mostra de novo.

Com a ferramenta ligada no menu, ela também fecha a vitrine paga **Pacotes especiais** (Apoio
Fundador, Advento de Natal…) que o jogo abre sozinho logo depois do login — como o X dela fecha, sem
comprar nada e sem depender do Alt+B. Só essa abertura automática: a janela que aparece no primeiro
minuto depois que o treinador entra. Aberta de propósito depois, pelo banner, ela fica.

### Caçadas

Atalhos para lugares de caçada. Procure pela espécie, pelo nível ou pelo nome do mapa, escolha um
time (opcional) e guarde; **Ir** monta o time e viaja. A viagem passa pelo próprio jogo, por isso o
treinador anda na tela e o topo mostra a caçada ativa, como pelo botão do jogo.

### Escada de caçadas

Escolha o aluno (ou deixe o de menor nível) e ligue. De tempos em tempos a Escada lê o nível dele,
põe-no para lutar e, se houver uma caçada mais alta que ele aguenta, troca para ela; se a de agora for
forte demais para ele, desce. Ao chegar ao nível final (100 de fábrica), desliga-se.

**Vários times** (22/12/2026): adicione à fila os times guardados no Times, na ordem que quiser. A
Escada treina o primeiro até todos os Pokémon dele chegarem ao nível final, monta o seguinte e
continua; no fim do último, desliga-se. Dentro do time luta sempre o de menor nível, porque no jogo só
o Pokémon ativo ganha a experiência (os outros só recebem parte com o Exp Share, depois da Elite 4).
Time com Pokémon que já não existe é pulado, com aviso.

Por enquanto escolhe só por nível. A escolha por tipo da 1.41 dependia de dados do jogo antigo e
volta quando os do jogo novo forem medidos.

### O que o jogo novo exige, e como a extensão lida com isso

Medido na conta do dono em 14/12/2026:

- **Um mapa tem várias espécies**, de níveis e regiões diferentes — a Pedra II tem Omanyte 35,
  Kabuto 35, Lileep 36, Onix 37, Anorith 37 e Nosepass 38 —, e o alvo dentro do mapa muda sozinho.
  A caçada atual é lida pelo mapa; a Escada nunca troca de espécie dentro do mesmo mapa.
- **A região que vale é a da espécie.** Com só Kanto aberta, o jogo aceitou Omanyte e recusou Lileep
  no mesmo mapa: "Vença a Elite 4 da região anterior para caçar nesta região.". As caçadas de
  regiões fechadas aparecem marcadas "região fechada", e a Escada não as escolhe.
- **Há um tempo mínimo entre trocas de caçada** ("Aguarde 11 s para trocar de caçada."). A extensão
  lê quantos segundos faltam, espera e tenta de novo. E não sai da caçada antes de entrar noutra: o
  jogo troca direto, e a saída também contaria para esse tempo.
- **O servidor limita cada tipo de pedido**: umas quatro ou cinco de rajada e depois ~1 por segundo,
  num limite que é partilhado com o próprio jogo. A extensão espaça os seus pedidos do mesmo tipo
  em pelo menos 1,1 s, junta leituras iguais que estão a caminho e, se ouvir "muitos pedidos",
  espera e repete.

### O que o pacote fala com o jogo

A extensão usa o cliente do próprio jogo, já ligado ao servidor, e só repassa uma lista fechada de
pedidos (`jogo-main.js`, `PERMITIDOS`). Conta, senha, e-mail, mercado entre jogadores, compras com
dinheiro de verdade, troca, correio e chat ficam de fora.

---

*Daqui para baixo, a documentação da 1.41, do jogo antigo. O código correspondente está em
`legado/`, e as bancas citadas estão em `legado/testes/`.*


Na 1.28.1, as Ilhas Lendárias respeitam a Expedição: enquanto você estiver nela, não voltam à cidade, não trocam o time e não tentam entrar nem sair de ilha; apenas esperam e verificam novamente depois. Todos os painéis que escolhem times têm um botão para reler imediatamente a lista da ferramenta Times: Ginásio, Escada, Caçadas, Rampage, Eventos/World Boss e Ilhas Lendárias.

## Ilhas Lendárias

O monitor consulta a disponibilidade real do mundo **Ilhas Lendárias**; não depende de assumir que
é fim de semana, portanto também reconhece liberações de eventos. A verificação acontece a cada dois
minutos e também pelo botão **Verificar agora**. A entrada passa pela fila comum das automações.

Você escolhe a caçada da ilha e um time salvo. Se o atalho dessa caçada já tiver outro time ligado,
o painel recusa e explica o conflito, em vez de entrar com a equipe errada. **Pausar** conserva o
estado sem trocar caçada ou time; **Desligar** encerra o monitoramento.

## Rampage automático

O painel **Rampage** observa a disponibilidade pela própria API do jogo, portanto não depende de
supor que o evento acontece exatamente de dois em dois dias. Você escolhe um time guardado em
**Times** e uma janela de horário; quando houver tentativa dentro dessa janela, a ferramenta pede a
vez na fila comum, monta a equipe e entra pelo botão normal do evento. Durante a luta, os Pokémon
atacam sozinhos e uma patrulha simples movimenta o treinador para evitar a penalidade por ficar
parado. Ao terminar, ela tenta restaurar o time e a caçada anteriores.

O painel também tem **Atacar agora** e **Parar ciclo**. A expedição nunca é interrompida, e uma
configuração inválida ou um botão indisponível faz a rotina parar sem repetir o clique que consome a
tentativa.

### Os dez últimos ataques, com o dano de cada um

Dentro do painel, **últimos ataques** guarda os dez mais recentes: data, hora, contra quem, e quanto
dano aquele ataque fez.

**O jogo não guarda o dano por ataque.** A API do Rampage dá `personal_damage` — o acumulado do dono
*naquele evento* — e `attempts_used`; não existe histórico. Então o dano de um ataque é a
**diferença entre a leitura de antes e a de depois**, e isso só se consegue medir de dentro da
própria rodada, que é onde a ferramenta já está.

Medido na conta do dono em 26/10/2026, no Articuno: `personal_damage` **0 antes do ataque e 575
depois**, `attempts_used` 0 → 1, e o HP do chefe caiu **exatamente 575** no mesmo intervalo — é o
que prova que o número é mesmo o dano daquele ataque, e não outra coisa.

Duas consequências medidas:

- **o número demora a aparecer.** Ele sobe depois de a luta fechar, não no instante do último golpe.
  Por isso a ferramenta espera o acumulado mexer, relendo o estado a cada volta, em vez de ler uma
  vez só — ler uma vez daria zero de vez em quando;
- **sem medida, fica "não medi", nunca zero.** Um zero guardado como dano seria pior do que não
  guardar nada: ficaria no histórico a dizer que o ataque não fez nada. É a mesma regra que o painel
  dos Eventos passou a seguir no mesmo dia.

O `RampageLiveArena.result` foi considerado como fonte e **não serve**: naquele evento o modo era
`cinematic_v1`, e a arena ao vivo ficou inativa do princípio ao fim, com `result` nulo.

A banca `testes/banca-rampage.html` exercita o resto fora do jogo: o teto de dez, o "não medi", o
formato dos números e o atraso do acumulado (`?lento=N` e `?nunca=1`).

As dezoito ferramentas de qualidade de vida do PokePixel num pacote só, com um menu para ligar e desligar cada uma na
janela em que você está.

**Alt+Q** abre e fecha o menu. Fechado, fica só o botão `PokePixel` no canto.
**Alt+Z** esconde todas as janelas de uma vez; **Alt+X** traz de volta as que estavam à vista.

O menu tem largura escrita e tecto, e a lista das ferramentas rola dentro dele. As duas coisas são
de uma falha medida em 05/11/2026, numa tela de 1172×830 com as dezoito registadas: ele media
**1156×880** — a largura inteira da tela e mais alto do que ela. Os nomes ficavam de um lado e as
chaves do outro, e as primeiras entradas saíam por cima da borda de cima. A largura era `auto`
entre um `right` e um `left` que o navegador resolveu pela posição estática, e não pelo conteúdo;
e dezoito ferramentas não cabem numa tela de portátil sem rolagem. `testes/banca-menu.html` mostra
o menu cheio sem o jogo por baixo, que foi a única forma de ver isto.

A roda do rato rola o menu — e isso precisou de ser escrito. Na página do jogo ela não rolava nada:
só a barra lateral, arrastada à mão. O PokePixel escuta `wheel` e chama `preventDefault`, que é
como ele dá zoom no mapa, e isso cancela a rolagem de **qualquer coisa** por baixo. Não dá para
desfazer o `preventDefault` de outro, então a rolagem passou a ser feita à mão, no núcleo e de uma
vez só: dentro de um painel nosso a roda rola o painel e não chega ao jogo (senão rolar o menu daria
zoom no mapa atrás dele); fora deles, a roda continua sendo do jogo.

| ferramenta | o que faz | atalhos |
| --- | --- | --- |
| Ocultar popups | esconde os popups que aparecem ao passar o mouse e fecha a vitrine de pacotes do login | Alt+B esconde · Alt+N mostra |
| Sem gráfico | desliga o desenho do mapa e congela a caçada; o jogo continua rodando | Alt+G desliga · Alt+H liga |
| Senha | guarda usuário e senha e os cola no login | botões na tela de login |
| Loja rápida | compra pokébolas, poções e revives sem abrir a loja, e compra sozinha por agenda até o "ter" ± margem | Alt+C esconde · Alt+V mostra |
| Venda rápida | vende pokémon pelas raridades que você marcar | Alt+D esconde · Alt+F mostra |
| Layout padrão | põe as janelas do jogo no lugar que você escolheu | Alt+J esconde · Alt+K mostra · Alt+L arruma |
| Times | guarda composições de equipe e troca para uma delas num clique | Alt+T esconde · Alt+Y mostra |
| Ginásio do dia | sai da caçada, troca o time, desafia o ginásio de hoje e volta | Alt+G esconde · Alt+H mostra |
| Caçadas | guarda atalhos para as caçadas que você usa, cada uma com o seu time | Alt+W esconde · Alt+E mostra |
| Raridades | procura na coleção por raridade, nível, IV, espécie, tipo e lugar, e espelha o filtro na mochila do jogo | Alt+A esconde · Alt+S mostra |
| Escada de caçadas | troca de caçada sozinha quando o aluno sobe de nível, e leva o derrotado à enfermeira | Alt+U esconde · Alt+I mostra |
| Ilhas Lendárias | usa uma caçada e um time escolhidos enquanto as ilhas estiverem abertas | configuração pelo menu (Alt+Q) |

As cinco primeiras são as mesmas de sempre, com as mesmas telas e as mesmas configurações — inclusive
as que você já tinha. As escolhas continuam guardadas nas mesmas chaves, então raridades, teto de nível, lote,
quantidades da loja, posições dos painéis, usuário e senha atravessam a troca sem se perder.

No menu principal há **Exportar tudo** e **Importar tudo**. O arquivo reúne as configurações das
ferramentas, mas deixa de fora **Times** e **Escada**. As composições carregam IDs de Pokémon daquela
conta e a Escada é configurada separadamente em cada janela. Os **nomes** escolhidos nas demais
ferramentas viajam normalmente — por exemplo, time do Ginásio, do Rampage e do World Boss.

## A hora do servidor, no topo do menu

O menu (Alt+Q) abre com uma linha de relógio: **a hora do servidor**, a correr ao segundo, e ao lado
a diferença para o seu próprio relógio — "3 h atrás do seu relógio", e no Verão europeu 4 h.

Ela é **lida do jogo**, não calculada a partir da sua máquina. `getGameConfig()` devolve o
`server_time` e `getDailyLogin()` devolve o fuso em que o servidor vive — medido em 27/10/2026,
`America/Sao_Paulo`. A pergunta repete-se de cinco em cinco minutos, e só enquanto o menu está
aberto: fechado, ninguém lê o relógio e um tique por segundo seria trabalho à toa.

**A viagem do pedido entra na conta.** O `server_time` chega já velho: foi carimbado algures entre o
pedido sair e a resposta voltar. Tomar o instante da chegada como o do carimbo erraria por uma
viagem inteira, sempre para o mesmo lado — por isso o que conta é o meio do intervalo.

E **sem hora não se inventa uma**: se o jogo não responder, a linha diz que está sem a hora do
servidor. O relógio da sua máquina com o rótulo "servidor" seria a pior das saídas, porque parece
certo e não é.

### Por que não há caixinha de horário de verão

Porque a máquina já sabe a resposta, e uma caixinha esquecida na posição errada é um relógio errado
o ano inteiro.

O jogo diz em que fuso vive, e o `Intl` do navegador sabe sozinho se naquele dia, naquele fuso, o
relógio estava adiantado. São Paulo nem tem horário de verão desde 2019; Portugal tem, e muda num
domingo diferente do de quase toda a gente. A diferença é calculada formatando **o mesmo instante**
nos dois fusos e subtraindo — nunca somando horas à mão. Há um teste que corre a própria função do
menu em Janeiro e em Julho e exige −3 h e −4 h: a diferença muda sozinha, nos dois lados do ano.

### Uma resposta do cache não é uma medição

O jogo guarda a resposta de `getGameConfig()`. Medido em 27/10/2026: chamada outra vez 20 segundos
depois, devolveu **o mesmo `server_time`**, em 1 ms de viagem — sem rede pelo meio —, enquanto os
pedidos de verdade levaram entre 330 e 575 ms.

Tomar esse carimbo por "agora" punha o relógio 20 segundos atrás. Com cinco minutos entre
sincronias, foi assim que a primeira versão desta linha apareceu **1m41s atrasada** no jogo. O
relógio não estava parado: estava a ser corrigido para trás, de cinco em cinco minutos, por uma
resposta que não tinha saído de casa.

Agora uma resposta só conta como medição se trouxer **um carimbo diferente do anterior** e tiver
**viajado** — as duas coisas, porque um carimbo repetido nunca é novo e uma resposta instantânea
nunca veio do servidor. E uma medição recusada **não apaga a que já havia**: um relógio de máquina
não derrapa minutos em cinco minutos, e trocar uma medida boa por nada seria piorar.

### De brinde, um aviso que vale por si

Se o relógio da sua máquina estiver meio minuto fora do servidor, a linha diz. **Todos os horários
do pacote são marcados por esse relógio** — agendas, janelas de ginásio, o reset do dia. Meio minuto
já é muito para um reset que vira à meia-noite em ponto, e quem não for avisado vai culpar a
ferramenta.

## Os dois comandos de cada linha

Cada ferramenta tem **dois** comandos no menu, e eles não são a mesma coisa:

- **O botão do meio** mostra e esconde a janela daquela ferramenta (`à vista` / `oculta`). Nas duas
  que não têm janela — ocultar popups e sem gráfico — ele liga e desliga o efeito delas
  (`ligado` / `desligado`), que é tudo o que elas fazem.
- **A chave verde** ativa ou desativa a ferramenta inteira nesta janela. Desativada, ela nem carrega.

O que você escolher no botão do meio **atravessa o F5**: a janela que você mandou sumir continua
sumida na próxima carga, e os atalhos de cada ferramenta (Alt+C, Alt+D…) gravam do mesmo jeito.

O **×** do canto de cada janela é o mesmo comando: ele esconde a ferramenta de verdade, fica
gravado, e o menu passa a mostrá-la como `oculta`. Antes ele só apagava o painel da tela — na carga
seguinte a janela voltava sozinha, e enquanto isso o menu continuava dizendo que ela estava à
vista.

Quando uma ferramenta ainda não se anunciou — porque está desativada, ou porque não carregou — o
botão do meio mostra `—` e fica apagado, em vez de prometer uma ação que não aconteceria.

## Alt+Z e Alt+X: limpar a tela inteira

**Alt+Z** esconde todas as janelas do pacote de uma vez. **Alt+X** traz de volta.

O **Alt+X também restaura o chat do jogo**, porque o PokePixel só cria o botão **Votar** enquanto o
chat está aberto. Mesmo sem um Alt+Z anterior, apertar Alt+X reabre o chat minimizado e o próprio
jogo recoloca o botão de voto.

O **Alt+Z minimiza o chat novamente**, usando o botão do próprio jogo; assim, o botão Votar também
some e não fica solto por cima da tela limpa.

São dois, e não um que alterna — a mesma regra de cada ferramenta aqui, pelo mesmo motivo: com um
atalho só nunca se sabe em que estado se está sem olhar, e quem aperta duas vezes volta ao começo.
Apertar o mesmo de novo não desfaz nada.

Isso é mais que gosto neste par. Com tudo já escondido, um segundo Alt+Z refaria a lista do que
estava à vista — que a essa altura é vazia — e o Alt+X seguinte não teria o que trazer de volta. Por
isso o segundo Alt+Z simplesmente não faz nada.

**O que volta é o que estava.** A ferramenta que você já tinha escondido continua escondida: a lista
do que estava à vista fica guardada, e é por ela que a volta se faz. Sem isso, o atalho seria uma
armadilha — um Alt+Z para dar uma olhada no jogo e, na volta, quatro janelas que você não queria.

**As duas ferramentas de efeito não entram.** "Ocultar popups" e "Sem gráfico" não têm janela
nenhuma na tela; o botão delas liga e desliga o que fazem com a página. Apagá-las aqui não limparia
nada — mudaria o comportamento do jogo, que não é o que os atalhos prometem.

**A caixa da senha fica.** Ela só aparece onde há senha para digitar — a tela em que o jogo nem
começou e não há vista nenhuma a desimpedir. Um Alt+Z dado por engano ali escondia justamente o
botão de entrar, e só o menu do pacote o trazia de volta. Agora ela some apenas pelo que você
aponta: o botão de esconder dela, no menu.

**A abinha `PokePixel` fica.** Ela é o menu geral do pacote, não uma das janelas que atrapalham a
vista do jogo — o que estorva são os painéis das ferramentas. Deixá-la à vista mantém o caminho de
volta a um clique, para quem não lembrar do Alt+X. Alt+Q também continua abrindo o menu.

O estado atravessa o F5, como todo o resto do pacote. Medido em `testes/banca-sumico.html`, que
recarrega a página de verdade no meio do caminho.

## Mover o menu

Arraste pelo **⠿**. Minimizado, o botão `PokePixel` também se arrasta: puxe direto por ele. Andou
mais que alguns pixels, é arrasto e o menu não abre; foi um toque parado, o menu abre. Os dois
dividem o mesmo canto, então mover um leva o outro.

### Rearranjar as views não espalha as janelinhas

O que fica guardado não é "a 1764 pixels da esquerda": é **a distância até a borda mais próxima** —
16px da direita, 120px de baixo. Toda janelinha do pacote (o menu, o botão `Arrumar`, a venda e a
loja) é recolocada por essa medida sempre que a janela muda de tamanho.

Isso resolve duas coisas de uma vez. Num quadrante pequeno nada mais desaparece para fora da tela,
nem fica preso num `430px` do topo que simplesmente não existe numa janela de 290px de altura. E
voltar à tela inteira devolve cada janelinha **exatamente** ao lugar de onde ela saiu — recortar
pela borda, como era antes, é definitivo: encolhia uma vez e a posição original estava perdida.

Quem estava escondido não tem medidas para recolocar; por isso a conta é refeita no instante em que
a janelinha reaparece, e não enquanto ela está invisível.

## Ativar e desativar

A chave verde vale **para esta janela**, como antes valia escolher quais extensões carregar nela.

- **Ligar** acontece na hora.
- **Desligar** vale a partir da próxima carga da página, e o menu oferece um `recarregar agora`.
  Não é preguiça: as ferramentas montam interface, prendem atalhos e deixam relógios rodando.
  Desfazer tudo isso na ordem certa seria uma segunda implementação de cada uma — e é exatamente
  aí que nasceriam os bugs. Recarregar faz isso de graça e sem engano.

Quem nunca mexeu no menu fica com as sete ligadas.

## A caixa de confirmação

Quando você deixa marcado "Confirmar sozinho", a extensão clica em **Vender** na caixa que o jogo
abre. Até a venda rápida 1.2.2 ela não clicava: procurava a caixa no lugar errado — este código foi
escrito sem nunca ter visto uma de perto —, não a reconhecia e ficava esperando uma lista que
nunca encolhia. Agora é a caixa de verdade: "Confirmar venda", com os botões Vender e Cancelar.

## Épica, lendária e mítica não se vendem

As três raridades do topo aparecem na lista da venda rápida sempre desmarcadas e **sem poder ser
marcadas**. Sumir com as linhas faria parecer que o jogo deixou de ter essas raridades, em vez de a
extensão ter deixado de vendê-las.

A trava não é a caixa desmarcada: ela está na leitura da escolha. Uma marcação guardada por uma
versão anterior, ou escrita na chave por fora, é descartada antes de chegar ao filtro da loja — e o
filtro do jogo é explicitamente **desligado** nessas três a cada venda. É o único jeito de a trava
não depender de a tela estar certa.

## Vender itens

A venda rápida tem um **"Vender itens também"**, desmarcado de fábrica. Ligado, depois de vender os
pokémon ela troca para a aba "Vender itens" e usa o **"Selecionar todos" do próprio jogo** — quem
decide o que é vendável é ele, que já deixa de fora o que está vinculado à loja. Fazer a nossa
própria lista seria inventar uma segunda regra, que discordaria da dele no dia em que ele mudar.

Entre a venda dos pokémon e a dos itens há uma pausa de **4 a 12 segundos, sorteada a cada vez**.
São duas vendas seguidas na mesma loja, e emendar uma na outra em meio segundo não se parece com
ninguém clicando — além de não dar tempo de a tela da primeira assentar. O contador aparece no
painel (`itens em 7s...`) e o **Parar** vale durante a espera, não só depois dela.

Fica desmarcado por padrão porque "todos" é mesmo todos: na conta onde isto foi medido, eram **110
tipos por 3,4 milhões** num clique. Ligar isso é uma decisão, não um padrão que se herda sem querer.

## Layout padrão

Um botão **Arrumar tudo** (ou **Alt+L**) e a tela inteira volta para o lugar: as janelas do jogo —
Caçadas, Inventário, Loja do Mark, o que estiver aberto — mais os HUDs de equipe, chat, ações
rápidas e a barra de ferramentas, **e também as janelinhas deste pacote**: Times, Ginásio, Caçadas,
Raridades, Venda, Compra e o próprio menu.

O caminho é o mesmo que você faria à mão: arrume tudo como quiser uma vez, clique em **Salvar
layout atual**, e daí em diante é um botão. O que está salvo aparece no painel: quantas peças, de
que dia, e de que tamanho de tela.

Como funciona por dentro: o jogo posiciona cada janela escrevendo `inset`, `width` e `height` no
próprio elemento, e aceita que outro código escreva por cima — a janela vai para lá e fica, inclusive
quando é fechada e reaberta, porque o jogo reaproveita o mesmo elemento. Nada é pedido ao servidor e
nada é feito com cliques simulados.

### As janelinhas do pacote entram junto

Cada ferramenta daqui guarda o canto dela numa chave própria, todas no mesmo formato e com o mesmo
padrão de nome. É por isso que arrumá-las não exigiu uma linha em nenhuma das dez: o layout lê e
escreve essas chaves, e no fim dispara um `resize` — que é o aviso que todas elas já escutavam para
não ficar penduradas para fora quando a janela muda de tamanho. **Não precisa de F5.**

Isso vale só no clique (ou no Alt+L) e na troca de layout. O *arrumar automático*, que roda a cada
janela do jogo que abre e a cada vez que a tela muda de tamanho, não toca nos cantos do pacote: ali
ele brigaria com você arrastando um painel naquele instante, e o `resize` do fim sairia de dentro do
próprio tratador de `resize` — laço.

**A caixa de senha fica de fora.** Ela guarda a posição em `chrome.storage.local`, que é outro
armazenamento, assíncrono, e não aparece no `localStorage` onde o layout lê.

### Levar a arrumação para outra janela, em arquivo

Além do texto para copiar e colar, que continua ali e serve bem entre duas janelas abertas ao mesmo
tempo, há **Exportar** e **Importar** — os mesmos botões da venda e da compra, vindos do
`config.js`. O arquivo é para o resto: guardar a arrumação boa antes de mexer, e levá-la para uma
janela que ainda não existe.

O que chega de um arquivo é conferido duas vezes: **o nome da chave** tem de bater com o padrão das
nossas, e **o valor** tem de ser um canto que o núcleo reconheça. Um JSON montado à mão não vira
chave arbitrária no armazenamento do jogo. A mesma conferência passou a valer para as chaves do
próprio jogo, que até aqui eram escritas de volta sem olhar.

### Minimizado, só o botão

O **–** do cabeçalho encolhe o painel até sobrar o que se usa o tempo todo: um botão **Arrumar**,
com um **⤢** ao lado para abrir o painel de volta. A bolha e o painel dividem o mesmo canto —
arrastar um leva o outro —, e arrastar a bolha não dispara o botão: andou menos de 4px é clique,
mais que isso é arrasto.

Minimizado não é escondido. Quem some com a ferramenta é a chave no menu do PokePixel (ou **Alt+J**),
e aí a bolha vai junto; **Alt+K** traz de volta. São **Alt+J** e **Alt+K**, e não o par vizinho das
outras ferramentas, porque **Alt+Z** e **Alt+X** são do caderno de anotações, que roda em qualquer
site: com as duas extensões na mesma janela, uma tecla comandava as duas. Com o painel fora de vista o resultado de cada
arrumada aparece no título da bolha, para onde o mouse já está indo.

### Arrumar ao abrir cada janela

Marcado de fábrica. É o que torna o layout *padrão* de verdade: a janela já nasce no lugar, sem
ninguém clicar em nada. Arrastar uma janela à mão continua valendo — o que já foi arrumado com o
layout atual nesta tela não é mexido de novo, senão o seu arrasto seria desfeito meio segundo depois.

### A mesma tela em janelas de tamanhos diferentes

Cada janela do LionMultInstance é uma tela de tamanho diferente, e um layout em pixels tirado da tela
inteira não cabe num quadrante. Por isso o que fica guardado é o layout **junto com a tela em que foi
tirado**, e ao aplicar tudo é reescalado na mesma proporção, preso ao que cabe. Quem preferir os
pixels crus desmarca **Ajustar ao tamanho desta janela**.

Para levar o layout de uma janela do LMI para outra, abra **Levar para outra janela**: o texto do
layout está ali, pronto para copiar e colar do outro lado. Não há sincronização automática, e isso
não é esquecimento: cada janela do LMI é um perfil com armazenamento próprio, então uma extensão não
alcança as outras. Copiar e colar é o único caminho que não promete o que não existe.

### A aparência do jogo

**Incluir a aparência do jogo** vem desmarcado. Ligado, entram no layout as preferências do próprio
jogo — escala, tamanho de texto, opacidade das janelas, tema, posição da barra — e as posições
iniciais que ele guarda. Elas são lidas por ele na carga da página, então valem a partir do próximo
F5; o painel oferece um `recarregar agora`.

### Janela fechada não é arrumada

Janela fechada continua no DOM, invisível, medindo zero. Arrumar uma dessas seria guardar um tamanho
nulo e mandá-la para um canto qualquer da próxima vez que ela abrisse — então só o que está na tela
entra no layout e só o que está na tela é movido. É a mesma lição do `✕` da janela já fechada, logo
abaixo.

## Esperar o que o jogo ainda não desenhou

Três correções da 1.1.1 são a mesma lição, medida no jogo:

- A janela da loja entra no DOM em ~25 ms, mas as abas só em ~310 ms. Procurar a aba uma vez, assim
  que a janela existe, não achava nada — e a compra parava com "a loja nao esta na aba de comprar
  itens", com a loja aberta na frente.
- Marcar a lista inteira de itens não termina num tempo fixo. O sinal de que acabou é o botão do
  jogo virar "Vender N tipo(s) por X" — é ele que a extensão espera, não um relógio.
- A mochila reabre na última categoria usada, e cada categoria esconde o resto. Lida em
  "Pokébolas", ela parece não ter poção nenhuma. Agora a extensão põe a aba **Todos** antes de ler,
  e não lê se não conseguir.

## Times: por que o UUID, e não o nome

Cada Pokémon tem um `data-creature-id` que aparece igual no inventário e no HUD da equipe. É ele que
o time guardado usa — e não o nome.

O motivo é concreto: na conta onde isto foi levantado havia **dois Tyranitar**, um Nv.203 no time e
um Nv.151 na mochila. Guardar por nome teria trocado um pelo outro na primeira aplicação, e o time
"certo" voltaria com o Pokémon errado dentro.

### Quem está na equipe é o servidor que diz

Não o HUD, e não o inventário. **Medido na conta do dono em 26/10/2026, com as três fontes lado a
lado**, logo depois de uma remoção:

| fonte | o que dizia |
| --- | --- |
| `Api.getTeam()` | Gyarados, Dragonite, Gengar |
| inventário | Gyarados, Dragonite, Gengar |
| HUD | Gyarados, Dragonite, Gengar **e Alakazam** |

O Alakazam ficou no HUD durante minutos. Não era atraso: ele não se acertava sozinho.

O inventário também não serve, e por um motivo diferente e já pago caro — ele pinta a grade em
etapas, as células entram antes da classe `is-equipped`, e a mochila reabre na última categoria
usada. Foi por isso que a ferramenta tinha passado a ler o HUD. Mas o outro lado do mesmo problema
ficou por tratar: **cada um dos dois mente num momento diferente.** O inventário mente na abertura;
o HUD mente *depois de uma ação* — que é precisamente quando esta ferramenta pergunta.

Daí os quatro sintomas do mesmo dia, todos com uma raiz só:

- *"o cartão de X não tem Desequipar"* — o HUD dizia que X estava na equipe; o cartão, que vem do
  estado verdadeiro, oferecia Equipar;
- *"o jogo não tirou X depois de 8 s"* — o jogo tinha tirado; o HUD é que não mudou;
- *"não consegui tornar X ativo"* — a confirmação da liderança também era lida do HUD;
- *"os Times disseram que montaram X, mas a equipe na tela não é nenhum time guardado"* — a porta
  `qual`, que a Escada usa para saber em que ponto da fila está, lia o HUD com o fantasma dentro.

Agora a composição e a liderança vêm de `Api.getTeam()`, pela ponte `times-main.js`, e o HUD fica
para o que ele faz bem: dar nome e nível a quem a lista nomeia. Três detalhes que não são opcionais:

- **a espera por uma ação pergunta ao servidor**, com meio segundo entre perguntas — a 60 ms, os 8 s
  do `alternar` seriam mais de cem pedidos por troca;
- **a equipe é lida antes de qualquer conta sobre ela.** Os leitores síncronos servem uma cópia da
  última leitura, e uma cópia vazia tornaria "não há nada a fazer" indistinguível de "ainda não
  perguntei" — o `A equipe já é essa` sairia com a equipe errada na tela;
- **a porta `qual` continua síncrona**, de propósito: a Escada chama-a de dentro de um
  `timeSeguinte` síncrono, e torná-la assíncrona arrastaria o `await` por toda a cadeia de chamadas
  dela. Ela serve a resposta do servidor quando há uma, e o HUD só enquanto não há. A divisão vale
  porque o HUD mente *depois de uma ação*: os dois lugares em que a Escada pergunta depois de uma
  ação perguntam logo após um `usar`, que acaba de ler o servidor; o terceiro pergunta no arranque,
  sem ação nenhuma antes, que é exatamente o caso em que o HUD não mente.

E um defeito que veio de carona, igual ao que o Rampage tinha no mesmo dia: o ajudante de espera
`ate` não aguardava a condição. **Uma condição assíncrona devolve uma Promise, e uma Promise é
sempre verdadeira** — sem o `await`, toda espera por algo que se pergunta ao jogo se dava por
cumprida na primeira volta.

### O zero que dizia que a ponte não existia

A 1.30.2 saiu com a fonte trocada e **não funcionava**: a montagem parava no primeiro Pokémon,
dizendo "o jogo não tirou Gyarados depois de 8 s" — e o jogo tinha tirado o Gyarados.

O `ate` deste arquivo devolve **quanto tempo demorou**, para a falha poder dizer "esperei 6 s e nada
mudou". Mas o `pontePronta` foi escrito como se ele devolvesse `true`:

```js
if (!(await pontePronta())) return { erro: 'a ponte com o jogo não carregou…' };
```

A marca da ponte já está no DOM quando se pergunta. A primeira volta acerta, o tempo decorrido é
**`0`**, e `0` é falso em JavaScript: a ponte dava-se por ausente, a releitura da equipe devolvia
erro, e a confirmação nunca via a remoção que tinha acontecido. Intermitente, porque dependia de o
relógio virar um milissegundo entre duas leituras — numa corrida falhou logo no primeiro passo,
noutra só no terceiro.

O padrão veio dos Eventos e do Rampage, onde o ajudante igual devolve **o valor encontrado**. Dos
quatro arquivos com ponte, só este devolve o tempo. Por isso ficam três coisas:

- o contrato está escrito no comentário do próprio `ate`, com o aviso para quem trouxer código de lá;
- um guarda varre **todas** as chamadas de `ate` e `esperarEquipe` e reprova qualquer uma cujo
  resultado não seja comparado com `null` — não só a que falhou;
- **uma ponte partida deixou de se disfarçar de "o jogo não fez".** São duas falhas diferentes, com
  consertos diferentes, e durante uma hora vestiram a mesma mensagem, o que mandou procurar o
  defeito no lado errado. Agora o aviso de prazo esgotado acrescenta `— na verdade não consegui ler
  a equipe: <motivo>` quando a culpa foi da leitura.

Medido na conta do dono depois do conserto: "Gym Kanto" montado em 18 s (três colocações, ordem de
batalha e troca de líder) e "Hunt" em 23 s — esta a troca completa, seis saindo e seis entrando.

### Por que 15 s, e não os 8 s de antes

Os 8 s vinham de uma medição antiga — tirar levou 1444 ms, pôr levou 953 ms — e pareciam folgados.
Nas duas montagens acima, já com tudo consertado, **um passo levou cerca de 6 s**: dois segundos de
margem.

E os dois preços não são do mesmo tamanho. Esperar a mais custa segundos, numa falha que ia falhar
de qualquer maneira. Desistir cedo custa uma equipe a meio **e o aviso errado** — "o jogo não tirou
X" sobre um X que o jogo tirou, que é exatamente a mensagem que mandou procurar o defeito no lado
errado durante uma hora. Por isso o prazo subiu para 15 s nos dois lugares onde ele é um veredito:
a confirmação da troca e a confirmação final da liderança.

**Os 6 s do atalho da liderança ficaram 6 s**, e isso é decisão, não esquecimento. Ali não se
desiste: falhando o clique no HUD, cai-se no painel de equipe e tenta-se pela outra porta. É
orçamento do atalho, não veredito — esticá-lo só atrasaria a reserva.

### As três regras do jogo que mandam na ordem das operações

Medidas no jogo, não supostas:

- **O Pokémon ativo não pode ser removido.** O botão vem desabilitado dizendo "Escolha outro Pokémon
  para poder remover este". Por isso a liderança passa para alguém que fica **antes** de qualquer
  remoção.
- **A equipe trava em 6.** Logo remover vem antes de colocar; ao contrário, a primeira adição
  falharia calada.
- **Espécie não se repete.** Se o jogo recusar uma adição, a ferramenta diz qual Pokémon não entrou
  em vez de seguir como se tivesse entrado.

### A troca completa, seis por seis

É o caso que parece simples e não é. O jogo não deixa remover o Pokémon ativo, e a equipe trava em
seis. Com os seis saindo e seis entrando:

1. ninguém do time novo está na equipe ainda, então não há para quem passar a liderança;
2. saem os cinco que não são o ativo, e a equipe fica com um só;
3. entram cinco dos novos — a equipe volta a seis e **o sexto não cabe**;
4. agora há alguém do time novo lá dentro: ele assume a liderança;
5. o ativo antigo finalmente pode sair, e o sexto entra.

Era o passo 4 que faltava quando a troca parava com "o último não entra".

Essa decisão mora numa função pura, `planoDeTroca`, separada do resto justamente para poder ser
conferida fora do navegador:

```
node --test testes/*.test.mjs   # a decisão da troca
npx eslint .                    # variável sem definição, e afins
```

A segunda linha existe por um motivo concreto. `node --check` só olha a sintaxe: um `liderAgora()`
que ficou sem definição depois de uma reescrita passa por ele sem queixa e só aparece quando alguém
clica no botão — aconteceu, em cima de uma equipe de verdade. `no-undef` pega isso antes. Os testes checam que o plano termina
com a equipe certa e, mais importante, que **cada passo é legal no instante em que acontece** — uma
varredura de 200 combinações sorteadas confirma que nenhum plano remove o ativo nem passa de seis.

### O plano é refeito a cada passo

A ferramenta calcula o plano, executa só o **primeiro** passo, e recalcula. Seguir um plano inteiro
de ponta a ponta seria mais curto, mas qualquer diferença entre o que a ferramenta imagina e o que
o jogo fez se acumularia até o fim da fila. Recalculando contra o HUD a cada passo, um passo que não
saiu como esperado é simplesmente refeito com o estado real.

### Equipar e desequipar são ações escritas, não um duplo clique

O botão direito sobre o Pokémon abre um cartão com a ação por extenso: **Equipar** em quem está
fora, **Desequipar** em quem está dentro. É esse cartão que a ferramenta usa.

A primeira versão usava duplo clique, e ele tinha dois defeitos no mesmo lugar:

- **No Ditto faz outra coisa.** Abre o menu de transformação em vez de equipar. A conta usada no
  levantamento não tinha Ditto, então esse caminho nunca apareceu — foi preciso o usuário relatar.
- **Ele alterna.** Não existe "põe" nem "tira": existe "inverte".

Pedir "equipar" não pode tirar ninguém. A ambiguidade não foi contornada com cuidado: ela deixou de
existir. Se a ação esperada não estiver no cartão, nada acontece e o erro **diz quais ações havia
ali** — é assim que um caso especial novo se anuncia em vez de virar um "não funcionou".

Um detalhe que custou atenção: o cartão traz `data-element`, **nunca o `data-creature-id`**. Com
dois cartões abertos não há como saber em qual se clica, e numa conta com dois Tyranitar o erro
seria invisível. Por isso todos são fechados antes, e confere-se que ficou exatamente um.

### Quem manda é o HUD, não o inventário

Mesmo com a ação explícita, continua valendo: uma leitura errada do estado é cara.

Foi o que aconteceu numa prova real — um Pokémon que estava na equipe foi lido como fora, e o
"colocar" tirou ele. A causa é conhecida deste repositório: a mochila pinta em etapas e reabre na
última categoria usada, exatamente a lição que a loja rápida já tinha aprendido.

Agora quem responde "quem está na equipe" é o HUD, que está sempre no DOM, não tem abas e não
filtra. O inventário continua sendo onde se clica — só deixou de ser onde se decide. E, no instante
de cada clique, o estado é conferido de novo: se já está como se quer, não se toca.

### Os tempos, e por que esperar não é opcional

Tirar do time levou ~1.440 ms e colocar ~950 ms: as duas operações vão ao servidor. Abrir o painel
de equipe levou ~1.080 ms. Já mover uma posição na ordem leva menos de 10 ms, porque é local — mas
persiste, confirmado com F5.

Cada passo espera o jogo confirmar antes do seguinte. Isso não é cautela decorativa: durante o
levantamento, uma sequência rápida de cliques derrubou a página inteira com
`Cannot read properties of null`. Nenhum passo da ferramenta é disparado às cegas.

### A ordem do HUD não é a ordem de batalha

São duas listas diferentes. Mover no painel de equipe não mexe no HUD, e recolocar um Pokémon o
devolve ao fim da lista do HUD — mas isso é desenho local, some no F5. A ordem que vale é a do
painel, e é ela que o time guarda e restaura, com os botões `←` e `→`.

### A troca inteira leva de 20 a 30 segundos

O prazo é sorteado a cada uso, e o espaçamento entre os passos sai dele: a cada passo divide-se o
tempo que resta pelos passos que faltam, com um desvio sorteado para a cadência não sair de
metrônomo. Duas trocas iguais nunca duram o mesmo.

São duas razões na mesma medida. Uma rajada de cliques em milissegundos não se parece com ninguém
jogando. E foi exatamente uma sequência sem respiro que derrubou a página numa prova real.

Como o espaçamento é calculado e não cravado, ele se adapta: o jogo leva perto de 1,2 s por troca,
e se ele estiver lento as pausas encolhem sozinhas em vez de a operação estourar o prazo.

Durante a troca o painel mostra a contagem e uma barra — *"faltam ~18 s"*. O número sai do mesmo
orçamento que espaça os passos, e não de um prazo inventado para a tela.

Mas é uma **previsão, não uma promessa**: o orçamento manda nas pausas, não no jogo. Se o servidor
demorar, o tempo acaba com a troca ainda andando, e aí o texto passa a *"terminando…"* em vez de
contar para baixo de zero.

No fim o painel diz, em verde: **`Pronto! "gym" montado em 24 s.`** O relógio para antes desse
anúncio, e não só na limpeza do `finally` — entre o fim da troca e o fim da limpeza há até um
segundo, e durante ele a tela mostrava "Pronto" com a barra ainda correndo ao lado.

### Editar um time guardado

Dois caminhos, os dois na própria linha do time:

**Regravar com a equipe da tela** — o `↻`. Monte a equipe como quer no jogo e clique: aquele time
passa a ser esta equipe, sem digitar o nome outra vez. São **dois cliques** (o botão vira `?` e
espera 5 s pelo segundo), porque isto grava por cima de um time inteiro e um toque errado não pode
apagar nada. O time regravado fica **onde estava** na lista, em vez de saltar para o fim.

**Renomear** — clique no nome. Ele vira uma caixa de texto ali mesmo: Enter grava, Escape desiste,
e clicar fora grava também (quem escreveu quer o que escreveu). Dois times com o mesmo nome são
recusados — seriam indistinguíveis, e o `usar` pegaria o primeiro.

O **Ginásio guarda os times pelo nome**, porque nome é tudo o que há — não existe id de time no
jogo. Renomear aqui partiria a escolha dele em silêncio, e só se descobriria no meio de uma corrida.
Por isso o Times avisa pela porta `PPX.gym`, do mesmo jeito que o Ginásio pergunta os nomes pela
porta `PPX.times`: a escolha guardada e a lista na tela seguem o nome novo sozinhas.

### Modo compacto

O botão `–` no cabeçalho deixa só o **nome do time e o `Usar`**. Somem o campo de salvar, a lista de
quem está em cada time e o `×` de esquecer.

No modo cheio, as setas **↑** e **↓** mudam a ordem dos times guardados. Só a posição muda: nome,
Pokémon, líder e ordem de batalha permanecem iguais.

Trocar de equipe é o que se faz todo dia; guardar um time novo, quase nunca. Com a lista cheia, o
painel ocupava um pedaço da tela do jogo sobretudo para mostrar o que já se sabe de cor. A escolha
fica guardada, porque quem prefere um modo prefere sempre.

E o painel fica **menor**, não apenas mais vazio: medido na banca, 260×320 no modo cheio e 186×207
retraído. Tirar as informações e manter o tamanho deixaria a largura e a altura do modo cheio
sobrando em volta de uma lista de três linhas curtas.

São dois painéis diferentes, então cada modo guarda o seu tamanho. Um valor só serviria mal aos dois
e deixaria a alternância presa ao maior: arraste a alça no compacto e o modo cheio não muda.

O formato antigo, de quando havia um tamanho só, continua valendo como o tamanho do modo cheio — que
é o que ele sempre foi.

### Encolher a janela não apaga o tamanho escolhido

O painel se encaixa na tela de agora: no máximo 92% da largura e 88% da altura, refeito a cada
mudança da janela, e não só na próxima carga.

Isso abria um caminho silencioso para o painel esquecer o tamanho que você escolheu. A janela
encolhe → o painel é limitado ao teto da tela nova → essa mudança acorda o `ResizeObserver`, que
grava o tamanho limitado por cima do escolhido. De volta à tela grande, o painel fica pequeno para
sempre, e nenhuma peça do caminho parece errada: cada uma fez o que devia.

O observador agora compara a caixa com o último tamanho que **o código** aplicou. Se bate, a mudança
não foi da alça, e nada é gravado.

### A mochila reabre na categoria errada

Ela guarda a última categoria usada. Deixada em **Boosters**, abre em Boosters — sem uma única
célula de Pokémon na tela. A ferramenta lia essa grade vazia e anunciava que o time guardado tinha
sumido da mochila: mensagem errada sobre um problema que não existia.

Antes de ler qualquer coisa, o inventário é levado para a aba **Pokémon** (ou **Todos**, de
reserva). Trocar de aba não abre janela nenhuma, então não custa nada ao gerenciador de janelas.

É a mesma lição que a loja rápida já tinha aprendido sobre as abas dela, ignorada pela segunda vez
dentro do mesmo pacote.

### A banca: o painel sem o jogo

`testes/banca.html` sobe o painel do Times fora do PokePixel — um `PPX` de mentira, três times
semeados, nenhum jogo por baixo. Serve para olhar o desenho sem abrir a conta de ninguém.

Ela se pagou na primeira vez em que foi usada, pegando três defeitos que nenhuma verificação de
texto encontraria: um `ReferenceError` que derrubava o módulo inteiro e deixava o painel sem lista
(`const` não sobe, e `aplicarModo` chamava `recolocar` cedo demais — o `no-undef` não vê isso,
porque o nome existe), a barra do relógio visível o tempo todo apesar do `hidden`, e o vazio embaixo
da lista no modo compacto.

O que ela **não** prova: nada que dependa do DOM do jogo. É por isso que a decisão de troca mora
numa função pura, testada à parte.

```bash
python -m http.server 8777
```

Depois abra `http://localhost:8777/testes/banca.html`. Por `file://` não funciona: o navegador
recusa carregar `../times.js`.

## Ginásio do dia

Sai da caçada, troca para o time de ginásio, desafia o ginásio marcado **HOJE**, volta ao time de
caçada e reentra na mesma caçada de onde saiu. Uma região por vez — cada região tem times
diferentes. São **Kanto, Johto e Hoenn**: o Hoenn entrou em 30/10/2026, quando o jogo acrescentou
os ginásios da terceira geração. A **Elite Four fica fora da automação de combate**, mas o painel
tem um botão manual por região para marcar se cada uma já foi feita no dia. As marcas usam o mesmo
horário de reset do placar e voltam automaticamente para “não feita” no dia seguinte. No modo
minimizado, a linha **Elite 4** continua mostrando `K ✓/○`, `J ✓/○` e `H ✓/○`; os indicadores
também podem ser clicados ali.

### Um time para cada ginásio

O ginásio do dia roda, e o time que ganha ao Koga não é o que ganha à Erika — com um time só por
região, era preciso trocá-lo à mão todo dia. Debaixo de **Time do ginásio** há agora um bloco
**Time por ginásio**, fechado por omissão, com uma linha por ginásio da região. Cada linha começa
em **“usar o da região”**: quem não mexer aqui não vê diferença nenhuma, porque a região continua
a ser a rede.

O time é guardado pela **id que o jogo dá a cada ginásio** — `kanto_brock`, `johto_chuck`,
`hoenn_norman` —, lida do `data-gym-id` do hotspot. Pelo nome partia-se no primeiro acento, na
primeira tradução e no `Tate & Liza`.

**A lista de ginásios não está escrita no código.** Ela é aprendida do jogo: enquanto a janela do
Desafio dos Gyms estiver aberta — aberta por si, a ver as insígnias —, a ferramenta lê a aba que
estiver à vista e guarda os ginásios dela. Não clica em nada para isso. Uma lista escrita à mão
fica errada no dia em que o jogo acrescentar um ginásio, e fica errada **em silêncio**. Enquanto
uma região ainda não foi vista, o bloco diz que basta abrir lá a janela uma vez.

A região vem da **aba activa**, e não da que o painel mostra: quem abriu a janela pode estar a ver
outra. Guardar a lista do Hoenn debaixo de `KANTO` seria pior do que não ter lista — e foi
exactamente o engano que a primeira medição deste trabalho cometeu, porque **o jogo redesenha o
mapa inteiro ao trocar de aba** e um elemento apanhado antes da troca continua a responder com os
ginásios da aba anterior.

Para o automático poder usar isto, a corrida ganhou uma etapa: antes de montar a equipe, ela abre
o ginásio, vê qual é o de hoje, fecha a janela e só então escolhe o time. Sem isso o time era
escolhido com a janela ainda fechada, quando ninguém sabe qual é o ginásio do dia. Se a leitura
falhar, usa-se o time da região e segue-se — desistir do dia por causa de um refinamento seria
trocar o certo pelo bonito.

Renomear um time no **Times** acerta também estas escolhas, como já acertava as da região: elas
guardam o nome do time, e um renomear que não passasse por aqui deixava-as a apontar para um time
que já não existe, descoberto só no meio de uma corrida.

Medido na janela do jogo antes de mexer no código: as abas são botões de texto `KANTO`, `JOHTO` e
`HOENN`, e o mapa do Hoenn traz os mesmos sete `gym-hotspot` mais o da liga, com o mesmo
`is-active` e o mesmo rótulo `HOJE`. **Nada do que a ferramenta lê no jogo mudou** — o que faltava
era ela só conhecer duas regiões. Por isso tudo o que se repete por região passou a ser desenhado
a partir de uma lista: quando Sinnoh chegar, é uma linha, e não sete lugares com o nome escrito à
mão.

```
guardar a caçada → VOLTAR À CIDADE → time do ginásio → F5 → NPC GYM
    → aba da região → o marcado HOJE → DESAFIAR → combate → F5 → time de volta → a caçada
```

### O que só apareceu fazendo

**Não é preciso andar.** O pedido original falava em "correr para o ginásio". Não é preciso: o
"Conversar" do NPC GYM foi clicado com o NPC **fora da tela** e a janela abriu. Nenhum passo desta
ferramenta move o personagem — o que teria sido, de longe, a parte mais frágil dela.

**O F5 é obrigatório** entre trocar o time e desafiar. Sem ele o painel do ginásio continua vendo a
equipe antiga: medido, seis Pokémon no HUD e *"Pokémon equipados 1/3"* na janela, mesmo fechando e
reabrindo. Desafiar assim entregaria um ginásio reforçado por uma condição que você de facto cumpre.

**A segunda recarga é outra coisa.** O F5 acima é técnico e obrigatório; o que vem depois do
combate é precaução, pedida depois de aparecerem erros na troca de equipe ali. Faz sentido com o
que já se sabia deste ponto: a página chega ao fim da luta depois de um cinema, de uma tela de
resumo e dos banners que nascem por cima dela — é a parte mais suja da corrida. Começar a volta de
uma página limpa custa uns segundos num orçamento de dois a três minutos, e a máquina de estados
que o primeiro F5 obrigou a existir já paga o custo de atravessar uma recarga.

O resultado do combate é gravado **antes** de a página ir embora: sem isso a recarga apagaria quem
ganhou, e o placar do dia registaria uma vitória como derrota. E quem espera os anúncios nascerem
é a carga seguinte, não a etapa que recarrega — o anúncio que atrapalha é justamente o que ainda
não existe deste lado do F5.

**O combate é automático e o cronômetro é um teto.** O relógio marcava 15 minutos num combate que
durou **67 segundos**. Quem diz que acabou é o título do resumo, que já vem com "Vitória!" ou
"Derrota!" dentro — uma espera só, que entrega a resposta junto com o fim.

### A máquina de estados existe por causa do F5

A recarga leva consigo tudo o que estiver só na memória. Por isso a tarefa é guardada no
armazenamento, etapa a etapa, e a etapa seguinte é escrita **antes** da recarga — senão a página
voltaria, repetiria a etapa do F5 e recarregaria outra vez, para sempre.

Uma falha não recomeça do zero: a tarefa fica guardada na etapa em que parou, e a tentativa seguinte
continua dali. Sair da caçada duas vezes não faria sentido nenhum.

**São três tentativas, e depois para.** Antes não havia teto: um erro que não passa sozinho — o time
apagado, o ginásio já feito hoje, a conta deslogada — virava uma tentativa de dez em dez minutos,
para sempre, mexendo no jogo sem ninguém olhando. Três cobre o que de fato passa com o tempo (um
anúncio preso, a página lenta); o que não passa em três não passa em trinta.

Ao desistir, a tarefa é **descartada**, não só o relógio. Enquanto ela existisse, o painel se
consideraria em corrida: os botões ficariam travados e a agenda do dia não arrancaria. O erro fica
registrado no placar da região, para a desistência não passar despercebida a quem não estava à
frente da tela.

### Derrota não é erro

O ciclo de dez minutos vale para falhas de verdade — janela que não abriu, troca que não completou.
Numa derrota o jogo funcionou: você perdeu. Repetir queimaria a segunda entrada do dia à toa.

E falhar ao devolver o time de caçada **interrompe** o ciclo em vez de seguir: entrar na caçada com
o time de ginásio seria pior do que parar e avisar.

### O ritmo, e por que são dois

Um minuto a dois antes do ginásio; dois a três depois dele. São dois orçamentos porque são dois
momentos diferentes: antes há a pressa de quem vai lutar, depois a calma de quem já lutou.

A parte que se parece com um jogador não é a forma do clique, é o ritmo — sair da caçada, trocar
seis Pokémon e desafiar em oito segundos não se parece com ninguém, por mais fiel que seja cada
evento de rato. Ainda assim os cliques também são de gente: o ponteiro chega, hesita entre 120 e
420 ms, e o ponto de contacto não é o centro exacto do botão duas vezes seguidas.

**O tempo está entre os cliques, não antes deles.** A primeira versão repartia o orçamento por
etapas, e dentro de cada etapa os cliques saíam todos juntos: a ferramenta ficava parada um bom
bocado e depois disparava quatro cliques num segundo. Relatado assim: *"mal entrou a página de
vitória já disparou a troca de times"*. Agora quem respira é o próprio clique — cada um leva o que
resta do orçamento a dividir pelos cliques que ainda faltam na fase. Se o jogo demorar, as pausas
encolhem sozinhas; se sobrar tempo, o último clique da fase fica com ele todo. E há um chão de
1,5 s por clique, mesmo com o orçamento estourado: nunca saem dois no mesmo instante.

Medido na banca, uma corrida completa: 19 s entre abrir o NPC e escolher o ginásio, 14 s até
desafiar, 14 s até confirmar o resumo — e só depois a mochila.

Onde o clique humano não funcionar, há reserva para o `click()` simples. Isso veio de uma medição:
a sequência completa de ponteiro nos botões **da barra de cima** impedia o inventário de abrir — a
barra reage a mais de um dos eventos e abria e fechava na mesma rajada.

As pausas longas dizem na tela que são propositais (*"Esperando um pouco… 24 s"*). Sem isso a
ferramenta pareceria travada, e você clicaria no botão outra vez.

### O anúncio que nasce atrasado

O primeiro erro relatado na prática foi *"não consegui abrir a janela do ginásio"*, com o anúncio do
Discord cobrindo a tela inteira (`z-index` 18000).

O seletor de fechar sempre esteve certo. **O problema era o momento.** O anúncio nasce alguns
segundos *depois* da recarga, e a ferramenta fechava os banners antes de ele existir: encontrava a
tela limpa, seguia em frente, e o anúncio aparecia mesmo a tempo de o jogo recusar abrir a janela.

Fechar uma vez não basta. Agora espera-se a tela ficar **quieta** — três voltas seguidas sem nada a
fechar e sem nada grande por cima —, e isso acontece depois da recarga, antes de abrir o ginásio e
antes de voltar à caçada. Há ainda uma segunda tentativa de abrir o ginásio, para o anúncio que
apareça entre a limpeza e o clique.

Além dos dois botões de fechar conhecidos, há uma rede: qualquer caixa que cubra boa parte da tela
com `z-index` de modal conta como anúncio. As janelas do jogo e os painéis deste pacote ficam de
fora — o próprio painel do ginásio seria o primeiro falso positivo.

### O ginásio que ainda não foi desenhado

Segundo erro relatado na prática: *"não há ginásio marcado HOJE em KANTO"* — com o **HOJE bem
visível na tela**, na captura, e o `Desafiar agora` disponível.

A janela entra no DOM antes do conteúdo dela. É a terceira vez que esta lição aparece neste
repositório: a loja do Mark desenha as abas ~285 ms depois da janela, o inventário pinta a grade em
etapas, e aqui o mapa do desafio é uma imagem grande com os ginásios por cima. Procurar uma única
vez, no instante em que a janela existe, não acha nada.

Agora espera-se por eles, e aceitam-se as duas marcas: a classe `is-active` e o texto `HOJE` do
rótulo. São a mesma coisa no jogo, mas custa pouco não depender de uma só.

E a falha passou a **dizer o que viu**: *"em KANTO, vi 7 ginásios e nenhum marcado HOJE: Brock
Pewter | Misty Cerulean | …"*, ou *"a janela abriu mas os ginásios não chegaram a aparecer"*. Foi a
falta disso que transformou um problema de espera num mistério.

A banca cobre este caso: `testes/banca-gym.html?jogo=1` monta um jogo de mentira cujos ginásios só
aparecem **4 segundos** depois da janela, e o ciclo inteiro corre contra ele — incluindo o F5, o
combate e a leitura da vitória.

### Os dois cinemas

Medido no jogo, capturando o DOM durante uma corrida de Johto — e foi esta medição que explicou
três versões de conserto errado:

| momento | `.regional-cinema__title` | `.regional-cinema__skip` |
|---|---|---|
| antes da luta | `Desafio de ginásio` | `Entrar na arena` |
| depois dela | `Vitória!` / `Derrota!` | `Continuar` |

**São as mesmas classes.** A ferramenta procurava o elemento, achava o primeiro cinema, concluía
que a partida tinha acabado e — como *"Desafio de ginásio"* não casa com *"vitória"* — marcava
**derrota**, antes de a luta começar. Depois ia montar o time de volta. A tela de vitória chegava
sem ninguém para a confirmar.

Era isto o tempo todo. As duas correções anteriores — esperar o botão nascer, esperar ele ligar —
atacavam o botão errado, e passavam na banca porque **eu tinha construído a banca com o modelo
errado na cabeça**: um cinema só. A banca confirmava a minha suposição em vez de a testar.

Agora o resultado é reconhecido pelo **texto**, nunca pela presença do elemento, e entrar na arena
é um passo próprio, com o seu clique. A banca monta os dois cinemas, com os textos reais.

### O resumo da partida, e o botão que chega por último

Terceiro erro relatado na prática: a tela de **Vitória!** apareceu e a ferramenta foi logo trocar o
time, sem clicar em `Continuar`.

Mesma lição, quarta ocorrência: o título entra na tela antes do resto do resumo. As caixas de
duração, insígnia e drops ainda estão a ser desenhadas, e o botão de confirmar é o último a chegar.
Procurar uma única vez, no instante em que o título aparece, não encontrava nada — e seguia-se com
o resumo aberto por cima.

Esperar o botão **aparecer** não chegou. Relatado outra vez, depois dessa correção: *"a tela de
confirmação quando ganha o gym não está sendo clicada"*.

A resposta estava escrita na própria tela, mesmo por cima do botão: **"Resultado e recompensas
confirmados"**. O `Continuar` nasce **desligado** enquanto o jogo confirma o resultado. Clicar nesse
intervalo não faz nada — e a ferramenta ia-se embora convencida de que tinha clicado.

Agora espera-se que ele **ligue**, não que apareça: visível, sem `disabled`, sem `aria-disabled`,
sem `is-disabled`/`is-loading`, sem `pointer-events: none`. Até 30 s, porque o que se espera aqui
não é o desenho da tela, é a confirmação do outro lado. Aceita-se pela classe **ou** pelo texto
(`Continuar`/`Confirmar`/`OK`/`Fechar`), em `button`, `[role=button]` ou `a`.

Antes de clicar há uma pausa de 3 a 7 s — o tempo de ler o que se ganhou —, e depois até quatro
tentativas, porque o botão pode voltar a desligar-se entre o olhar e a mão. Depois disso ainda há
outra pausa antes de a mochila abrir.

E a falha diz o que viu, com a marca que importa: *"vi: Continuar (desligado)"*.

Se mesmo assim o resumo não fechar, a corrida **não** pára: parar deixaria a tarefa na etapa
`desafiar`, e a tentativa dos dez minutos desafiaria outra vez um ginásio já feito. Diz-se na tela e
segue-se.

A banca cobre os dois casos: no jogo de mentira o botão `Continuar` só nasce **2,5 s** depois do
título, e nasce **desligado** por mais 6 s.

### Horário para cada região

O formato é o mesmo da venda e da loja rápidas, por pedido: `08:00-09:00`, uma janela por vírgula,
e **uma rodada por janela**. O instante é sorteado dentro da janela inteira — começar sempre às
08:00 em ponto é o padrão mais visível que existe. Uma janela que termina antes de começar
atravessa a meia-noite (`22:00-02:00`).

Cada região tem a sua caixa, o seu interruptor e **os seus próprios times**: a região escolhida no
alto manda no que as duas listas mostram, e trocar de região não escreve por cima dos times das
outras. Sem isso, agendar várias seria agendar a mesma equipe várias vezes.

A janela é marcada como usada **antes** de a corrida começar, nunca no fim. A corrida passa por um
F5 no meio: um relógio que vivesse só na memória voltaria a disparar na mesma janela, desafiando
outra vez um ginásio já feito.

O botão e a agenda começam pelo mesmo caminho (`comecar`). O automático não pode ser um segundo
fluxo, com os seus próprios enganos.

### O sinal de cada região

Um ponto ao lado de cada linha:

| cor | o que diz |
|---|---|
| verde | venceu |
| vermelho | perdeu |
| laranja | deu erro |
| cinza | ainda não foi feito hoje |

Passar o rato diz o resto: *"KANTO: Vitória às 20:44"*, *"JOHTO: Deu erro às 20:43 — não achei o
botão Caçar"*. Com o ginásio a correr sozinho, é a única forma de saber o que aconteceu enquanto
ninguém estava a olhar — e derrota e erro ficam distinguíveis, que é a diferença entre "perdi" e
"nem cheguei a lutar".

**O placar corrige-se à mão.** Clicar no sinal (ou, minimizado, na palavra ao lado dele) roda o
que ele diz: *ainda não foi feito* → *Vitória* → *Derrota* → *ainda não foi feito*. É para o caso
que acontece de verdade: deu erro, o dono foi ver à mão e o ginásio já estava ganho — ou ele mesmo
venceu, pelo jogo, e o painel continuava a dizer que não. **"Deu erro" fica de fora da roda**:
quem marca um erro é a corrida que falhou, não a pessoa; partindo de um erro, o clique seguinte é
*Vitória*, que é justamente o caso descrito.

Marcar à mão **não manda no ginásio**: nada aqui faz uma corrida começar ou deixar de começar —
quem manda nisso é a agenda. O placar é memória, e o que se corrige é uma memória errada. Fica
escrito no texto da linha que a marca foi posta à mão, para ninguém mais tarde a ler como medida.

**A hora do reset é um campo.** Eu não sei a que horas o PokePixel reseta o ginásio do dia, e
inventar um número seria pior do que perguntar: o sinal ficaria verde depois do reset, ou cinza
antes dele. O padrão é meia-noite local; mudar o campo acerta tudo, sem versão nova.

### O botão `↻`: times novos sem recarregar a página

As duas listas de times são enchidas uma vez, quando o painel sobe. Um time guardado **depois**
disso só aparecia aqui com um F5 — e um F5 no meio de uma caçada é caro.

O `↻` no cabeçalho volta a perguntar ao Times e enche as listas outra vez. Só isso: nada no jogo
é tocado, nada é recarregado. Ele diz o que encontrou — *"Lista atualizada: Gym Hoenn."* ou
*"Lista atualizada — 4 times, nenhum novo."* —, e uma escolha já feita na tela não é desfeita se o
time continuar a existir.

Fica travado durante uma corrida, como os outros botões, e desaparece no modo minimizado.

### Minimizado: a etiqueta GYM e o placar

O botão `–` no cabeçalho recolhe o painel para uma etiqueta estreita com **GYM**, o sinal de cada
região com o resultado escrito ao lado — `Kanto  Vitória 22:24` — e a linha do próximo horário:

```
GYM                □ ×
● Kanto  Vitória 22:24  ▶
● Johto  —              ▶
● Hoenn  —              ▶
próximo: Johto hoje às 19:10
```

O que sai da frente são as listas e os campos, que é o que tapa o jogo e é uma ordem que se dá uma
vez por dia. O placar fica, e de propósito: **minimizado é justamente o estado em que o ginásio
corre sozinho**, e abrir o painel inteiro só para ver se o ponto já está verde desfazia o motivo de
o ter minimizado. A palavra fica escrita porque ninguém para o mouse em cima de um ponto de dez
pixels para saber como acabou — o `title` continua lá, com a frase inteira.

Cinza não ganha palavra nenhuma, só um traço: o ponto já diz que não foi feito, e a hora de um
ginásio que não aconteceu não existe. A mensagem do que está acontecendo *agora* continua só no
painel inteiro. A escolha de minimizar fica guardada.

### O botão `▶`: ir agora, na região daquela linha

Cada região tem o seu. O `Fazer o ginásio de hoje` vai na região que a lista mostra; o `▶` vai na
região da **própria linha**, que é o que se quer quando se está olhando para o placar e se vê que um
dos dois ainda não foi feito. A lista acompanha o clique em vez de ficar apontando para a outra —
ela manda no `Voltar para a caçada` e nos times à vista, e deixá-la para trás faria o próximo clique
agir noutro lugar.

**Ele existe também no painel minimizado**, e é esse o ponto: minimizado é o estado em que este
painel vive. Mandar abrir tudo para clicar num botão desfaz o motivo de o ter minimizado.

Enquanto algo corre, os dois ficam apagados e a linha da região em andamento diz `indo…` no lugar do
resultado. Duas corridas ao mesmo tempo não existe, e um botão que aceita o clique sem fazer nada é
pior do que um botão apagado.

Uma recusa — time não escolhido, por exemplo — **abre o painel**. A linha de estado, onde a frase
está escrita, fica escondida quando o painel está minimizado: sem isso, o clique pareceria um botão
quebrado. O caminho é o mesmo do botão de sempre, com a mesma máquina de estados: o manual e o
automático não podem ser dois fluxos, cada um com os seus próprios enganos.

### Voltar para a caçada

Um botão à parte, que leva de volta sem ginásio nenhum — útil depois de uma corrida que parou no
meio, ou de uma ida ao ginásio feita à mão. A caçada em curso é lembrada de dez em dez segundos,
porque o nome dela só existe no DOM enquanto ela corre: depois de sair, não há de onde tirá-lo.

**Ele monta o time de "Voltar com" antes de reentrar.** A primeira versão não fazia isso, e o
relato foi direto: *"cliquei em voltar para a caçada e ele não trocou meu time"*. O campo está no
painel mesmo por cima do botão — ignorá-lo era a interface prometer uma coisa e fazer outra.

Se você já estiver numa caçada, ele troca o time e para por aí: não faz sentido reentrar no que já
se está. E segue o mesmo orçamento de 2 a 3 minutos do fim de um ginásio, porque é a mesma
sequência, feita à mão.

## Raridades: a coleção inteira numa tela

Lista **todos** os seus Pokémon — mochila, depósito e time — com o número da raridade de cada um,
ordenados do mais raro para o menos raro. `Copiar a lista` leva o resultado para fora do jogo.

Os filtros são sete, e valem **todos ao mesmo tempo**: faixa de raridade, faixa de nível, soma dos
IVs, um atributo de IV à sua escolha (hp, atk, def, spa, spd ou spe), espécie ou apelido, tipo e
lugar. É `e`, e não `ou`: quem escreve "nível 1 a 20" **e** "IV total acima de 140" está à procura
de um bicho novo que valha a pena guardar, e não de duas listas somadas — com `ou`, o filtro mais
largo apagaria o mais estreito e o resultado seria sempre pior do que não filtrar. Campo vazio é
pergunta que não se fez: tratar vazio como zero apagaria a coleção no instante em que o painel
abrisse.

O IV filtra-se pelo total **e** por atributo porque são duas perguntas diferentes: "soma ≥ 140"
decide se vale a pena guardar; "spa ≥ 25" serve para um bicho específico. O seletor de tipos e a
lista de espécies nascem da sua coleção, e não dos 18 tipos e das mil espécies do jogo — uma opção
que nunca serve é uma opção a mais para ler.

### Ela também filtra dentro do jogo, e só encontra

A caixinha `espelhar na mochila do jogo` esconde, na janela do inventário aberta, os quadradinhos
que não passam no filtro. **Ela nunca age**: não vende, não liberta, não move e não clica — só
mostra e esconde, e a contagem do painel diz quantos ficaram à vista. Um quadradinho que a lista não
conhece fica visível: pode ser um Pokémon apanhado depois da última leitura, e esconder o que não se
conhece seria esconder por ignorância.

Esconder coisas do jogo obriga a saber desfazer, senão a mochila fica com buracos e parece que os
Pokémon desapareceram. O estado anterior de cada quadradinho fica guardado no próprio elemento, e
volta por três caminhos: desligando a caixinha, fechando o painel, ou o bicho voltando a passar.

E o filtro sobrevive ao jogo redesenhar a janela. **Não é zelo**: a mochila é React e refaz os
quadradinhos ao abrir, ao mudar de aba, ao vender e ao capturar — sem um observador, o filtro valeria
até ao primeiro clique seu na janela e depois deixava de valer *sem dizer nada*.

O **depósito** não é espelhado, de propósito: a janela dele pagina, e quem pagina é o jogo. Esconder
quadradinhos ali filtraria só a página à vista e pareceria completo sem ser. Para o depósito, a lista
do painel é a resposta — ela lê a coleção inteira de uma vez.

Cada linha diz a espécie, a qualidade, o nível e onde o bicho está. Parar o mouse sobre o número
mostra a faixa daquela qualidade — é a mesma leitura que a tela do jogo faz com `×1,45 / ×1,54`:
serve para saber se um épico é um épico qualquer ou um épico quase perfeito.

### Ela não abre um Pokémon sequer

Na tela, o número da raridade só aparece abrindo um Pokémon de cada vez. Na conta em que isto foi
medido seriam **117 aberturas** — lento, barulhento e frágil.

Mas o jogo publica a própria API em `window.PokeIdle`, e `getCreatures` devolve a coleção inteira de
uma vez, com `quality_multiplier` em cada registro. A ferramenta pergunta uma vez e pronto: nenhum
clique no jogo, nenhuma janela aberta. O botão `↻` pergunta de novo, por fora do cache, para quando
você acabou de capturar alguma coisa.

### Por que ela tem duas metades

`PokeIdle` vive no mundo da página. Um content script comum roda num `globalThis` separado: de lá,
`PokeIdle` simplesmente não existe. Por isso há dois arquivos — `raridades-main.js` entra com
`world: "MAIN"` e só responde pedidos; `raridades.js` desenha o painel e nunca toca no jogo. Os dois
conversam por evento de DOM, o único canal que os dois mundos partilham.

Só atravessa a ponte o que a lista usa: id, espécie, apelido, raridade, qualidade, lugar, nível, os
seis IVs, os tipos, brilho, tranca e valor de venda. Os IVs atravessam **separados**, e não somados:
quem filtra por atributo precisa dos seis, e a soma é uma linha de código deste lado. O registro do jogo também traz id de treinador, assinatura de captura e
zona de origem — nada disso tem por que cruzar para ser descartado do outro lado.

Cada pedido leva um eco de volta. Dois podem estar no ar ao mesmo tempo — o automático da abertura e
um clique em `↻` —, e sem o eco a resposta do primeiro passaria pela do segundo, mostrando dados
velhos sem nada na tela indicando isso. E a espera tem fim: se a outra metade não tiver entrado,
ninguém responde nunca, e um painel preso em "lendo…" não diz o que está errado.

### O erro que ficava na tela depois de deixar de ser verdade

A ferramenta pergunta sozinha assim que entra — um painel que abre vazio à espera de um clique está
a pedir um passo que ele mesmo podia dar. Só que o jogo demora a publicar a API, e quem perguntou
cedo demais recebia *"o jogo ainda não publicou a API"* — **e ficava assim**. Encontrado na conta do
dono em 27/10/2026: a página estava aberta havia horas, a API bem viva, e o painel continuava a dizer
que ela não existia. Abrir o painel com Alt+A também não fazia perguntar de novo; só o `↻`, e quem lê
um erro não tem por que adivinhar que há um botão que o cura.

São duas correções, e nenhuma delas chega sozinha:

- **A ponte espera a API aparecer** em vez de olhar uma vez e desistir — e espera menos do que a
  paciência do painel, senão o painel desistia primeiro e culpava a falha errada, que é exactamente
  o que custou uma hora de procura do lado errado nos Times.
- **O arranque insiste**, mas só enquanto a resposta for "ainda não há API". Uma lista que não é uma
  lista não melhora por ser pedida cinco vezes; repetir um erro definitivo seria trocar uma mensagem
  errada por várias.

### As faixas vêm do jogo

Fraca 0,90–0,99 · comum 1,00–1,09 · incomum 1,10–1,24 · rara 1,25–1,39 · épica 1,40–1,54 · lendária
1,55–1,69. Os números estão aqui para você, mas **não estão cravados no código**: a ferramenta
pergunta ao jogo. Um número cravado seria uma mentira silenciosa no dia em que o jogo mexesse numa
das faixas.

O filtro aceita vírgula e ponto — ninguém digita `1.45` olhando para uma tela que escreve `×1,45` —
e campo vazio significa "sem limite deste lado", não zero.

### Minimizada

Fica a contagem da faixa e o melhor da coleção: `19 de 117 na faixa` e `×1,688 Scyther`. O resto —
a lista, os campos — sai da frente.

## Awakening: subir a Quality, e parar onde começa a doer

A Quality mora em centésimos — 1,49 é `149` — e cada raridade é uma faixa: épica 140–154, lendária
155–169. Dentro da faixa há **cinco AWK**, cada um **+3 centésimos**, e o custo de cada um é só
material:

> **AWK nº N** = 1 Material Genético **da própria espécie** + **N** de qualquer espécie, todos da
> **mesma raridade** do Pokémon. Não gasta gold nem diamantes.

Medido na conta do dono em 03/11/2026: Magikarp no 2/5 pede 1+2, Crobat no 3/5 pede 1+3, Ralts no
4/5 pede 1+4, Dunsparce lendário no 5/5 pede 1+5.

No teto da faixa o AWK acaba e entra o **Challenge**, que promove de raridade: ou N kills com
aquele Pokémon ativo contra inimigos de um tipo em comum, ou N Stones. Concluir cobra gold ou
diamantes, consome materiais **e faz perder XP** — o Pokémon cai de nível. Depois do mítico vem o
**God Tier**, com Material Genético Mítico Shiny.

### Onde ela para, e por quê

Ela faz **AWK**, que é o passo repetitivo e barato, e **mostra** o Challenge sem o executar: kills,
Stones, preço, quanto de XP se perde e em que nível o Pokémon fica. Perder nível é decisão de cada
vez, não uma caixinha ligada de antemão — e uma ferramenta que a tomasse sozinha estaria a decidir
a coisa mais cara do ecrã. Há um teste que falha se alguém acrescentar a chamada do Challenge ou do
God Tier.

### O gargalo é sempre o mesmo

Falta o material **da espécie certa**. Por isso o painel começa por essa conta, antes de qualquer
botão: *"até o teto faltam 2 de Ralts e 9 de qualquer espécie"*. Saber isso antes é o que evita
ficar a meio caminho com o material no fim — e é a regra aritmética do jogo, não um palpite: do AWK
de agora até o último, o passo N custa 1 da espécie e N quaisquer.

É aqui que a [Genética](#genética-trocar-os-épicos-fracos-por-material-sem-abrir-o-npc) fecha o
círculo: o material da espécie vem de extrair outro Pokémon daquela espécie e raridade.

### Duas coisas que o pedido leva, e não são enfeite

O `expected_quality_cents` vai com cada AWK: é o número que você viu no painel. Se a Quality mudou
entretanto — outro separador, outra janela —, o servidor **recusa** em vez de fazer outra coisa.
Com material que se consome para sempre, recusar é a resposta certa.

E a escolha dos materiais genéricos gasta **o mais abundante primeiro**, e só toca no material do
próprio Pokémon até onde o requisito de espécie continua pago. Quem tem 6 Ariados e 1 Abra não quer
ver o Abra ir primeiro: ele pode ser o único daquela espécie, e a espécie é o requisito caro do AWK
seguinte.

## Expedição: tudo pronto até a verificação, que é sua

A expedição tem quatro passos: entrar no grupo, **resolver a verificação**, marcar pronto, e o
líder iniciar. Esta ferramenta faz o primeiro e para ali.

A verificação é um CAPTCHA do próprio jogo — `expedition.captcha.prompt` é *"Clique em {species}"*,
com a dica *"Cada integrante resolve o próprio desafio antes de marcar pronto"*. Ela existe para
garantir que há uma pessoa em cada corrida, e responder por ela é a única coisa que tornaria a
resposta falsa. Por isso **nem esta ferramenta nem a ponte chamam o `setExpeditionReady`** — no
cliente do jogo essa chamada leva o pronto e o comprovativo da verificação juntos, de propósito. Há
um teste que falha se alguém acrescentar essa chamada, e ele existe para falhar.

### O que ela tira de cima de você

Vigiar o relógio, que é o trabalho chato de verdade: a janela abre por horário de servidor e dura
pouco. Ela pergunta ao jogo de meio em meio minuto e mostra se está aberta, quanto falta para
fechar e quantas corridas lhe restam.

Com `Preparar sozinha` ligado, assim que a janela abre ela:

1. monta o time que você escolheu (ou deixa a equipe como está);
2. para a caçada e vai para a cidade;
3. entra num grupo público — ou no grupo do **código** que você escreveu;
4. **para**, e diz: *"Agora é com você: resolva a verificação e marque Pronto."*

Quem prefere entrar no grupo à mão desliga o `entrar num grupo sozinha`: ela prepara o time, leva
você à cidade, e espera.

### O recado no Telegram, para quem não está no computador

Um aviso na tela não serve a quem está na rua, e a janela da expedição é curta. Marcando **avisar no
Telegram**, quando a janela abre você recebe no celular *"Expedição ABERTA. Fecha em 28 min · 1
corrida(s)"* — e, se a preparação automática estiver ligada, um segundo recado quando ela já entrou
no grupo, dizendo que a verificação espera. Um recado por janela, não um a cada meio minuto.

Precisa de duas coisas suas: o **token** que o `@BotFather` dá a um bot novo, e o **chat id** da
conversa com ele. Escreva os dois no painel e use `Mandar um recado de teste` antes de confiar nele.

Três decisões que valem explicação:

- **O token não fica no `localStorage`.** Esse armazenamento é da origem do jogo, e o JavaScript da
  própria página o lê. Com o token manda-se mensagem em nome do bot: é uma senha, e vive onde vive a
  do login — no armazenamento da extensão. O campo é de senha, nunca é repovoado com o valor
  guardado, e o token não entra no arquivo de configuração que você exporta: quem importar liga a
  caixa e escreve o seu.
- **Não há service worker.** O `api.telegram.org` responde com CORS aberto, então o pedido sai do
  próprio content script. Isso não é atalho: o pacote roda dentro do LionMultInstance, que é
  Electron, e Electron não executa service workers de extensão — um fundo MV3 funcionaria no Chrome
  e ficaria calado exatamente na janela onde você joga. Pela mesma medição, o corpo vai como
  formulário e não como JSON: o *preflight* daquele servidor responde `501`, e um POST em JSON
  morreria antes de sair.
- **O recado avisa, não responde.** Ele diz que a janela abriu e que a verificação espera. Não há
  nenhum caminho aqui que a resolva, e há teste que cai se alguém abrir um.

### O que ela devolve no fim

Quando a expedição acaba — o grupo existia no estado do jogo e deixou de existir — ela repõe o time
de antes e a caçada de antes. Durante a corrida não mexe em nada: a equipe ali é a que está a
lutar, e tirar um Pokémon dela no meio seria o pior momento possível.

Duas regras que vêm do servidor e aparecem no painel, porque mudam o que dá para fazer: **uma conta
por IP** (importa a quem joga em várias janelas no mesmo computador) e **uma corrida por janela**.
Nenhuma delas está escrita no código — são lidas do estado, e se o jogo as mudar o painel acompanha
sozinho.

E uma janela, uma preparação: sem isso, sair de um grupo faria a ferramenta voltar a arrastar você
para dentro de outro, sem ninguém ter pedido.

### Responder a verificação pela foto, de longe

Dentro da caixa do Telegram há uma segunda caixa: **responder a verificação pela foto**. Com ela
ligada, quando a extensão entra no grupo ela abre a verificação, manda a figura para o seu telefone
com os nove quadrados **numerados de 1 a 9**, e espera. Você olha, responde só o número, e ela
clica naquele quadrado. Se o desafio trocar nesse meio tempo, ela não clica em nada e diz.

Repare no que ela continua a não fazer. Medido em 04/11/2026, com a verificação aberta: os nove
estão numa **única** imagem embutida na página, com nove botões transparentes por cima rotulados só
por `coluna N, linha N`. Não há `alt`, não há `title`, não há URL de sprite com o id — **o jogo não
põe o nome do Pokémon em lugar nenhum do DOM**. A resposta só existe nos pixels, e isso é uma
escolha de quem fez o jogo: aquilo quer um olho humano.

Então o relé é transporte, e só. A extensão não olha para a figura, não a compara com nada, **não
guarda o que ela era** e não sugere nem ordena nenhum quadrado. Quem reconhece é você; o que mudou
foi o lugar de onde você clica. Três coisas que a quebrariam, e por isso têm teste que cai:

- ler o rótulo dos quadrados para descobrir qual é qual;
- guardar "esta figura é tal Pokémon" para a próxima vez;
- a extensão escolher, pré-selecionar ou ordenar por probabilidade.

Dois detalhes práticos: o relé espera **72 segundos** pela sua resposta — o desafio do jogo expira
perto dos 90, e parar antes evita clicar em cima da expiração. E ele corre segurando a vez na fila,
porque entre a foto e o clique ninguém mais pode mexer no jogo: uma caçada que trocasse de mapa no
meio fecharia a janela debaixo do clique. São até 72 segundos de fila parada, e é o preço de a
resposta ser sua.

Se **ninguém responder** nos 72 segundos, ela não fica lá dentro: fecha o desafio, **sai do grupo**
pela mesma porta do botão vermelho, devolve o time e a caçada, e avisa. Um lugar preso num grupo de
quatro é um grupo que não começa, e quem espera são outras três pessoas.

Há ainda **pedir licença antes de entrar**: com essa caixa ligada, quando a janela abre ela pergunta
no Telegram se pode entrar e só entra com o seu sim — "não" fecha o assunto e nada é tocado. A
pergunta acontece **antes** de pedir a vez na fila, porque esperar dez minutos por uma resposta não
pode ser dez minutos com a caçada parada atrás dela.

E a janela de expedições do jogo passou a ser aberta pela extensão, e **mantida aberta** até a
corrida entrar no mapa. Não é gosto: medido em 04/11/2026, o "Estou pronto" e a verificação só
existem no DOM enquanto aquela janela está aberta — fechada, não há onde clicar.

**Responde-se por botões.** A licença chega com dois botões — *Pode entrar* e *Agora não* — e a
verificação chega com nove, em três linhas de três, na mesma arrumação da figura, para o dedo cair
onde o olho está. Escrever continua a valer, para quem preferir o teclado.

Cada botão leva um **selo** da pergunta a que pertence. Sem isso havia um buraco próprio dos
botões: as mensagens ficam na conversa para sempre e os botões continuam clicáveis, portanto um
toque no "4" de ontem seria lido como a resposta de hoje. Respondida a pergunta, os botões são
retirados da mensagem.

**Cada mensagem diz de que conta é.** O nome do treinador e o servidor saem do HUD do próprio jogo
e abrem toda mensagem: `[RisaKwon · Pixel BR 8] Posso procurar grupo e entrar?`. Com várias janelas
no mesmo bot, uma pergunta sem nome não se sabe de quem é.

**Errar faz parte.** Se o quadrado tocado não for aceito, vem a figura seguinte — até cinco no mesmo
grupo — em vez de desistir. É o que você faria no computador.

**E o grupo pode não servir.** A figura chega com um terceiro botão, *Sair e procurar outro grupo*.
Tocando nele a extensão sai, e volta à primeira pergunta — *posso procurar grupo e entrar?* — como
se a janela tivesse acabado de abrir. Até quatro grupos por janela; depois disso ela para, devolve
o time e a caçada e avisa, em vez de ficar a procurar sozinha até a janela fechar. Entre uma
tentativa e outra o time e a cidade não são refeitos: já estão como têm de estar.

**E se o líder o remover do grupo**, a extensão volta à primeira pergunta, como se tivesse saído
por vontade própria. Um kick e uma corrida terminada têm a mesma aparência — o grupo desaparece —,
e o que as separa é o `inRun` do jogo: se nunca se chegou a correr, não houve expedição, houve um
lugar perdido. Tratá-lo como corrida feita devolvia o time e a caçada e encerrava a janela, e você
perdia a corrida do dia por decisão de um estranho.

**Várias janelas no mesmo bot, e a fila entre elas.** Mandar recado pelo mesmo bot em várias
janelas funciona. **Ler a resposta não**: o Telegram só deixa um `getUpdates` de cada vez, e quem
chega depois expulsa quem estava a ler, com `409`. Como a janela de expedição é do servidor e abre
à mesma hora para todas as contas, esse cruzamento seria o caso normal, não o raro.

Duas coisas lidam com isso. A primeira: **só o fim do prazo faz sair do grupo**. Um conflito de bot
ou um erro de rede deixam a verificação aberta e avisam — antes disto, bastava outra janela arrancar
para esta desistir da expedição sozinha. A segunda: os campos **entrar entre X e Y min**, que dão a
cada janela um intervalo diferente contado desde que a expedição abriu (0 a 5 numa, 5 a 10 noutra),
para elas passarem uma de cada vez. O minuto é sorteado uma vez por janela, nunca cai nos últimos
três minutos, e zero nos dois campos entra logo, como sempre foi. Ainda assim, **um bot por janela**
é mais simples e não depende de os intervalos não se tocarem.

Uma resposta antiga nunca vira clique. O Telegram guarda o que o bot ainda não confirmou, então um
`3` escrito ontem continuaria na fila; antes de perguntar, a fila é esvaziada, e só se aceita
mensagem **daquela conversa** e **posterior à pergunta**.

## Genética: trocar os épicos fracos por material, sem abrir o NPC

O NPC **Geneticista Pokémon** tem a aba *"Extrair material"*: cada Pokémon vira **1 Material
Genético da própria espécie** e é **apagado permanentemente**. Pela tela isso é um Pokémon de cada
vez; aqui é a coleção inteira de uma vez, pela mesma API que o NPC usa.

O painel tem **uma linha por raridade** — uma caixa para ligar, um mínimo e um máximo — e dois
botões que fazem coisas bem diferentes:

- **Procurar** só lê e conta. Varre as espécies, aplica o filtro e mostra a lista: quantos, de que
  espécies. Não apaga nada, e diz isso na própria linha de estado;
- **Extrair** é o que apaga. O **primeiro clique não apaga**: o botão fica vermelho e passa a
  `Confirmar: apagar 248`. Só o segundo começa.

### A raridade é uma chave, e não um intervalo de números

Cada raridade tem a **sua** faixa, e ligar uma é marcar uma caixa. Parece que bastaria um mínimo e
um máximo globais — as faixas não se sobrepõem, afinal. Mas quem escrevesse "1,40 a 1,60" sem
pensar apanharia **lendário** pelo meio, e nunca mais saberia qual foi. Não há desfazer.

Isso foi medido, e não imaginado: na conta do dono, em 03/11/2026, dos **387** Pokémon que o jogo
dava como extraíveis, **383 eram épicos e 4 eram lendários** (1,6147 a 1,6811).

Os limites de cada linha vêm do **jogo** (`PokemonCardData.qualityBand`), nunca cravados aqui —
mesma lição das Raridades: um número escrito no código é uma mentira silenciosa no dia em que o
jogo o mudar. Hoje são: fraca 0,90–0,99, comum 1,00–1,09, incomum 1,10–1,24, rara 1,25–1,39, épica
1,40–1,54, lendária 1,55–1,69. A **mítica não tem faixa** neste jogo, e por isso não vira linha
enquanto não aparecer uma.

A pergunta ao jogo é feita **até ele responder**, de dois em dois segundos. Perguntar uma vez só, no
arranque, era uma aposta na ordem de carregamento — e ela falhou: em 05/11/2026 o painel do dono
mostrava a épica sozinha, sem lendária nenhuma, porque o `PokemonCardData` ainda não estava montado
no instante em que a extensão subiu. A linha de uma raridade nasce da faixa que o jogo informa, e
sem nova pergunta a lendária não voltava a aparecer — nem reabrindo o painel, nem no dia seguinte.

Shiny, travado ("Protegido") e o que está na equipe ficam de fora **sempre**, mesmo que caibam no
número.

#### Este jogo só extrai de épico para cima

As quatro raridades de baixo aparecem riscadas no painel, e é por um motivo medido. Um Charmander
**fraco** (0,923), destravado, no depósito, da **mesma espécie** de dois épicos extraíveis, não
aparece na lista de extraíveis do jogo. Não é a conta do dono que não tem: é o jogo que não
oferece.

Então as linhas existem — se o jogo abrir a mão um dia, a ferramenta já acompanha —, mas hoje não
vem nada delas. E quando uma busca volta vazia o painel diz **o que o jogo ofereceu** (`épica 383,
lendária 4`) em vez de mostrar um zero mudo: "a minha faixa não pegou" e "esta raridade o jogo
nunca dá" são perguntas diferentes, e um zero responderia as duas igual.

Quem já tinha o teto antigo ("épicos até N") não perde a escolha: ela vira a faixa épica de 1,40
até N, ligada.

### Pausar, e o que a pausa consegue mesmo fazer

Pedido do dono: *"coloca um botão de pausa, para caso eu clique sem querer e não queira fazer
nada"*. São três travões, e eles param em sítios diferentes:

1. o primeiro clique em Extrair só arma a confirmação — e mexer em qualquer outra coisa desarma;
2. **Pausar** trava o resto e guarda o lugar; **Retomar** continua de onde ficou;
3. **Parar** desiste do que falta. Fechar o painel no meio também para, em vez de perder a corrida
   de vista.

Uma honestidade que o painel precisa de ter: **a pausa pega entre espécies**. Uma espécie é uma
chamada só, e o servidor apaga todos os dela de uma vez — não dá para parar no meio dessa chamada,
e um botão que fingisse que dava seria pior do que não haver botão. É por isso que o progresso é
contado em espécies (`12 de 61`) e não em Pokémon.

### A cidade, o ritmo e a agenda

Três coisas pedidas pelo dono em **03/11/2026**, depois da primeira corrida de verdade.

**Vai à cidade antes de extrair.** O servidor não exige isso — foi medido, a extração correu com a
caçada a andar e o treinador longe do NPC. Quem exige é ele, e a razão é boa: *a janela do
Geneticista só abre na cidade*, então uma extração no meio do mato não é uma coisa que ele pudesse
ter feito à mão. Ir à cidade **é** parar a caçada, como na Escada; por isso há também **voltar à
caçada no fim**, e a volta acontece por todos os caminhos de saída — acabou, parou ou falhou. A
caçada de origem é lida **antes** da ida: depois do `stopHunt` já não há o que perguntar, e era
assim que se voltava para lugar nenhum.

**O intervalo entre espécies é sorteado**, entre um mínimo e um máximo que você escreve (padrão 3 a
8 s). Um relógio que dispara sempre com o mesmo intervalo não se parece com ninguém a jogar — é o
mesmo princípio que o calendário já usa para escolher o instante dentro da janela. E, de quebra, é
o que evita bater no intervalo do servidor a cada passo: antes, cada espécie gastava uma tentativa
a levar com o "aguarde" antes de passar.

**A agenda é a mesma de todas as outras**: horário, e listas de dia da semana, dia do mês ou um dia
por mês, atrás do mesmo botão. Ligada, ela **procura e extrai sozinha, sem perguntar** — e o botão
diz isso com todas as letras, porque ligar a agenda é uma decisão diferente de clicar em Extrair.
Pedir confirmação às 04:00 com ninguém à frente do ecrã não é proteção, é uma corrida que não
acontece.

Duas regras do calendário que valem aqui como valem no resto do pacote: procura-se **sempre** antes
de extrair (um plano de ontem é uma lista de Pokémon que podem já não existir — ou, pior, outros
que entraram e que ninguém viu), e o carimbo da última corrida é gravado **antes** dela, para uma
falha a meio não devolver a mesma janela e pôr a ferramenta a tentar em laço. O carimbo e o
"ligada" não viajam no exportar: o relógio de uma conta não é configuração de outra.

### O servidor tem um intervalo entre rituais

Medido na conta do dono em **03/11/2026**, na primeira corrida de verdade: a primeira espécie
passou e a segunda voltou com *"Aguarde um instante antes de iniciar outro ritual."* — uma frase
que não existe em nenhum ficheiro de idioma do jogo, ou seja, veio do servidor.

A ferramenta tratava qualquer erro como definitivo. Resultado: **extraiu uma espécie e desistiu das
outras sessenta**, dizendo que tinha parado. A causa foi atirar fora os campos do erro: o cliente
do jogo levanta um `Error` com `code`, `status` e `retryAfterMs`, e a ponte só mandava a frase
para o painel — justamente o campo que não distingue *"não pode"* de *"ainda não"*.

Agora esperar é parte do trabalho. Quando o jogo diz quanto esperar, espera-se isso; quando não
diz, começa em 3 s e dobra, até oito tentativas (perto de dois minutos). Entre espécies há um
respiro de 1,5 s mesmo quando tudo correu bem, que evita bater no intervalo a cada passo. Repetir é
seguro porque a chave de idempotência é a **do plano**: se o servidor recusou, nada aconteceu; se
tinha acontecido, a chave impede a segunda.

O que **não** espera: `SELECTION_CHANGED` e `NO_ELIGIBLE_CREATURES`. Esses dizem que a coleção
mudou debaixo do plano, e repetir um plano velho é exatamente o que não se faz quando o que está em
jogo é apagar bicho. E a espera dorme aos bocados, de olho no Pausar e no Parar: uma espera de um
minuto inteiriça faria os botões parecerem mortos, que é a mesma queixa que eles existem para não
ter.

### O plano é congelado no "Procurar"

Os ids ficam do lado da página, em `genetica-main.js`, e o painel só manda o **índice** da espécie.
Assim o que se apaga é exatamente o que foi contado na tela: nada de uma releitura esperta entre o
"vi 248" e o "apaguei 251". A chave de idempotência nasce com a varredura, e não com a chamada —
uma repetição depois de uma resposta ambígua é o *mesmo* pedido, não um segundo pedido igual.

A seleção enviada é a do próprio jogo: `{ mode: 'ids', creature_ids }`, em lotes de 500, que é o
`EXTRACTION_BATCH_SIZE` do `NpcInteraction.js`.

E ela não precisa da cidade — isto foi confirmado na corrida real de 03/11/2026, não deduzido: com
a caçada a andar e o treinador longe do NPC, Abra e Ariados foram extraídos e o saldo de material
dessas espécies subiu para 1 e 6. O servidor não exige estar ao pé do Geneticista, então esta ferramenta não mexe no mapa nem
interrompe caçada nenhuma — mas pede a vez na fila, como toda automação deste pacote.

## Caçadas: atalhos para voltar numa tecla

Guarda as caçadas que você usa e leva até qualquer uma num clique. Quantas quiser.

`Guardar a caçada atual` grava a que está correndo — nome, região e modo. Cada linha ganha um
`Ir`, e a que está acontecendo agora aparece marcada com **você está aqui**. Guardar a mesma
caçada outra vez atualiza em vez de duplicar: dois atalhos com o mesmo nome seriam
indistinguíveis.

A marca **você está aqui** é conferida de **dez em dez minutos**, e também na hora em que o painel
reaparece. Ela é uma comodidade, não um relógio: quem acabou de entrar numa caçada já a está vendo
no jogo. E repinta-se **só a marca**, nunca a lista — reconstruir as linhas fecharia um select de
time aberto na cara de quem estivesse a escolher.

### A lista inteira vem do jogo, e não de ir a uma por uma

Guardar um atalho era um ato de presença: entrar na caçada, porque **o nome só existe na tela
enquanto ela corre**. Para ter nove atalhos faziam-se nove viagens — e o nível de cada caçada, que é
a única coisa que decide se ela presta para um Pokémon, não aparecia em canto nenhum do painel.

O jogo sabia a lista inteira o tempo todo. Medido na conta real em 12/10/2026: `Api.getZones()`
devolve **377 caçadas** com nome, nível e mundo, e `Api.getWorlds()` devolve os quatro mundos
(Kanto 1–100, Johto 101–200, Hoenn 201–350, Ilhas Lendárias). Uma leitura, sem abrir janela nenhuma.

Então a lista do painel passou a ser a lista do jogo: as suas caçadas em cima, na ordem em que você
as guardou, e abaixo o resto do mapa por mundo e nível. Cada linha diz `Lv 155 · Johto`. O campo de
filtro estreita por nome, por região ou por nível, e ignora acentos — quem escreve "lendarias" quer
achar "Ilhas Lendárias". O `↻` relê a lista; ela relê-se sozinha de 24 em 24 horas, porque é uma
**cópia** da verdade do jogo e não a verdade: entra uma região nova, muda um nível.

Desenham-se **quarenta linhas** de cada vez. Não é para esconder: cada linha carrega um select de
times, e quatrocentos selects reconstruídos a cada repintura para mostrar os vinte que caberiam na
tela é um painel que trava. O rodapé diz quantas ficaram de fora, e o filtro alcança qualquer uma.

Escolher um time numa caçada **guarda-a** nos seus atalhos — dizer "aqui eu monto o time X" é
precisamente o que distingue uma caçada que você usa de uma que está no mapa. O ✕ só aparece nas
suas; o que veio da lista do jogo nunca foi guardado, e não há o que apagar. E uma região trancada
para a sua conta (as Ilhas Lendárias, até o treinador chegar lá) vem com o `Ir` apagado em vez de
falhar depois de tentar.

#### O UUID era o endereço, e ninguém sabia

A caçada em curso mostra, por região, uma coisa como
`ee6523e1-88ec-4d67-bf21-d83e23222518 · Modo plataforma` — e esse UUID é o `id` do mundo **Johto**.
A "região" que parecia lixo guardado era a chave certa para uma tabela que não existia. Agora
existe: o `label` de cada mundo é exatamente o texto da aba da janela, e a aba de cada caçada
deixou de ser adivinhada. Meia linha de UUID, essa, não volta a aparecer na etiqueta — nunca disse
nada a ninguém.

#### Nome repetido desempata pelo nível

Nos 377 registros há **um** nome repetido: "Nidorina" existe duas vezes em Kanto, Lv 10 e Lv 37. O
nome continua a ser a chave — é o único elo entre as duas telas —, e com o nome só ir para a de
Lv 37 levava à de Lv 10 **em silêncio**. A linha da lista do jogo traz o nome exato num `strong` e
uma célula que lê "Nv. 37", e é por ela que se desempata. Um atalho guardado antes desta versão não
tem nível nenhum, e esse casa com qualquer um — que é o comportamento antigo, não uma regressão.

#### A ponte lê, e não entra

`Api.prepareHunt(zoneId)` e `Nav.goToHunt(mapId)` existem, e levariam direto a qualquer caçada sem
abrir janela nem varrer abas. Ficam de fora de propósito. Ler a lista não mexe em nada; **entrar** é
a ação que mexe no jogo de quem joga, e ela continua a passar pelo caminho que você vê na tela, com
o mesmo botão "Caçar" que você clicaria. A ponte do pacote faz uma coisa só, e essa coisa é ler.

### A aba certa aprende-se, porque o jogo não diz qual é

A janela das caçadas reabre na última região usada, e a lista só desenha a aba aberta — procurar
uma caçada de Kanto com a janela em Johto não acha nada. A região que o jogo guarda no atalho
parecia resolver, e não resolve: medido na conta real em 12/10/2026, **seis dos nove atalhos tinham
por região um UUID** e um tinha "legendary". Nenhum deles casa com o texto de uma aba.

Então varria-se tudo, e a varredura — que estava escrita como excepção — era o caminho normal: com
a janela em Johto, achar a "Togetic" levou **45 segundos**, o painel ficou a dizer "Abrindo as
caçadas…" o tempo todo, e de fora isso é uma ferramenta travada.

Agora paga-se uma vez: achada a caçada, guarda-se **a aba onde ela estava**, e a ida seguinte vai
direta. A varredura fica como rede — uma caçada pode mudar de lugar, e o jogo também não avisa
disso. É a única coisa que a ferramenta escreve sozinha no atalho; nome, time e modo continuam a
ser escolha de quem joga.

Com o catálogo, a aba já vem do jogo para as 377 caçadas, e quase nenhuma ida precisa de aprender
nada. A aba aprendida continua a valer **mais** do que a do catálogo, e nessa ordem: ela foi medida
naquela conta, numa ida que funcionou.

### A expedição é um lugar, e não uma caçada

A Expedição Diária Cooperativa não aparece na janela das caçadas, não tem zona, entra-se nela por
um menu da barra de cima e **começar exige resolver um CAPTCHA**. Ou seja: é dele que ela depende,
não da ferramenta — e isso não se automatiza nem se tenta.

O que estava mal era outra coisa: lendo só a zona de caçada, estar na expedição era indistinguível
de "você não está em caçada nenhuma", e a Escada passava a tentar levá-lo para fora dela a cada
batida. Agora ela reconhece a expedição (pelo HUD da corrida), guarda-a como atalho para a
reconhecer, e o botão "Ir" dessa linha fica apagado — um botão que não pode funcionar não fica a
fingir que pode.

#### Na expedição ela espera — nos três modos, e o ginásio também

Medido no jogo do dono em 12/10/2026, com ele **dentro** da expedição e o degrau de Lv 140 apontado
para "Togetic": o painel repetia *"Degrau 140 não deu: cliquei em Caçar e continuei em «Expedição
Diária Cooperativa»"*, batida após batida. Ela abria a janela das caçadas, clicava em Caçar, o jogo
recusava — e ela tentava outra vez.

A expedição parecia já respeitada no modo de grupo, pela lista de lugares — e **não estava**. Isso
ficou medido em **13/10/2026, em três janelas ao mesmo tempo**, com a mesma frase no painel: o
`lugarDoGrupo` pergunta *"estou em X?"* por cada lugar da lista **que você escreveu**, e dentro da
expedição nenhum responde que sim. Sem nenhum "aqui", ele escolhe o primeiro para onde dá para ir e
viaja. Só valeria se você tivesse posto a expedição na lista à mão, que ninguém tem razão nenhuma
para fazer.

Por isso a guarda subiu para antes da escolha do modo, ao lado da regra da fila: dentro da
expedição não há decisão desta ferramenta que valha a pena tomar, qualquer que seja o modo.

Dentro dela a caçada **espera, e espera tudo**: não viaja, não troca de aluno,
não leva à enfermeira. A expedição dura duas horas a cada quatro, exige um CAPTCHA para entrar, e
você só está lá porque quis — arrastá-lo para fora é desfazer uma escolha sua. Acabada ela, o jogo
devolve-o à caçada anterior, e a batida seguinte continua de onde parou. Nada disso fica guardado:
o estado deriva do jogo, como em todo o resto da ferramenta.

**E o Ginásio do dia espera também.** Ele tinha o mesmo buraco, e pior: ele não falha, ele
consegue. O primeiro passo dele é guardar de onde saiu e clicar em "Voltar à cidade" — dentro da
expedição isso guardaria a **expedição** como caçada de origem e arrastaria você para fora dela.
Agora ele vê que você está lá e marca outra tentativa daí a cinco minutos, até ela acabar: a
expedição dura duas horas e o ginásio tem até ao reset, então ninguém perde o dia por esperar.

A tela **"Expedição concluída"** entrou na lista do que sai da frente antes de qualquer acção. É um
painel com overlay que tapa tudo até alguém clicar em "Continuar", e o próprio jogo escreve lá: *ao
continuar, você volta para a sua caçada anterior*. Clicar não decide nada; não clicar é que deixava
tudo parado atrás de um vidro.

#### A expedição não se guarda: ela está sempre na lista

Guardar atalhos é para o que o jogador escolhe — ele entra numa caçada e diz "quero voltar aqui". A
expedição não é escolha dele: é uma coisa do jogo, sempre a mesma. Exigir que fosse guardada **de
dentro** era pior do que inútil, porque só se está dentro dela duas horas a cada quatro, e é
justamente **fora** dela que se quer dizê-la à Escada ("quando abrir, é ali que eu vou estar").

Por isso ela aparece sempre na lista, sem passar pelo armazém, e o ✕ dela não existe: o que é do
jogo não se esquece, estaria de volta na batida seguinte.

#### A janela é fixa, e o jogo diz que é aleatória

O lobby escreve "a próxima janela abre em um horário aleatório". É falso. As janelas são de duas em
duas horas, em hora de Brasília: **06:00, 10:00, 14:00, 18:00 e 22:00**, cada uma com duas horas.
Medido em 12/10/2026: a expedição acabou às 08:00 de Brasília e o lobby anunciou a seguinte para as
10:00 — as duas pontas da tabela.

O painel diz quando abre a próxima e quanto falta, no relógio de quem está a olhar. A conta é feita
sobre o **UTC**, nunca sobre o relógio da máquina: Brasília é UTC-3 o ano inteiro (o Brasil acabou
com o horário de verão em 2019) e quem joga da Europa muda de hora em outubro — uma tabela escrita
em hora local partia-se sozinha nesse domingo.

#### O grupo tem uma lista de lugares, em ordem

Por causa disto o modo de grupo deixou de ter *a* caçada e passou a ter uma **lista em ordem de
preferência**: ele fica na primeira onde conseguir estar. Estar na terceira basta — subir dali para
a primeira a cada batida seria trocar de caçada por nada, e cada troca custa a viagem e o risco de
um modal pelo meio. Só se viaja para onde a ferramenta consegue entrar, e por isso a expedição
nunca é destino.

O resultado é o que ele pediu: a expedição quando ele estiver no PC, e a caçada de sempre quando
não estiver.

### Um time por caçada

Cada atalho pode levar um time junto. O select fica na própria linha, e a troca acontece
**antes** de entrar: a caçada começa a lutar assim que você chega, e trocar a equipe com ela já
correndo seria lutar as primeiras batalhas com o time errado.

O time é **opcional** — a maior parte das caçadas se faz com a equipe que já está na tela, e
obrigar a escolher transformaria um atalho de um clique num formulário. Guardar a caçada outra vez
corrige a região e o modo mas **não apaga** o time: regravar é acertar o endereço, não desfazer a
configuração. E um time que deixou de existir no Times continua listado, marcado
*"(não existe mais)"*, em vez de sumir em silêncio.

A troca passa pela porta `PPX.times`, a mesma que o Ginásio usa — a lógica de troca mora num lugar
só, com os seus testes.

### Minimizado: onde estou, e as setas

O botão `–` recolhe o painel para uma etiqueta estreita com a caçada **em curso** e duas setas para
folhear as guardadas sem abrir a lista:

```
CAÇ                  □ ×
‹   Caça de Rattata  ›
você está aqui       Ir
```

A linha de baixo diz o que importa de cada uma: `você está aqui` em verde quando é a que está
correndo, `com o time "Hunt"` quando o atalho leva time, ou a região e o modo. O `Ir` leva até a que
está à mostra — e some quando ela já é a atual e não tem time para montar.

**Folhear é passageiro.** Se a caçada mudar no jogo, por sua mão ou por outro atalho, a etiqueta
volta a mostrar onde você está: minimizado, a primeira pergunta é essa, e a resposta tem de aparecer
sozinha. As setas dão a volta na lista em vez de parar nas pontas, e ficam apagadas quando há um só
atalho guardado.

A largura é fixa em 196px. Pelo conteúdo ela saltava de 176 para 184 pixels ao passar de uma caçada
para a seguinte — nome comprido agora corta com reticências.

A mensagem do que está acontecendo aparece ali também. O corpo do painel está escondido nesse
estado, e um `Ir` que não responde nada parece um botão quebrado.

### Por que o nome não se edita

Ao contrário dos Pokémon, que carregam `data-creature-id`, **as caçadas não têm identificador
nenhum no DOM** — nem a que está correndo, nem as linhas da lista. O único elo entre as duas telas
é o texto visível. O nome guardado não é um rótulo: é a chave de busca, e um apelido editável
quebraria a ida em silêncio.

### As três armadilhas do caminho

Todas já medidas noutras ferramentas deste pacote, e todas montadas na banca
(`testes/banca-cacadas.html?jogo=1`):

1. **A janela reabre na última região usada.** Procurar uma caçada de Hoenn numa aba de Kanto não
   acha nada — então a região é escolhida de propósito antes de procurar a linha.
2. **A lista chega depois da janela.** Quinta ocorrência desta lição: as abas da loja (~285 ms), a
   grade do inventário, os ginásios do mapa, o resumo do combate. Espera-se por ela, e a falha diz
   o que viu: *"não achei X entre as 4 caçadas de Hoenn"* ou *"a lista não chegou a aparecer"*.
3. **A barra de cima quebra com o ponteiro completo.** Ali vai `click()` cru; no resto, clique de
   gente, com o ponteiro chegando e hesitando antes.

Na banca, com as três ligadas ao mesmo tempo, o percurso foi:
*Abrindo as caçadas… → Indo para Hoenn… → Caçando em "Caça de Ralts".*

A ferramenta também abre a porta `PPX.cacadas` (`nomes`, `atual`, `ir`), igual à do Times — quem
chama recebe o resultado em vez de adivinhar lendo a tela.

### A janela que o jogo acha que está aberta

Medido em 11/10/2026, clicando três vezes seguidas no botão **Caçadas** da barra de cima:

```
clique 1 → CAÇADAS[largura=1482]   abre
clique 2 → CAÇADAS[largura=0]      fecha, e o painel FICA no documento
clique 3 → CAÇADAS[largura=1482]   abre
```

Até aqui o DOM acompanha — largura zero é janela fechada, e é por isso que *visível* aqui significa
*tem largura*, nunca `isConnected`. Mas na mesma sessão aconteceu o que desmente isso: depois de
aberta, **o jogo apagou o painel inteiro do documento sozinho**, e o clique seguinte não abriu nada
— do lado dele a janela continuava "aberta".

O estado de aberto/fechado do jogo **sobrevive ao painel deixar de existir**. Perguntar ao DOM se há
janela aberta responde a outra pergunta, e foi isso que produziu *"não consegui abrir a janela das
caçadas"* com o jogador vendo que ela abre num clique.

A saída não é adivinhar melhor: é não depender da adivinhação. Clica-se, espera-se, e se não
apareceu clica-se outra vez. Um clique perdido fechando o que já estava fechado não custa nada — o
que custava era desistir. Uma janela que **já está visível** continua intocada, porque aí o clique
fecharia justamente o que se queria aberto.

### Três coisas que impediam a ida, e o que se faz com cada uma

Medidas na conta real em 11/10/2026, todas com o mesmo sintoma — *"cliquei e não fui"*:

**1. O filtro fica sujo, e lista vazia parecia lista lenta.** Com `zubat` na busca e a faixa de
nível em 5–9, a lista fica com **zero** linhas. Até aqui isso era indistinguível de "a lista ainda
não pintou", e a ferramenta desistia dizendo a coisa errada. O filtro é do jogador e fica guardado
entre sessões, então chega sujo a quem automatiza. Agora o botão **Limpar** da própria janela é
clicado antes de qualquer leitura — ele apaga a busca e devolve a faixa de nível ao padrão daquela
aba (medido: 1–100 em Kanto, 100–2000 nas Ilhas Lendárias) e **não** mexe na aba aberta.

**2. A região guardada é uma pista, não um endereço.** Ela vem de `.platform-hunt__zone-meta`, que
diz o que o jogo quiser. Das quatro caçadas guardadas na conta real, as regiões eram `legendary`,
`hoenn` e **dois UUID**. Só `hoenn` casa com o texto de uma aba; `legendary` não é "Ilhas
Lendárias", e um UUID não é nada. Nesses casos a ferramenta ficava na aba em que a janela calhasse
de abrir e jurava que a caçada tinha sumido. Agora ela tenta a aba da pista e, não achando,
**varre as outras** — o que não está no DOM não é o que não existe: a lista desenha só a aba
aberta.

**3. O jogo troca os botões da barra de abas ao mudar de aba.** Depois de clicar, uma leitura nova
da barra mostra a aba certa com `is-active` — e o nó que se tinha na mão continua sem a classe,
porque foi substituído. A versão anterior esperava pela classe **no nó guardado**, nunca a via, e
por isso o clique de reserva disparava: **dois cliques por aba**, e um resultado que ninguém
conferia. Agora nenhum botão de aba é guardado: trabalha-se com os nomes e relê-se a barra a cada
pergunta.

**Mais duas, que só apareceram numa ida de verdade.** Montar o time guardado de uma caçada levou
**148 s** na conta real. Nesse tempo o jogo deu o jogador por ausente e, ao voltar, pôs o modal
**"A caçada continuou sem você"** por cima de tudo: a ida ficou parada ali, calada, até alguém
clicar à mão. O botão dele (`.hunt-absence-close`) entrou na lista de coisas a fechar — e a
varredura passou a fechar o que aparecer **a cada volta**, não só no início, porque este modal
nasce no meio. Quanto mais demorada a troca de time, mais provável ele é: não é azar, é o caso
normal da ida com time.

E depois do modal o jogo **recria o painel**. Guardar o elemento da janela numa variável, que era o
que se fazia, deixava um nó órfão: toda leitura devolvia o estado antigo, todo clique caía no
vazio, e nada reclamava — a ida varria abas que já não existiam e terminava dizendo "não achei".
Agora a janela é relida a cada pergunta, e uma janela que se fecha a meio é dita como tal em vez de
virar um "não achei".

**E mais duas, de uma ida completa.** A chegada era conferida por *"há alguma caçada a correr"* —
e quem já estava caçando responde que sim antes de o clique fazer efeito. Medido: a viagem de
"Caça de Azurill" para "Ilha Lendária de Entei" **chegou**, e a ferramenta deu-a por falhada ("o
jogo não me levou"). Agora espera-se pela caçada **certa**, e por 20 s em vez de 10 — entre o
clique e a caçada nova há um "PREPARANDO MAPA DE CAÇA…" que leva o seu tempo.

O botão da barra de cima **alterna**: com a janela já aberta — e ela fica aberta depois de uma ida
que não chegou a clicar em Caçar — o clique fechava-a, e a ida seguinte dizia "não consegui abrir
a janela das caçadas" com a janela a ter estado aberta o tempo todo. Agora só se clica se ela não
estiver aberta.

A prova contra o jogo, partindo de propósito do pior caso — aba Kanto, busca `zubat` (1 linha) e
região guardada `legendary`:

```
pista: nenhuma aba casa com "legendary"
Johto: linhas=92 achou=false
Ilhas Lendárias: linhas=19 achou=true
varridas: Kanto, Johto, Ilhas Lendárias
ACHOU em "Ilhas Lendárias", botão Caçar presente: true
```

## Escada de caçadas: trocar de caçada sozinha ao subir de nível

Um **degrau** é uma frase: *"a partir do nível N, caçar aqui"*. Você põe quantos quiser, escolhendo
entre **as 377 caçadas do jogo** — e é a ferramenta Caçadas quem viaja, com o time guardado daquela
caçada. A escada só decide **quando**.

O botão **Iniciar** liga o automático. Parada, ela não faz nada sozinha, mas o **▸** de cada degrau
continua levando você até lá num clique.

### A caçada de um degrau escolhe-se na lista do jogo, com filtro

Antes as opções de um degrau eram só as caçadas que você já tinha guardado. Mas um degrau é uma
questão de **nível**, e a caçada certa para o Lv 160 existe no jogo muito antes de alguém ter ido
até lá guardar o atalho: exigir o atalho primeiro fazia montar uma escada de dez degraus custar dez
viagens, e era por isso que as escadas ficavam curtas.

Agora cada campo de caçada oferece o catálogo inteiro, com o nível e a região em cada opção —
`Caça de Larvitar · Lv 160 · Johto`. E não é um menu de quatrocentas linhas para rolar com o rato:
é um campo com **filtro**. Clique para ver tudo, ou escreva um pedaço do nome para estreitar. Quem
escolhe lá uma caçada que nunca guardou não precisa de guardar nada — a Escada viaja igual.

A lista é **uma só** para o painel todo, e só se reconstrói quando a lista do jogo muda: são 377
nós, e o painel redesenha-se a cada batida.

Como é um campo de escrever, ele aceita qualquer coisa — então uma caçada que ninguém conhece fica
**marcada em vermelho** no próprio campo, com o motivo no `title`. Antes era um `select`, e um valor
órfão ficava lá escrito "(não guardada)"; é a mesma honestidade no campo que o substituiu, em vez de
descobrir o erro de digitação só na viagem, a dizer "não achei em nenhuma aba".

### A equipe pode subir junta, de N em N níveis

Sem isto, a escada é um aluno de cada vez do princípio ao fim: o primeiro da equipe vai do Lv 1 ao
teto enquanto os outros cinco esperam no Lv 1. É o que se quer quando há um só a formar — e não é o
que se quer quando a equipe toda tem de subir.

Por isso, debaixo do **formar em Lv** há um **subindo N níveis por vez**. Com ele, o degrau de agora
deixa de ser o teto e passa a ser o nível mais baixo da equipe mais N: com 145/145/145, teto 155 e
passo 10, todos vão ao 155; com passo 2, vão ao 147, depois 149, e assim até o 155. Cada um sobe até
o degrau de agora e passa a vez ao seguinte, e quando o último chega a conta anda outro passo.

**O teto continua a ser um fim, e isso é a parte que importa.** O degrau de agora nunca passa do
número que você escreveu — e é por essa linha que a fila de times existe: chegada a equipe inteira
ao teto, todos estão formados, o *"formados: ir à cidade e trocar de time"* acontece, e os outros
times entram. A primeira versão disto deixou o degrau fugir para sempre; ninguém se formava nunca, o
fim da escada não acontecia uma única vez, e a fila de times sumiu do painel. Durou uma hora, e foi
o dono quem a apanhou: *"não encontro onde colocar os outros times"*.

#### O teto nunca fica abaixo de onde a equipe já está

Medido na conta do dono em **13/10/2026**: equipe com vários no Lv 151 e dois atrasados (Lv 1 e
Lv 100), teto 140, passo 2. Os dois subiram de 2 em 2 até ao 140 — e aí a escada deu a equipe inteira
por formada e parou, porque toda ela estava em 140 ou acima. Só que a equipe não estava nivelada:
faltavam onze níveis para os atrasados alcançarem os outros, que é a coisa para que este modo existe.

Então o fim da volta é o **maior** entre o teto que você escreveu e o nível mais alto da equipe. Com
os outros no 151, os atrasados sobem até ao 151; quando os seis empatam, a equipe forma-se e a fila
de times entra. Um teto escrito mais baixo do que a equipe já está não é um fim: é um número velho, e
parar nele é parar por causa do passado.

#### O passo vale sozinho: sem teto, ela nivela para sempre

Preencher **só** o *subindo N níveis por vez*, sem *formar em Lv*, quer dizer: mantenha a equipe
nivelada, de N em N, enquanto eu estiver ligada. Quem está mais abaixo vai à frente até alcançar o
seguinte, e daí em diante eles revezam-se de N em N. Ninguém se forma — o fim da escada pede um teto
—, então a fila de times não é chamada, que é exatamente o que "sem fim" quer dizer.

**Não há contador de rodadas, e é de propósito.** O modo de grupo guarda um, porque lá o alvo não
está escrito em lugar nenhum do jogo. Aqui está: o degrau de agora sai do **menor nível da equipe**,
e o jogo diz o nível de cada um. Um contador ao lado seria uma segunda verdade sobre a mesma coisa,
pronta a divergir no primeiro F5 — e, pior, a ficar errada no dia em que você metesse um Lv 1 na
equipe. Derivado, esse Lv 1 puxa a conta para baixo e é ele o próximo aluno, que é exatamente o que
se quer.

### Os times da fila como uma piscina só, sem pedra nenhuma

Pedido em **14/10/2026**: *"quero que veja os times que coloquei como uma pool de pokes a upar"*. O
modo de grupo já fazia isso — mas ele precisa de um Pokémon com **pedra de XP**, e nem toda a conta
tem um. A vontade é a mesma: um monte de atrasados a nivelar, sem escolher a dedo quem entra na
equipe a seguir.

Por isso, debaixo da fila de times há uma caixinha: **os times são uma piscina só**. Com ela marcada,
e só no modo de degraus, mudam três coisas:

1. **A fila deixa de ser percorrida time a time.** Os Pokémon de todos os times dela viram um
   conjunto só, e a Escada monta a equipe sozinha com os seis mais atrasados — o aluno à frente, os
   outros de carona, para que a vez seguinte seja só uma troca de líder e não uma equipe inteira a
   desmontar.
2. **O aluno é o mais atrasado da piscina**, e não o primeiro da ordem da equipe. Sem piscina a
   ordem é uma escolha sua e manda; com piscina a equipe é montada por ela, então não há ordem sua
   para respeitar — resta o nível.
3. **"Formar em Lv" vira chão, e não teto.**

#### O chão vem primeiro, inteiro; a subida começa só depois dele

O exemplo é dele, por extenso: *"tenho 6 pokes lvl 1 e 6 lvl 100; se eu coloco 140 e 2, os de level
mais baixo vão chegar ao level 140, depois pula para o outro mais baixo até o 140; quando todos
tiverem 140 vai upando um por um até o 142, depois todos até o 144, e por aí vai"*.

São dois tempos, e a ordem entre eles é tudo:

- **Enquanto faltar alguém abaixo do chão, o alvo é o chão.** Quem está no Lv 1 vai direto ao 140, de
  uma vez. A subida não se aplica aqui, de propósito: com *menor + passo*, o Lv 1 teria alvo 3 — doze
  Pokémon a ratear de 2 em 2 desde o Lv 1 é uma volta de equipe inteira por cada dois níveis.
- **Só depois do chão é que a subida começa**, e aí sim de N em N a partir do mais baixo: 142, 144,
  146, sem fim.

É o contrário da escada sem piscina, onde o teto é um fim e o passo vale desde o primeiro nível. São
duas regras porque são dois pedidos diferentes, de dias diferentes — e o de 13/10 continua a valer
para quem tem uma equipe só.

Daí que, com o passo preenchido, **a piscina não acaba**: o alvo sobe assim que o chão é alcançado,
então há sempre alguém abaixo dele. Por isso *"formados: ir à cidade e trocar de time"* desaparece do
painel com a piscina ligada — a fila já é a piscina inteira, e montar "o time seguinte" por cima da
equipe que ela acabou de montar seria desfazer o próprio trabalho.

#### A caçada de cada degrau tem de aguentar o aluno

Sem piscina, a equipe é sua e costuma ter alguém forte. Com piscina, a equipe inteira é de atrasados
e quem está à frente é o mais fraco de todos. Os degraus continuam a ser os seus, e é neles que mora
a proteção: um degrau de Lv 1 apontado para uma caçada de Lv 200 mata o aluno, e a Escada vai levá-lo
à enfermeira e tentar de novo, para sempre.

E a Escada **recusa-se a montar** se qualquer degrau apontar para uma caçada que guarda time: viajar
remonta o time guardado na caçada e apagaria a equipe da piscina. Ela diz qual degrau é o culpado, em
vez de lutar com a caçada — quem manda no time de uma caçada é a caçada.

#### Quem diz o nível é o HUD, e a coleção relê-se quando ele discorda dela

Dois defeitos medidos na banca em **14/10/2026**, os dois da mesma raiz: a lista dos Pokémon da conta
é lida uma vez, pela API, e não se mexe mais.

O primeiro: o aluno chegou ao Lv 140 na tela e a Escada continuou a tratá-lo como Lv 1 — aluno para
sempre, com os outros onze à espera de uma vez que nunca chegava. Quem sobe de nível é sempre quem
está à frente, e esse está sempre na equipe: o HUD, lido a cada batida, tem o único número que muda.
Então o HUD manda sobre a coleção para quem está na tela.

O segundo, logo a seguir: formado, o aluno **sai** da equipe — e a tela deixa de o mostrar. A coleção
velha voltava a jurá-lo em Lv 1, ele era escolhido outra vez, a equipe remontava-se para o ir buscar,
ele saía de novo. Equipes montadas para sempre, sem ninguém subir um nível. O sinal de que a coleção
está velha é o próprio HUD discordar dela, e é exatamente aí que vale a pena pagar a releitura: uma
por nível ganho, e nenhuma enquanto nada muda.

### A Escada escolhe a caçada sozinha, pelo tipo do aluno

Pedido em **14/10/2026**: *"to upando um charizard e qdo chega no lvl 80 vai para uma hunt de lvl 75
até 85 sendo que vai pegar um target que ele nao tome 2x ou 4x e que ele tenha vantagem no ataque"*.

Marcada a caixinha **escolher a caçada sozinha**, a Escada deixa de seguir os degraus e escolhe, de
entre as caçadas dentro da janela (±5 níveis por omissão, num campo que você muda), a que cumpre as
duas condições que você escreveu: **ele não leva 2x ou mais** e **os golpes que ele já tem batem 2x
ou mais**. As duas, e não uma — uma caçada onde ele arrasa e apanha na mesma não é o que foi pedido.

Com o Charizard Lv 80 (Fogo/Voador) do seu exemplo, medido na sua conta: das 16 caçadas entre 75 e
85, três passam — Victreebel (76), Hitmonlee (78) e Vileplume (84) —, e o Golem (79) fica de fora
porque Pedra bate **4x** num Fogo/Voador. Com o Blastoise Lv 90, a melhor é o Golem (94), onde a água
bate 4x e ele leva 1x. Quando for a vez de outro Pokémon, a conta refaz-se para ele.

#### Os degraus não desaparecem: viram a rede

Com uma janela de cinco níveis e dois filtros de tipo, há níveis em que **nenhuma** caçada passa. Uma
escada que parasse ali seria pior do que a de ontem. Então ela não para: usa o degrau que você
escreveu, e diz na cara que foi isso que fez — *"Rattata Lv 20: nenhuma das caçadas a ±5 níveis serve
— vou pelo degrau de Lv 1, em «Dunsparce»"*. Sem essa frase você veria "como manda o degrau de Lv 1"
com o automático ligado e passaria a tarde a perguntar-se o que ele estava a fazer.

É também por isso que vale a pena manter os degraus escritos mesmo com o automático ligado.

#### Nada disto é adivinhado: está tudo na API do próprio jogo

Fui medir de onde viriam os tipos a contar ter de embarcar uma tabela de mil espécies. Não é preciso:

| o que | de onde | o que dá |
|---|---|---|
| as caçadas | `Api.getZones()` | 377, com nível, `elements` e a espécie |
| os golpes | `Api.getMoves()` | 617, com `element` e `power` |
| os tipos e os golpes de cada espécie | `Species.get(slug)` | `elements` e `move_progression` |

Três consequências boas:

- **as 377 caçadas têm exatamente uma espécie e os tipos preenchidos** — não há exceção a tratar nem
  nome para interpretar;
- **o nível de uma caçada é um número só**: nas 377, `min_level`, `max_level` e `recommended_level`
  são iguais, então a janela de ±5 não esconde nenhuma escolha sobre qual número comparar;
- **não se supõe STAB.** Sabe-se que golpes o Pokémon já desbloqueou naquele nível, e os de estado
  (que não causam dano) não contam como vantagem.

A única coisa copiada é a tabela de eficácia, e foi copiada do `EncyclopediaScene.js` do próprio
jogo, não de memória — e conferida casa a casa contra ele: **324 de 324 iguais**. Tem ainda uma
segunda testemunha de graça: a janela de caçadas do jogo mostra uma coluna *"GOLPES RECOMENDADOS"*
com os multiplicadores, e a nossa conta bate com ela.

#### A conta mora sozinha, num arquivo à parte

Está em `tipos.js`, e não dentro da Escada. Ela decide **quando** trocar de caçada; para onde é uma
conta pura — não lê DOM, não fala com o jogo, não guarda nada — e por isso é a única parte desta
extensão exercitada com números de verdade em vez de linhas de código. As Ilhas Lendárias ficam de
fora por omissão: são 19 das 377, e não é sítio para onde mandar um Pokémon sozinho e sem aviso.

### Um campo no meio de um rótulo não estica

Os dois números deste par nasceram na mesma linha — *"formar em Lv [ ] e mais [ ] níveis"* —, e no
painel do dono ela partiu-se em três: o campo esticou, o "formar em Lv" caiu para duas linhas e o "e
mais" ficou órfão. Um `input` dentro de um flex cresce até caber o que sobra, e 248px não chegam
para duas palavras, dois campos e mais duas palavras.

São duas regras agora, com teste de guarda: todo campo de número dentro de um rótulo tem **largura
fixa e não cresce**, e o rótulo pode **quebrar linha** em vez de empurrar as palavras para fora.

### O grupo não arrasta ninguém para uma caçada onde não consegue trabalhar

Medido numa segunda conta do dono em 12/10/2026: o Pokémon da pedra já não estava na coleção
daquela conta e um dos times não existia lá — e mesmo assim a escada o tirou da "Caça de Kirlia" e
o levou para a "Caça de Gardevoir", para só então descobrir que não tinha grupo nenhum para montar.

A causa era a ordem. A viagem vinha antes da leitura da coleção, então a única coisa conferida antes
de andar era se havia caçada na lista e turno configurado — e não se o trabalho era possível.
Agora a coleção lê-se primeiro. Não custa nada (é a mesma leitura que já se fazia a seguir, só
mudou de lugar, e ler a coleção não mexe em nada no jogo) e muda o pior resultado possível pelo
melhor: **ficar parado e dizer o que falta**, em vez de atravessar o mapa para um trabalho que não
vai acontecer.

E um time que não existe nesta conta deixou de passar por time. É o que acontece a quem leva a
configuração de uma janela para outra: os nomes viajam no arquivo, os times ficam na conta de
origem. O painel já marcava *"(não guardado)"* na lista; faltava recusar correr com ele.

### O nível que importa é o do pokémon, não o do treinador

São dois números diferentes no mesmo HUD, e confundi-los faria a escada disparar o degrau errado
desde o primeiro minuto:

- `.pokeidle-trainer-hud__level` diz *"Nível 260"* — é o **treinador**;
- `.pokeidle-team-card__level` diz *"Nv.229"* — é **cada pokémon** da equipe.

Quem sobe de degrau é o pokémon ativo, e quem é o ativo não se adivinha pela posição na fila: o
jogo marca a caixa dele com `is-leader`. Ele até vai para a frente ao trocar, mas uma coisa que o
jogo afirma vale mais do que a mesma coisa deduzida.

### A espera de 3 segundos, e por que ela não é um erro

Medido em 11/10/2026: depois de trocar o pokémon ativo, o jogo põe **3 segundos** de espera nas
outras caixas e **recusa o clique calado** dentro dela — não troca, não avisa, e o clique *não fica
em fila*. Passada a espera, continua tudo como estava.

A ferramenta lê essa espera no `title` da própria caixa (*"Aguarde 3s para trocar de Pokémon
ativo"*) e simplesmente espera. Tratar isso como falha custaria dois minutos de castigo por três
segundos de espera.

E depois do clique ela **confere o HUD**, pelo `data-creature-id`, em vez de confiar no clique: a
troca levou 602 ms a aparecer, então não se cronometra — espreita-se de 150 em 150 ms até 3 s.

### Formatura: trocar de aluno quando ele chega ao teto

O campo **formar em Lv** é opcional. Com ele preenchido, quem passa do teto sai da fila e o próximo
da equipe que ainda não se formou vai para a frente.

Duas regras que não são óbvias:

- **a escada nunca desce com o mesmo aluno.** Um degrau abaixo do que já foi cumprido com aquele
  pokémon não é progresso — é um nível mal lido ou um degrau editado, e o castigo seria arrastar um
  Lv 19 para a caçada dos Lv 1;
- **trocar de aluno recomeça a contagem.** O degrau cumprido era do anterior, e quase sempre um
  degrau alto: guardá-lo mandaria o bicho de Lv 1 caçar onde o de Lv 229 caçava.

### Primeiro a viagem, só depois a troca — e o que custou descobrir isso

Ela fazia ao contrário, e o defeito foi medido no jogo logado em **11/10/2026**, com o rastro
inteiro guardado:

```
21:22:39  Scyther chegou ao teto. Pondo Ralts Lv 1 na frente.   → o líder já é Ralts
21:22:39  Lv 1: indo para "Magikarp".                            ← a viagem só começa agora
21:22:44  líder: Jolteon Nv.152                                  ← o Ralts morreu em 5 s
21:26:11  Cliquei em Ralts no HUD e quem continua à frente é Jolteon.
```

O Ralts Lv 1 foi posto à frente **dentro** da caçada de Nidorina, que era a caçada do pokémon que
acabara de se formar. Morreu em cinco segundos. O jogo promoveu outro da equipe, e a escada ficou em
laço a tentar pôr um morto à frente — ninguém subiu de nível nunca mais.

**A raiz não era a ordem: era o degrau ser escolhido pelo nível de quem está à frente.** Assim, a
escada era obrigada a trocar primeiro para só depois saber para onde ir. Com o degrau escolhido pelo
nível do **aluno**, sabe-se o destino antes de trocar — e a ordem certa cai por si:

1. **a enfermeira**, se o aluno estiver derrotado;
2. **a viagem**, com quem está à frente agora, que é o aluno anterior, forte;
3. **a troca**, já na caçada certa.

Uma consequência que parece restrição e é proteção: **ela não troca de aluno fora da caçada do
degrau**. Se você saiu de lá à mão, pôr o aluno fraco à frente onde você está é exatamente a morte
que esta ordem veio evitar — então ela diz isso e espera.

E a caixa lida antes da viagem não serve depois dela: a caçada guardada monta a equipe inteira e o
jogo redesenha o HUD, deixando o elemento antigo órfão. A escada lê a equipe outra vez, pelo
`data-creature-id`, antes de clicar.

### A enfermeira: o derrotado vai à cidade e volta

O jogo marca o derrotado com `is-fainted` e `title="Pokémon derrotado"`, e **recusa o clique nele tão
calado** como recusa dentro da espera de 3 s. Um morto não sobe de nível e não vai para a frente —
sem este passo a escada fica em laço, que foi o que ela fez.

A cura são três ações **em ordem**, e a ordem foi medida: chamando `healTeam()` sozinho, com a caçada
a correr, o servidor curou — devolveu HP cheio em todos — **e o HUD continuou dizendo "Pokémon
derrotado"**. A caçada guarda o próprio estado de combate. Então:

**parar a caçada → ir para a cidade → curar**, que é o caminho que você faria a pé até a enfermeira.

`goToCity()` às vezes responde antes de o mapa e a Nurse Joy terminarem de aparecer. A ponte não
usa mais uma espera fixa de 1,5 segundo: confirma por até 15 segundos que o mapa da cidade carregou,
chama a cura e confere no próprio HUD se a marca de derrotado sumiu. Se não sumir, dá até três
tentativas curtas à Nurse Joy. Assim, chegar à cidade ainda com o Pokémon derrotado não deixa a
escada estacionada ali para sempre.

Se, mesmo depois das três tentativas, o Pokémon continuar derrotado, a extensão usa **um Max
Revive** (`revive_max`) diretamente naquele Pokémon e confere novamente o HUD. Ela não usa
`reviveHunt`: a caçada já foi encerrada nesse ponto; o fallback correto é o uso de item na criatura.

Duas coisas que a banca pegou e que o código sozinho não mostrava:

- **depois de curar, ela volta.** A cura tira da caçada, então o degrau cumprido deixa de valer — a
  regra que respeita você ("saiu de lá, fique à vontade") não sabe distinguir você saindo da própria
  escada saindo para curar. Quem saiu foi ela, então é ela que volta;
- **o gatilho dela não bastava.** A peneira do observador era só o nível do líder, e a morte não muda
  nível nenhum — pior, um morto não ganha experiência, então o nível **nunca** mudaria. A assinatura
  agora leva quem está na equipe, em que nível, quem está à frente e quem está morto. Pontos de vida
  continuam de fora, que é o que a mantém barata.

### Toda espera marca a própria volta

Esta é a armadilha mais cara desta ferramenta, e apareceu três vezes em lugares diferentes antes de
ser entendida como uma só.

O gatilho da escada é o **HUD mudar** — não um relógio, de propósito, porque com a aba em segundo
plano um `setInterval` cai para uma volta por minuto. Isso basta enquanto quem mexe no HUD é o jogo.
Mas quando ela própria age, e o resultado é *esperar*, não sobra ninguém para acordá-la:

- **o jogo pediu 3 segundos entre trocas.** Medido no jogo logado: ela guardou a espera, devolveu o
  controle ao observador, e congelou **dois minutos e meio** em *"Tento de novo em 3s"* — parada na
  mesma caçada, com o mesmo líder, nada no HUD muda: nível igual, ninguém morre, ninguém troca;
- **depois de curar**, na cidade parada, idem;
- **depois do castigo** de uma viagem falhada, idem.

Guardar uma espera sem marcar a volta é prometer voltar e não voltar. Toda espera passa por um lugar
só, que agenda **uma** batida para quando ela acabar. Continua não sendo um relógio: é terminar o
próprio movimento, uma vez, por conta de uma ação que foi dela.

E a frase da espera é neutra — *"Esperando 3s para tentar de novo"* — porque por ela passam tanto o
castigo de uma viagem que falhou quanto um pedido de espera do jogo. Chamar o segundo de "tentativa
que não deu" seria mentir; o motivo verdadeiro já foi dito no momento em que aconteceu.

### Dois modos de upar, e só um corre

A listbox no topo do painel escolhe **como** ela upa:

| Modo | O que faz |
| --- | --- |
| escada de caçadas | um aluno de cada vez à frente, viajando os degraus (o resto desta secção) |
| grupo até o nível X | turnos com pedra ou sem pedra, nivelando os times até um nível |
| grupo subindo de N em N | o mesmo, mas o alvo sobe sozinho a cada rodada fechada |

É uma escolha e não três interruptores de propósito: os três mexem na **mesma** equipe e na **mesma**
caçada, e dois a correr tirariam da equipe o que o outro acabou de pôr.

### O modo de grupo: turnos com pedra e sem pedra

A pedra da XP divide o que o Pokémon ativo ganha com o resto da equipe. Então o jeito de upar muitos
Pokémon é ter **um fixo** — quem tem a pedra, e que nunca sai — e trocar os outros cinco à medida que
cada um chega onde você quer.

Em cada turno você escolhe o tipo, o **Pokémon principal**, os **times** de onde vêm os que rodam e o
nível alvo. No turno **com pedra**, continua exatamente como antes: o principal fica fixo e não
conta para concluir o alvo. No turno **sem pedra**, não se escolhe Pokémon principal: todos os
Pokémon de todos os times escolhidos entram na mesma rotação. O mais atrasado assume a frente e,
quando alcança os outros, dá lugar ao próximo. Assim os dois tipos podem ficar misturados na mesma
fila.

Quem chega ao alvo sai; quem ainda falta entra no lugar. Quando não falta mais ninguém, a ferramenta
passa ao próximo turno. Se todos terminaram, ela continua a farmar com o principal ou abre a próxima
rodada do modo `subindo de N em N`.

No modo `subindo de N em N`, o alvo de cada rodada é **mínimo + N × rodada**. Com o seu exemplo —
três Pokémon em Lv 10, 13 e 16, mínimo 20 e 5 níveis — as rodadas são **25, 30, 35**: o mínimo é o
chão de onde se parte, não o primeiro alvo. Fechada a rodada (todos no alvo), ela sobe o alvo e
recomeça do primeiro.

#### O passo pode ter um teto: chegados ali, ninguém sobe mais

Pedido em 03/11/2026: *"eu quero colocar um level e upar de 0 em 0, ou seja, chegou no lvl que eu
coloquei aqueles pokees nao upam mais"*. Sem teto o `subindo de N em N` não tinha fim — fechava uma
rodada e abria a seguinte enquanto a escada estivesse ligada, que é o certo para manter a equipe
nivelada e o errado para subir **até** um ponto.

Então o modo ganhou um terceiro campo: **até o Lv X**. O alvo da rodada continua a ser mínimo + N ×
rodada, mas nunca passa do teto; chegados lá, **não há rodada nova**. Quem chegou fica onde está, a
equipe continua a caçar com quem sobrou à frente, e o painel diz `Todos os 12 chegaram ao Lv 60, o
teto` em vez de prometer uma rodada que não vem. Vazio, é o comportamento de sempre: sem fim.

E o teto **vale sozinho**, sem mínimo e sem passo: só ele escrito quer dizer "vão todos a este nível
e ficam lá". É literalmente o "de 0 em 0" do pedido, e é por isso que ele não é recusado — obrigá-lo
a trocar de modo para pedir a mesma coisa seria uma regra de arquivo, não do jogo.

Uma diferença de propósito: mexer no mínimo ou no passo **zera as rodadas já fechadas**, porque muda
a conta de onde sai o alvo; mexer no teto **não**. O teto não muda a conta, só diz onde ela para —
zerar ali mandaria a equipe de volta ao primeiro degrau, e, como todos já estão acima dele, a escada
gastaria uma batida por rodada a recuperar o número que já tinha, a anunciar "rodada nova" em cada
uma.

#### Cada turno escolhe onde caça

Até 26/10/2026 a caçada era **uma só para todos os turnos com pedra**: a lista do grupo. Isso tinha
um defeito que o dono descreveu assim — *"se o outro time for mto fraco, vai morrer todo mundo"*. A
lista é escolhida a pensar no carregador com pedra, que costuma ser o mais forte da conta; um time
de Pokémon atrasados herdava-a e ia morrer lá.

Agora cada turno tem, no cabeçalho dele, um seletor com três opções:

- **caçada fixa** — a lista desse turno, em ordem de preferência, com as mesmas regras da lista do
  grupo: fica-se na primeira onde se consiga estar, e estar na terceira basta. **Deixar a lista do
  turno vazia quer dizer "uso a do grupo"** — que é exatamente o que todos os turnos faziam antes
  desta opção existir, e é por isso que ela nasce sem mudar nada para ninguém;
- **escada · a da ferramenta** — a caçada sai do automático e dos degraus que valem para todos, pelo
  nível e pelo tipo do líder do turno. Serve o segundo caso do pedido: o portador a subir nas
  caçadas que servem o nível **dele**, em vez de ficar preso a uma lista escrita à mão;
- **escada · só deste turno** — o bloco ganha, dentro dele, os mesmos dois mecanismos do modo
  *escada de caçadas*: a caixinha **escolher a caçada sozinha** com a sua janela de níveis, e a sua
  própria lista de degraus `nível → caçada`. É o que permite ao time fraco ter a tabela de níveis
  dele sem mexer na de toda a gente.

O turno **sem pedra** não tem a "caçada fixa", e de propósito: ali cada Pokémon da rotação segue uma
escada, que é o que a rotação é — oferecer uma caçada só seria oferecer o que não se cumpre. Mas
**qual** escada ele segue passou a ser escolha dele também, e por isso o seletor aparece lá com as
duas opções de escada.

Três coisas que valem a pena saber sobre a escada só do turno:

- **ela nasce vazia e desligada em todo turno que já existia.** Quem não a escolheu continua na
  escada da ferramenta, que é onde ele já estava — a mudança não mexe na caçada de ninguém;
- **o automático ali é a caixinha dele.** Na escada da ferramenta o turno força o automático mesmo
  com a caixa geral desmarcada, porque aquela caixa governa o modo de degraus e não os turnos. Na
  escada própria, forçar na mesma tornaria o campo que você pediu um enfeite;
- **vazia e desligada, ela trava e diz.** Sem automático, sem degrau e sem rede o turno não tem para
  onde ir; o diagnóstico diz isso **antes** da viagem, em vez de o grupo montar, viajar e só então
  parar calado.

Duas consequências que vale a pena saber:

- **a lista do grupo deixou de ser obrigatória.** Se nenhum turno precisar dela, a escada corre sem
  ela. Antes, exigi-la de quem não a ia ler travava a escada por nada;
- **quem segue a escada nunca cai na lista fixa de outro turno.** Mandar o time para a hunt
  escolhida para outro é precisamente o defeito que isto veio consertar;
- **a lista escrita num turno na escada é a rede dela, não uma alternativa.** A escada escolhe
  primeiro, pelo nível e pelo tipo; só quando não achar caçada para aquele nível — nem no
  automático, nem nos degraus — é que a lista desse turno entra. É a mesma regra que os degraus já tinham no automático, e pela mesma razão:
  com janela estreita e filtro de tipo há níveis em que nenhuma caçada passa, e um turno que
  parasse ali ficava pior do que estava. **Com rede não para; sem rede para e diz** — e o painel
  escreve, debaixo da lista, qual dos dois casos é o seu.

#### Três regras que vêm do jogo, não desta ferramenta

- **A equipe trava em 6**, então é o fixo mais cinco.
- **Espécie não repete na equipe**: o jogo recusa calado. Um rodante da espécie de alguém que já está
  no grupo é **saltado** em vez de tentado, e o painel diz quantos saltou. Ele volta à vez quando o
  outro da mesma espécie sair.
- **O Pokémon ativo não pode ser removido**, por isso o fixo vai como líder: pôr a liderança em quem
  roda daria uma troca travada a cada volta.

#### Uma pedra de cada vez: o rodízio

Cada pedra da XP só divide com Pokémon da sua região — hoje há a de Kanto e a de Johto — e **só o
Pokémon ativo divide**, medido pelo dono em 12/10/2026. Essas duas coisas juntas decidem o desenho:
duas pedras na equipe ao mesmo tempo seriam um slot gasto à toa, porque só uma delas estaria a
trabalhar. Elas têm de se revezar.

Por isso o modo de grupo tem **turnos**, em ordem. Um turno pode ser **com pedra**, com o principal
fora da contagem, ou **sem pedra**, com o principal nivelando junto com os seus times. Corre o
primeiro que ainda tenha alguém abaixo do alvo; acabado esse, entra o seguinte; acabados todos, a
rodada fecha e tudo recomeça do primeiro com o alvo novo. O alvo é o mesmo para todos os turnos.

**Qual turno está a correr não se guarda.** O nível dos Pokémon já diz — guardar "vai no turno 2"
seria uma segunda verdade, pronta a mentir depois de um F5 ou de uma troca feita à mão. É a mesma
regra que já valia para "quem já upou".

A **região não é conferida**, e de propósito: quem diz qual Pokémon pertence a qual pedra é o dono,
ao pôr os times certos no turno certo. Adivinhar a região pelo `species_id` seria apostar que o jogo
numera como a Pokédex nacional, e isso não foi medido. E enganar-se custa XP perdida, não estraga
nada: quem não é da região apenas não recebe.

A pedra de um turno escolhe-se entre **a equipe de agora e os Pokémon dos times desse turno**. Só a
equipe não chegava: a pedra do segundo turno costuma estar na mochila enquanto o primeiro corre, e
era justamente aí que ela tinha de ser escolhida. A coleção inteira também não serve — 223 linhas
não são uma escolha, são uma busca.

#### Quem fica no grupo é uma composição, não uma fila de entradas e saídas

A cada batida calcula-se do zero quem deveria estar no grupo — o fixo mais os que ainda não chegaram
ao alvo — e a troca é a **diferença** entre isso e o HUD. Pensar em "quem entra no lugar de quem"
exigiria guardar de quem era cada vaga, e um F5 no meio deixaria essa conta a mentir.

Pelo mesmo motivo **não há lista de "já upados"**: o nível do Pokémon já diz. Uma lista ao lado seria
uma segunda verdade sobre a mesma coisa, pronta a divergir. O único estado que este modo guarda é
quantas rodadas de `N em N` já fecharam, e é porque isso o jogo não tem.

Quem mexe na equipe é a ferramenta **Times**, pela porta `montar`: ela conhece as três regras acima,
replaneja contra o HUD a cada passo e já custou um Pokémon de time para ficar assim. Uma segunda
rotina de equipar, pela API da página, divergiria dela no primeiro mês.

O nível de quem **não** está na equipe vem da API do jogo (`getCreatures`), pela ponte — 223 Pokémon
na conta real, sem abrir janela nenhuma. Abrir janelas é a operação que mais falha no jogo.

#### Pausar não é parar, e a caçada é sempre a última da fila

**Parar** esquece o que ia fazer. **Pausar** guarda o lugar: a rodada, a fila e o degrau cumprido
ficam, a caçada continua a correr, e ela é que não mexe em nada. São dois botões porque são duas
coisas, e quem pausa a noite inteira não quer perder a rodada por clicar no errado.

E a caçada **cede a vez a qualquer outra ferramenta, nos dois modos**: se alguém está com a vez — ou
só à espera dela — ela para onde está, diz por quem espera e volta sozinha quando a fila esvazia.
Não entra na fila, porque entrar na fila é disputar: o Ginásio do dia ficaria atrás de uma troca de
equipe de 30 segundos que ninguém tinha pressa de fazer.

Caçar é o que o jogo faz sozinho o dia inteiro; ginásio, arena, venda e compra são coisas que você
mandou fazer agora, e qualquer uma delas vale mais do que um degrau que pode subir daqui a dois
minutos. Até a 1.18.3 esta regra valia só no modo de grupo, e deu exactamente no que se esperava: o
Ginásio do dia não chegava a entrar, porque quem bate a cada mudança do HUD bate muito mais vezes do
que quem roda uma vez por dia. Uma prioridade que vale só num dos modos não é uma prioridade.

Quem cede tem de ser acordado, e isso custou um defeito em cada ferramenta desta família: o gatilho
normal é o HUD mudar, e quem está a ceder não mexe no HUD — a ferramenta à frente pode nem mexer. Por
isso ele ouve `PPX.vez.aoMudar` e volta quando a fila esvazia.

### O fim da escada: quatro saídas, e todas são sua escolha

Quando a equipe inteira passa do teto, não há mais aluno. O que acontece aí é você quem decide:

| Escolha | O que ela faz |
| --- | --- |
| ficar onde estiver | nada — e diz que é isso que está escolhido |
| ir para uma caçada | viaja para a caçada escolhida e para ali |
| trocar de time | volta para a cidade, monta lá o time seguinte da fila e recomeça a escada com quem chegou |
| voltar para a cidade | para a caçada, volta para a cidade e cura a equipe |

Trocar de time esquece o aluno e o degrau cumprido de propósito: a equipe é outra, e guardá-los
mandaria um bicho novo de Lv 1 para a caçada do Lv 200 que saiu.

#### A fila de times: formado o 1, passa ao 2, depois ao 3

Pedido em **12/10/2026**. O fim "trocar de time" não recebe um time, recebe uma **fila**: a escada
sobe o time 1 até o teto, troca para o 2 e sobe esse, troca para o 3 e sobe esse. Quando o último se
forma, ela **pergunta o que fazer** (ver abaixo) — voltar ao primeiro por conta própria seria
desfazer o trabalho todo e montar time atrás de time para sempre, a 20-30 segundos cada.

Um time da fila que já esteja todo acima do teto não para nada: ela monta-o, vê que não há aluno e
passa ao seguinte, gastando os 20-30 segundos da montagem.

A fila é uma lista no painel, com a forma dos degraus (`+ time`, `×`), e a linha do time que vem a
seguir fica marcada.

**A fila não guarda contador de onde está, e essa é a decisão que importa.** Quem diz em que ponto
da fila se está é a equipe que está na tela: os **Times** sabem dizer qual dos times guardados está
montado, comparando por id — nem a ordem nem o líder contam, porque a escada troca o líder a cada
aluno. Um índice em `localStorage` teria três formas de mentir — o F5, uma troca de time à mão, uma
reordenação da lista — e cada uma delas mandaria montar o time errado por cima do trabalho feito.

Sem essa porta ela **não adivinha**: diz que não sabe em que ponto da fila está e não monta. Montar
"o primeiro" por desencargo seria o laço de ontem com mais passos — monta o 1, ele já está formado,
chega-se ao fim, monta o 1 de novo.

E depois de montar, ela **confere**: se a equipe na tela não for o time pedido, para e diz. Os Times
já relataram sucesso com um time que não montaram, e aqui isso custaria mais do que um aviso errado
— a fila anda pelo time montado, então um time meio montado faria a escada perder o lugar na fila.

#### Acabada a fila, ela pergunta — e espera

Pedido em **12/10/2026**, e é o **único estado desta ferramenta em que ela espera por você**. Acabada
a fila, aparece uma listbox no painel com as quatro respostas que ela sabe cumprir:

| Resposta | O que ela faz |
| --- | --- |
| fico aqui, caçando | nada — a equipe formada continua onde está |
| volto para a cidade e curo | para a caçada, volta para a cidade, passa pela enfermeira |
| recomeço a fila de times | monta o primeiro time da fila, e a escada segue daí sozinha |
| paro a escada | desliga-se; o ▸ de cada degrau continua a funcionar |

E, ao lado da listbox, uma caixinha: **"e daqui em diante, sem perguntar"**. Marcada, a resposta
escolhida vale para todas as voltas seguintes e a pergunta não volta a aparecer.

Por que não é uma quinta opção do "formados:"? Porque as outras quatro escolhem-se **antes**, de
noite, para ela cumprir sozinha. Esta faz-se **depois**, com a equipe toda formada na tela — e nessa
hora o que você quer depende do que aconteceu.

Três detalhes que custaram uma medição cada:

- **Quem age é a resposta, não a batida.** Uma acção guardada para "a próxima batida" seria refeita
  em cada batida, e voltar para a cidade três vezes não é voltar uma vez.
- **A pergunta é nova a cada volta** — a não ser que você diga o contrário. Guardar a resposta de
  ontem por conta própria seria responder por você; guardá-la porque você mandou é outra coisa.
- **O painel minimizado abre-se, uma vez.** Minimizado, o corpo do painel está escondido e a
  listbox com ele: ficaria a dizer "escolha aí embaixo" sem haver embaixo. Abre uma vez por
  pergunta; minimize outra vez à vontade, que ela não insiste.

##### "e daqui em diante, sem perguntar"

Pedido em **13/10/2026**, com a pergunta na tela pela enésima vez. A caixinha fica **ao lado** da
listbox: escolha a resposta, marque a caixinha, e daí em diante ela faz aquilo sozinha — acabou a
fila, recomeça a fila, e a volta seguinte começa sem nada na tela à sua espera. Desmarque e a
pergunta volta.

A caixinha **não se marca sozinha e não guarda o vazio**: marcar sem ter escolhido uma resposta
seria exactamente "pergunte outra vez", com a caixinha marcada a prometer o contrário. E trocar a
resposta na listbox com ela marcada troca também a guardada — senão você mudaria de ideia na tela e a
volta seguinte faria a de ontem, sem nada a dizer por quê.

Um padrão escolhido por mim seria decidir a única coisa que esta ferramenta de propósito não decide.
Por isso a caixinha nasce desmarcada: a primeira resposta é sempre sua.

A recusa do laço vale igual aqui, e vale mais: se algum degrau tem caçada que monta time próprio,
recomeçar a fila apagaria o time recém-montado e a volta repetir-se-ia para sempre. Na mão você veria
isso e pararia; guardada, ela não veria nada — então ela **recusa antes de agir** e diz qual degrau é
o problema.

#### Um "já cumpri" de ontem não trava a fila

`formados` existe para ela não arrastar a equipe de volta ao fim que já cumpriu. Na fila de times
isso **travava tudo**, e de duas maneiras, as duas medidas na banca em 12/10/2026: um "já cumpri" de
uma volta anterior deixava a fila a repetir "falta montar o 1º de 3" sem nunca montar; e montar um
time do meio da fila marcava o fim como cumprido, então um time que já chegasse todo ao teto parava
a escada em vez de a fazer passar ao seguinte.

Na fila, quem diz se há trabalho por fazer é a própria fila, pelo time que está montado. Quem para é
o fim dela, e mais nada.

#### A troca de time passa pela cidade, e só lá troca

Pedido em **12/10/2026**, e é a mesma correção da ordem invertida da batida, um degrau acima. O time
que entra é de bichos novos — Lv 1, nos dois times que ele montou para medir isto. Trocar a equipe
inteira **dentro** da caçada é pôr três recém-nascidos no lugar de quem acabou de se formar, no
mesmo combate, contra o bicho que o formado estava a aguentar. Nenhuma espera resolve isso.

Então a ordem é: **para a caçada → cidade → monta o time → volta ao degrau do time novo.** A ida
ainda passa pela enfermeira, que é a mesma ponte da cura, e a escada marca a própria volta — parada
na cidade, com o HUD já mexido por ela mesma, mais nada a acordaria.

A vez da fila é pedida uma vez para o movimento inteiro, não uma por ação: a montagem demora 20-30
segundos, e os **Times** são uma peça que conta com quem chama já ter a vez. As três saídas que
agem no jogo passam pela fila; a quarta não age.

#### "Trocar de time" exige caçadas sem time guardado

As duas regras se atropelam, e o atropelo dava laço. Medido no seu jogo em **12/10/2026**:

```
fim da escada → monta o time "novo" (com o Dratini Lv 1)   ✓
a escada reinicia e viaja para o degrau de Lv 1
a viagem monta o time guardado NA CAÇADA, que era "Hunt"   ← apaga o "novo"
ninguém tem nível para subir → a escada chega ao fim de novo → monta "novo" outra vez
```

Para sempre, a 20-30 segundos de montagem e uma viagem por volta.

A regra atropelada já estava escrita e continua valendo: **`PPX.cacadas.ir` monta sempre o time
guardado na própria caçada**. A saída não é a escada passar a mandar no time também — seriam duas
donas da mesma coisa, divergindo no primeiro dia. A saída é recusar **antes** de agir, porque dá
para saber antes:

> O time "novo" não ia durar: a caçada "Magikarp" do degrau de Lv 1 monta o time "Hunt" ao chegar e
> apagaria o meu. Tire o time dessa caçada nas Caçadas.

Então, para usar **trocar de time**, as caçadas dos degraus têm de estar guardadas **sem time** —
é o seletor de time de cada linha no painel das Caçadas, na opção vazia. Aí a viagem não mexe na
equipe, e o time que a escada montou no fim sobrevive ao recomeço.

### Ela diz o que está esperando

Automação parada e calada é indistinguível de automação quebrada. Cada impasse tem uma frase com o
sujeito, o que falta e como sair dele — *"Tyranitar está no Lv 229, abaixo do primeiro degrau (Lv
250). Ponha um degrau em Lv 1 para começar já."*

A caixa **deixar trocar de caçada** separa duas perguntas que parecem uma: a escada pode estar
correndo — formando o aluno, dizendo em que degrau ele deveria estar — sem ter licença para
arrastar você para outro mapa.

### Fora de caçada nenhuma, ela volta ao degrau

Sair para **outra caçada** e sair para **lugar nenhum** não são a mesma coisa, e durante muito tempo
a Escada tratou as duas como uma só. *"Você saiu de lá, fique à vontade"* é uma regra para respeitar
quem escolheu outra caçada; numa cidade não há escolha a respeitar — há uma equipe a ganhar zero XP,
e o degrau seguinte, que só chega com XP, nunca chega.

Visto na conta do dono em 13/10/2026: Scizor Lv 34 na Cidade de Cerulean, degrau de Lv 30 cumprido,
*"fique à vontade"* na tela e nada a acontecer, nem ali nem no Lv 40. Quem o tirou da caçada foi o
ginásio, uma troca de time ou a própria mão dele — o resultado é o mesmo, e ficar parado nunca é o
que se quer de uma escada ligada. É a mesma lição que a enfermeira já tinha ensinado: quem sai para
curar tem de voltar.

Agora, fora de caçada nenhuma, o degrau cumprido deixa de valer e ela volta. **A licença continua a
mandar**: sem *deixar trocar de caçada*, ela não arrasta ninguém — diz que você está fora de caçada,
que ali ninguém ganha XP, e oferece o `▸`. E se você estiver noutra caçada, nada muda: essa escolha
continua a ser respeitada.

Isto exigiu uma terceira coisa, menos visível: **o lugar entrou na assinatura do HUD**. O gatilho da
Escada é o HUD mudar, e sair da caçada não mexe em ninguém da equipe — sem isso ela nunca voltaria a
pensar, nem para voltar nem para falar.

### O painel rola

Com nove degraus, dois times na fila e o bloco do fim, este painel passa da altura da tela e o
`+ time` fica abaixo do rodapé do monitor. O **corpo** rola; o título, o resumo e os botões de
comando ficam parados, onde a mão já os procura.

A **linha do recado fica fora da rolagem**, colada no rodapé do painel. No dia em que a rolagem
apareceu ela foi empurrada para baixo com o resto, e o dono viu exatamente o que ela existia para
evitar: `Parar` aceso, nada a acontecer e nenhuma explicação à vista. O teto da rolagem desconta o
que está debaixo do corpo, medido e não escrito — amanhã pode ser outra coisa ali.

O teto escrito no CSS é só o chão — ele supõe o painel no lugar de sempre. Quem manda é uma medida
feita de onde o corpo **está** na tela, refeita a cada desenho, a cada arrasto e a cada mudança de
tamanho da janela: o painel arrasta-se, e um número fixo deixaria passar do rodapé quem o tivesse
posto mais abaixo.

### Minimizada, os comandos ficam

Minimizada, a Escada é uma etiqueta com o alvo e a frase do que está acontecendo — e, **debaixo
dela, os dois botões**: `Iniciar`/`Parar` e `Pausar`/`Retomar`.

Eles não são uma cópia. O que o `–` esconde é o **corpo** do painel, e os botões simplesmente
deixaram de morar lá dentro: são os mesmos, com os mesmos cliques, um nível acima na marcação. Uma
segunda cópia seria uma segunda verdade — dois botões a dizer coisas diferentes sobre o mesmo
estado no dia em que um deles deixasse de ser repintado.

Minimizada é como ela vive: quem a minimiza quer o jogo à vista, e mandar abrir tudo para parar
uma escada desfaz o motivo de a ter minimizado.

### O que ela não faz

No pacote do Poke Idle World cada degrau escolhe um time. Aqui não: `PPX.cacadas.ir` monta sempre o
time guardado **na própria caçada**. Duas formas de escolher o time para a mesma viagem seriam duas
verdades divergindo no primeiro dia — quem quer time diferente por degrau guarda a caçada duas
vezes.

**Nada do que ela lê vem do mundo da página.** `PokeIdle.TeamLeaderCooldown.remainingMs()` seria o
caminho óbvio para a espera, e custaria uma ponte. O `title` da caixa traz a mesma informação deste
lado, e o mesmo vale para o morto.

Há **uma** ponte (`escada-main.js`, em `world: MAIN`), e é só para a enfermeira: curar não é uma
leitura, são três ações do jogo em ordem, e nenhuma delas tem botão que a ferramenta consiga achar e
clicar com honestidade. Ela só **age**, e só nisso.

## Agenda: toda semana, todo mês, ou um dia por mês

As automações sempre souberam duas formas de marcar hora: **a cada tantos minutos** e **uma vez
entre tais horários**. Agora a agenda inteira vive atrás de um botão que mostra o que já ficou
combinado:

```
[Parar · 24d 0h] vender   última sexta do mês · 20:00-21:00   ▾
```

Clicando nele, a parte de configurar abre — e tudo o que ela pede é escolher em listas:

| repetir | o que aparece |
| --- | --- |
| todo dia | nada mais: é o que já era |
| dias da semana | a lista dos sete, marque quantos quiser |
| dias do mês | a lista de 1 a 31, mais **último dia** |
| um dia por mês | *primeira / segunda / terceira / quarta / última* + o dia da semana |

"Uma vez por semana" é um dia marcado na lista; "vários dias na semana" são vários. Fechada, a
agenda volta a ser uma linha de texto que diz o combinado.

### Fechada por padrão, e por isso pode ser larga

A primeira versão disto pedia os dias num campo de texto — `última sexta`, `1, 15` — e o argumento
era o espaço: três painéis apertados não cabem sete caixinhas e dois seletores.

O argumento caiu quando a parte passou a ficar **fechada**. Quem configura uma agenda o faz poucas
vezes por ano; quem a lê, lê todo dia. Decorar uma sintaxe para usar três vezes por ano é o pior dos
dois mundos — e, com a configuração escondida atrás de um botão, não havia mais nada a economizar.

O texto continua sendo o formato guardado, só que agora quem o escreve são as listas. Isso tem uma
consequência boa: **o calendário não mudou nada**, os testes de mesa continuam valendo, e quem já
tinha escrito à mão não perde nada — as listas leem de volta. Uma mistura que as listas não sabem
representar (`seg, 15`, escrito à mão numa versão anterior) não é sobrescrita: apagar em silêncio o
que a pessoa montou seria pior do que não oferecer o controle.

### Larga, mas nunca mais larga do que o painel

"Pode ser larga" não é "pode ser infinita", e em 05/11/2026 foi. A caixa pedia a largura do
**conteúdo** em vez da do painel, e os cinco painéis que a usam medem entre 240 e 260 px: aberta no
Ginásio, ela saía pela borda direita e caía por cima da região de baixo. Com largura infinita, a
quebra de linha da caixa nunca tinha onde quebrar.

Agora ela está presa à largura de quem a hospeda, o resumo fechado cabe numa linha só — cortado com
reticências, e inteiro ao parar o mouse em cima — e cada região do Ginásio ocupa **duas alturas**:
em cima o que se lê de relance (o sinal, o nome, o ▶), em baixo e com a largura inteira a caixa que
só se abre para configurar.

No mesmo dia apareceu um defeito vizinho, e com a mesma raiz: cada painel tem uma regra
`#lioncode-x label` com **id**, e id ganha a uma regra de classe — o esconder das listas de dias era
desfeito por quem hospeda a caixa, e o Rampage mostrava as **três** listas ao mesmo tempo. O Ginásio
já tinha corrigido isso em casa; agora é o componente que defende o que é dele, uma vez só, em vez
de cinco painéis terem de se lembrar.

O campo de horários continua sendo texto, como sempre foi: `20:00-21:00`, e aceita mais de uma
janela por vírgula.

### O calendário é um só

As três ferramentas tinham a leitura de horários copiada linha por linha, uma da outra. Acrescentar
semana e mês em três cópias seria acrescentar o mesmo defeito em três lugares e corrigi-lo em dois.
Agora a conta inteira mora em `agenda.js`, e as funções são puras de propósito — é o que permite
exercitar virada de mês, ano bissexto e "dia 31" em `testes/agenda.test.mjs`, em vez de esperar o
calendário chegar lá para descobrir.

### As decisões que custaram pensar

**O dia que o mês não tem simplesmente não acontece.** `31` não existe em novembro nem em
fevereiro. Arrastar para o dia 1 seguinte seria agir num dia que ninguém pediu; recuar para o 30
seria o mesmo. Quem quer dizer "o fim do mês" escreve `último`.

**A última não é a quinta.** Um mês tem quatro ou cinco sextas. `última sexta` é a última de cada
mês, não um número fixo que às vezes não existe.

**O que não foi entendido fica marcado, e o relógio não liga.** Com as listas isto deixou de
acontecer — elas só escrevem o que o calendário entende —, mas a defesa ficou de pé para quem tem
texto de uma versão anterior. A primeira versão ignorava o pedaço ruim e, sem nenhuma regra válida,
"todo dia" era o resultado: quem escrevesse `última quarta` com um engano teria a automação rodando
**trinta vezes por mês** em vez de uma. Não agir é recuperável; agir trinta vezes não é.

**Ocorrência perdida fica perdida.** Computador desligado na segunda à noite: ao ligar na terça, a
automação não dispara "o que ficou devendo". Ela espera a próxima segunda. Disparar o atrasado seria
agir numa hora que ninguém escolheu, que é justamente o que estas janelas evitam.

**A distância passou a ser dita em dias.** Com `última sexta`, o botão mostrava
*"Parar · 576:29:43"* — isso não é um relógio, é um número. Acima de um dia conta-se em dias, e a
data aparece quando deixa de ser óbvia: *"30/10 às 20:43"*. O ginásio tinha o mesmo problema ao
contrário — dizia *"amanhã"* para qualquer coisa que não fosse hoje, inclusive para daqui a três
semanas.

Quem já tem uma agenda montada não perde nada: campo de dias vazio é todo dia, que é exatamente
como as três ferramentas se comportavam antes.

## Eventos: resgate diário num só lugar

O painel **Eventos** recebe uma hora no formato `HH:MM`. Ligado, ele consulta todos os eventos
suportados uma vez por dia naquele minuto e resgata cada missão concluída que ainda mostre
**Resgatar**. Também há **Resgatar agora** para conferir manualmente sem esperar o relógio.
O resgate é visível: abre a janela do evento, entra em **Missões diárias** e espera o intervalo
configurado (1,5 segundo por padrão) entre cada clique.

O primeiro adaptador é o **Halloween 2026**. Ele lê as três missões diárias — abates, capturas e
captura fantasiada — inclusive dias anteriores que continuem dentro do prazo de resgate. Cada
pedido leva uma chave de idempotência própria, para uma resposta repetida da rede não gastar ou
resgatar duas vezes.

Eventos futuros entram como novos adaptadores em `eventos-main.js`. O painel, a agenda diária, a
fila e o histórico de execução continuam únicos; assim a próxima automação de evento é construída
em cima desta, sem nascer outro relógio disputando o jogo.

#### A ponte espera haver quem ouça antes de falar

Medido no jogo logado em 26/10/2026, com **onze dias de recompensas por resgatar**: o painel dizia
`0 recompensa(s) pronta(s)` e `Nenhum evento suportado respondeu` em **todo** carregamento da
página. Não era a rede, nem o jogo: o `manifest` corre o bloco `ISOLATED` inteiro antes do bloco
`MAIN` — os dois em `document_idle` —, então o pedido do arranque era disparado antes de
`eventos-main.js` instalar o `addEventListener`. **Um `CustomEvent` sem ninguém a escutar não fica
em fila: perde-se.** O painel esperava os 60 segundos, desistia, e só tentava outra vez na hora
marcada.

Reproduzido assim: recarregar a página dava sempre a falha, e disparar o mesmo pedido à mão segundos
depois respondia na hora, com a lista completa.

Agora `eventos-main.js` **marca o DOM** (`documentElement.dataset.lioncodeEventos`) depois de
instalar o ouvinte, e todo pedido espera por essa marca antes de falar. Duas decisões aí dentro:

- **a marca fica no DOM, e não num evento.** Um "já estou aqui" disparado como evento teria o mesmo
  defeito ao contrário: perder-se-ia se o outro lado ainda não escutasse. Um atributo fica posto —
  quem chegar depois lê-o na mesma. O DOM é a única coisa que os dois mundos partilham;
- **espera-se, nunca se re-dispara.** Repetir o pedido até alguém responder resolveria a leitura,
  mas um `resgatar` repetido resgataria duas vezes. Esperar serve todos os pedidos e não arrisca
  nenhum.

E o painel deixou de dizer zero quando não sabe: sem leitura nenhuma ele escreve **"ainda não li os
eventos"**. Era essa frase que faltava para o defeito aparecer — `0 pronta(s)` com onze dias lá
dentro não deixava ninguém desconfiar.

#### A aba das missões chega depois da janela

Com a ponte consertada, o resgate ainda morria — agora com outra frase: *"não achei a aba Missões
diárias"*. O seletor estava certo o tempo todo. **Medido no jogo logado em 26/10/2026**, fechando e
reabrindo a janela para cronometrar: a `.seasonal-window` aparece aos **46 ms** e o primeiro
`.seasonal-nav button` só aos **409 ms**. O código procurava a aba na volta seguinte à janela e não
achava nada.

**Sexta ocorrência desta lição nesta extensão** — a loja do Mark, o inventário e as caçadas já
tinham passado por ela; este adaptador nasceu sem ela. A janela e o conteúdo já eram esperados com
`ate()`; a aba, no meio dos dois, é que não era. Agora é.

Os dois defeitos juntos explicam o sintoma inteiro: o primeiro cegava o painel (dizia zero), o
segundo matava o resgate. Encontrados com **onze dias de recompensas por resgatar**, todos resgatados
depois da correção.

A corrida da ponte não era só dos Eventos: **Raridades** e **Rampage** pedem no arranque pela mesma
via e tinham o mesmo defeito — a Raridades chegou a mostrar "o jogo não respondeu — recarregue a
página (F5)" com o jogo inteiro a funcionar. As três ponte levam agora a mesma marca no DOM
(`lioncodeEventos`, `lioncodeRaridades`, `lioncodeRampage`), posta depois do ouvinte e esperada
antes de cada pedido.

### World Boss

Com **entrar no World Boss quando abrir** marcado e o módulo Eventos iniciado, a extensão consulta
o estado oficial da raid a cada 30 segundos. Ela não depende do fuso horário do computador: só age
quando o jogo publicar o World Boss como agendado, em preparação, aguardando jogador ou ativo.

A ordem é fixa: **pausa a caçada → confirma a chegada à cidade → monta o time salvo escolhido →
abre o World Boss → confirma a participação ou entra na fila**. Com *equipe atual*, nenhuma troca é
feita. Uma participação já confirmada e uma posição já ocupada na fila
não são clicadas novamente. Quando a vaga for liberada, o próprio sistema de fila do jogo conclui a
entrada. Quando a raid termina, a extensão restaura o time anterior e retoma a mesma caçada.

## Cassino: comprar Eevees até a quantidade que você pedir

Você diz quantos Eevees quer e ela compra, parando sozinha quando o dinheiro acaba.

O Cassino vende uma Eevee de raridade sorteada por **250.000 dólares**, e o seletor dele aceita
**no máximo 10 por compra**. Então 25 Eevees são três compras — 10, 10 e 5 —, e é assim que ela faz.

**O Cassino precisa estar aberto no jogo**, com o seu personagem ao lado do NPC. Ela não leva o seu
boneco a lugar nenhum: andar pelo mapa é coisa sua, e uma ferramenta que mexesse no seu personagem
faria coisas que você não viu pedir.

### A confirmação é onde ela desconfia

Clicar em COMPRAR EEVEE não compra: o jogo abre uma caixa perguntando *"Comprar 10 Eevee
misteriosas por 2.500.000 dólares?"*. Ela confirma — mas **só uma caixa cuja quantidade escrita
bate com a que aquele clique pediu**. Uma caixa dizendo 10 quando se pediu 5 é cancelada e a
compra para: ou a tela mudou por baixo, ou há outra coisa ali, e nos dois casos confirmar seria
assinar sem ler. Cada unidade são 250.000.

### Os dois botões do sorteio

Depois de cada compra o jogo mostra as Eevees sorteadas e oferece **COMPRAR NOVAMENTE** e
**FECHAR**. O nome do primeiro engana, e para o seu lado:

- **COMPRAR NOVAMENTE não cobra.** Ele devolve a tela de escolha com a última quantidade posta. É
  por aí que ela continua, e é de graça;
- **FECHAR fecha o Cassino inteiro**, não o sorteio. A janela some e só o NPC a traz de volta. Ela
  nunca usa esse botão.

### A espera entre uma compra e a seguinte

O jogo vira as cartas do sorteio uma a uma, por conta própria, e os botões só aparecem no fim —
um lote de 10 demora dez vezes mais do que um lote de 1. Não é animação de CSS e não há como
encurtar de fora: ela espera o botão aparecer, até meio minuto, em vez de desistir achando que a
tela não respondeu.

### Pular a animação do sorteio

Uma caixinha no painel, **desligada por padrão**. Marcada, as cartas aparecem viradas na hora.

Ela é o único lugar deste pacote que **substitui uma função do jogo** — e por isso vem desligada e
está escrita aqui em vez de acontecer calada. O que entra no lugar é a cópia exata do atalho que o
próprio jogo já usa: a primeira linha da animação dele é "se o movimento estiver reduzido, mostre
a carta e saia". Quem liga **Efeitos de animação → desligado** nas configurações de acessibilidade
do Windows consegue o mesmo efeito sem extensão nenhuma, só que para todos os sites.

Desmarcar vale na hora, inclusive no meio de uma compra: a escolha é lida a cada carta, não uma vez
ao abrir o jogo. E só o sorteio do Cassino é trocado — evolução, shiny, subida de nível, pesca e as
outras seguem como o jogo as escreveu.

Vale pelo tempo: cada carta leva 1.660 ms e elas viram uma depois da outra, então um lote de 10 são
cerca de 17 segundos. Em 500 Eevees, são 50 lotes — perto de catorze minutos só de animação.

### Como ela sabe que acabou o dinheiro

Lendo o saldo antes de cada rodada. Se o saldo não paga nem um Eevee, ela para e diz onde parou.
Ela **não** tenta comprar para ver se o jogo recusa: um erro no meio de uma compra é ambíguo demais
para servir de sinal, e tentar é arriscar comprar sem querer.

E a conta de quantos foram comprados vem do **saldo que saiu**, não dos cliques que ela deu. Se o
saldo não mexeu, ela para e avisa em vez de seguir contando o que não aconteceu — foi o que
aconteceu no primeiro teste real, e ela disse "parei em 0" em vez de inventar 10.

### O que ela nunca toca

A loja de diamantes mora escondida no mesmo DOM do jogo, e os botões dela também dizem "Comprar".
Por isso aqui nada é procurado por texto solto na página nem por posição na tela: tudo é procurado
**dentro da janela do Cassino**, pela classe própria dela. A máquina de apostas continua fora do
alcance, como em todo o pacote.

## A fila: uma ferramenta de cada vez

Três relógios automáticos vivem neste pacote — a venda, a compra e o ginásio. Até aqui cada
ferramenta só se protegia **de si mesma**: a venda não começava duas vendas, o ginásio não começava
dois ginásios, e nenhuma sabia que as outras existiam. Com três relógios no ar, o cruzamento não era
hipótese, era questão de tempo. E o pior deles é calado:

- o ginásio dá **dois F5** no meio da corrida. Uma venda a meio caminho morre ali sem dizer nada, e
  só volta a ser tentada no intervalo seguinte;
- o ginásio fecha os menus da barra de cima e as janelas abertas para conseguir abrir a dele. A
  janela que ele fecha pode ser a loja que a compra estava usando;
- venda e compra disputam a mesma loja do Mark, cada uma lendo uma mochila que a outra está mudando.

Agora há uma fila. Quem quer agir pede a vez, e espera a sua — em ordem de chegada. O painel que
espera diz por quem: *"Esperando o Ginásio do dia terminar…"*, porque um painel que espera é
indistinguível de um painel travado.

### Por que a vez mora na `sessionStorage`

Duas exigências ao mesmo tempo, e só ela atende as duas.

**Tem de atravessar o F5.** O ginásio recarrega a página de propósito, duas vezes por corrida, e a
vez tem de continuar sendo dele do outro lado — senão a venda entra entre a recarga e a retomada,
que é exatamente a fresta que a fila existe para fechar.

**Tem de ser por aba.** O LionMultInstance abre várias janelas do jogo ao mesmo tempo. Uma fila
guardada no `localStorage` seria compartilhada, e a instância A ficaria esperando pela B sem razão
nenhuma.

### E se alguém morrer segurando a vez

Quem está com ela bate de dois em dois segundos. Sem batida por 45 segundos, a vez é dada por
abandonada e a próxima entra. O número não é arbitrário: tem de ser maior que a recarga mais lenta
do ginásio — durante o F5 ninguém bate, e ele ainda espera a tela limpar, até 15 segundos. Curto
demais, a venda rouba a vez no meio da recarga; longo demais, um erro segura a fila.

Medido em `testes/banca-vez.html`, que atravessa um F5 de verdade — e que acusa a falha nos dois
sentidos: tirando a proteção da travessia, a banca diz *"é de: ninguém"* e uma venda nova entra no
meio da recarga.

## Levar a configuração para outra conta

A venda, a compra, a Arena, as **Caçadas** e a **Escada** têm **Exportar** e **Importar** no
rodapé. O mesmo jogo corre em várias
janelas do LionMultInstance, uma por conta, e cada janela tem o seu próprio armazenamento: deixar a
venda do jeito certo numa conta e repetir a mão em todas as outras — raridades, teto, lote, horários,
dias — é trabalho que ninguém quer fazer duas vezes, e é trabalho em que se erra. Exporta de uma,
importa nas outras. De quebra, é a única cópia de segurança que estas configurações têm.

O arquivo é um JSON com a data no nome: `venda-rapida-config-2026-10-06.json`. Se o navegador
recusar o download, a configuração vai para a área de transferência, que entre duas janelas do
LionMultInstance serve igual.

### O que viaja, e o que fica

Viaja o que **você** escolheu: as raridades marcadas, o teto, o lote, as caixinhas, o modo e a
agenda; na compra, os alvos de cada item e a variação.

Fica o que a extensão descobriu sozinha — o catálogo da loja, o estoque, o saldo, a contagem da
última lista. São retratos do jogo **daquela** conta, e levar o retrato de uma para a outra seria
mostrar números que não são dela. A próxima atualização da mochila os refaz.

E fica o carimbo da última rodada. Ele é estado do relógio, não configuração: importá-lo faria a
janela de hoje passar por já usada, e a rodada de hoje simplesmente não aconteceria — sem erro
nenhum na tela.

### A escada, e as duas coisas dela que não viajam

Da escada viajam os degraus, o "formar em Lv", a subida de N em N, o modo, o que fazer com a
equipe toda formada (com o destino ou a fila de times), a resposta guardada do fim da fila e, no
modo de grupo, as caçadas em ordem, os turnos e os níveis.

Ela chega **parada** na janela nova. Importar uma escada ligada poria a outra conta a andar sem
ninguém ter mandado, e o "degrau já aplicado" faria a janela nova achar que já tinha viajado —
ficaria parada no primeiro degrau, calada e com razão.

**A pedra da XP não viaja.** Quem tem a pedra é guardado pelo `data-creature-id` de um Pokémon
*daquela* conta: noutra janela esse id não existe — ou, pior, existe e é outro bicho. Os turnos
chegam com os times e sem a pedra, e o painel diz isso ao importar, em vez de apontar calado para
o Pokémon errado.

**Os times guardados também não viajam, e não é esquecimento:** um time guardado é uma lista de
ids de Pokémon da conta onde foi guardado, e levá-la para outra conta seria levar bichos que não
existem lá. O que a escada leva são os **nomes** dos times na fila — guarde times com os mesmos
nomes na janela nova e a fila volta a fazer sentido. A escada já recusa um nome que não exista
nesta conta, e diz qual é.

### Nas Caçadas, o que viaja são os atalhos

Viaja a lista que você guardou: nome, nível, aba, região, modo, tipo e o time de cada atalho. Era
exatamente para isto que a lista inteira do jogo passou a ser lida — guardar nove atalhos à mão numa
conta nova são nove viagens pelo mapa.

Fica o **catálogo**: ele é o retrato que a extensão tirou do jogo, não escolha de ninguém, e cada
janela relê o seu sozinha a cada 24 horas (ou no `↻`). Fica também a **Expedição**, que é uma
entrada fixa e aparece sozinha em qualquer conta — exportá-la seria mandar uma cópia que envelhece.

Na entrada, um atalho sem nome não é atalho, um nome repetido não vira dois e o arquivo para nas
cem primeiras caçadas. O **nome do time** que não existir na conta que recebe **não é apagado**: a
lista já o marca com *(não guardado)* ao lado, e apagar em silêncio seria pior do que mostrar o que
falta.

### As duas recusas

**Um arquivo da compra não entra na venda.** São duas configurações com campos parecidos e
significados diferentes; aplicar uma na outra passaria calado e só apareceria no dia em que a
automação agisse na hora errada. O pacote carrega o nome da ferramenta, e a mensagem diz de qual
ele é — *"arquivo errado"* manda procurar no escuro.

**Só entra o que a ferramenta reconhece.** Quem aplica é ela, campo a campo, e não o importador
escrevendo no armazenamento o que vier escrito: um JSON editado à mão não vira um teto de `abc`, nem
uma raridade que esta extensão não vende, nem um alvo negativo, nem uma chave qualquer no
`localStorage` do jogo.

E não se importa no meio de uma rodada: trocar o teto, o lote ou os alvos com a automação já
correndo por eles seria mudar as regras no meio do jogo — e a venda não tem desfazer.

Medido em `testes/banca-config.html`, que exporta, mexe em tudo, importa de volta e confere a tela,
o armazenamento e as recusas — sem baixar nada: o clique do download é interceptado e o conteúdo é
lido do próprio `blob:` que a extensão criou.

## Senha: quando a extensão é recarregada por baixo da aba

Recarregar a extensão — em `chrome://extensions`, ou reinstalando o pacote pela loja — **não mexe
nas abas já abertas**. O script antigo continua a correr, com os botões na tela, mas perde a
ligação à extensão. Dali em diante toda ida ao `chrome.storage` atira `Extension context
invalidated.`, e era isso que aparecia no botão: um erro em jargão, a senha digitada a não ir para
lado nenhum — e os campos a fechar por cima, levando embora o que tinha acabado de ser escrito.

Três consertos, todos medidos em `testes/banca-senha.html`, que tem um `chrome.storage` de mentira
que se pode estragar de propósito:

- **a ligação caída é reconhecida**, por `chrome.runtime.id`, que é o sinal que o próprio navegador
  usa. O aviso chega quando a caixa aparece, antes de alguém digitar, e diz o que fazer —
  *"recarregue a página (F5)"* — em vez de citar o erro. Esse aviso **não some sozinho**: nada
  naquela aba volta a funcionar até o F5, e um aviso que desaparece convida a tentar de novo;
- **um erro não fecha mais os campos.** A senha ficava sem ser guardada *e* sumia da tela;
- **calado também é falha.** Com a ligação caída há chamadas que não atiram nada: simplesmente
  nunca respondem. Sem prazo o botão ficava mudo para sempre. Agora há cinco segundos e, passados
  eles, *"o armazenamento não respondeu"*.

Nada se perde num desses episódios: o que já estava guardado continua guardado, do outro lado do
F5. O que se perdia era o que fosse digitado **depois** do erro.

### Por que não cair para o localStorage

Pareceria resiliência e seriam duas coisas ruins ao mesmo tempo. O `chrome.storage` é da extensão;
o localStorage é da origem, e a página do jogo lê tudo o que estiver lá — a senha passaria a ser
legível pelo próprio jogo. E a carga seguinte, já com a extensão viva, leria do `chrome.storage` e
diria *"nada guardado"*: guardar num lugar e ler de outro é pior do que dizer que falhou.

### Por que a Senha perdia a configuração a cada versão

Medido em **03/11/2026**, e a causa não estava nesta extensão: estava em como ela é instalada.

O LionMultInstance grava **cada versão na sua própria pasta** (`extension-store.ts`: *"Pasta por
versao: uma janela que ainda usa a versao antiga nao para de funcionar no meio"*), e o Chromium
deriva o **ID de uma extensão descompactada a partir do caminho**. Pasta nova a cada versão → ID
novo → `chrome.storage.local` vazio. Nada se perdia de verdade: ficava na gaveta do ID antigo.

E só a Senha sofria disso porque **só ela usa `chrome.storage`**. As outras dezassete ferramentas
guardam tetos, horários e posições no `localStorage` do site do jogo, que é por origem e não liga
nenhuma para o ID da extensão. A Senha é diferente de propósito: ali está uma senha, e o
`localStorage` do jogo **é legível pelo JavaScript da própria página**. Mudá-la para lá resolveria
o sintoma e poria o segredo ao alcance de qualquer script do site — por isso não foi esse o
caminho.

A correção é o campo **`key`** no `manifest.json`: com ele o Chromium deriva o ID **da chave**, e
não do caminho. As pastas por versão continuam como estão, e o armazenamento atravessa as
atualizações. O ID fixo passa a ser `bbcijmobchbblfofkanefakkfbebaifn`, e dá para conferir na
página de extensões.

Duas coisas que ficam ditas: ao fixar o ID, o que estivesse guardado **antes** se perde uma última
vez; e o `key` é só a metade pública de um par RSA — não assina nem autentica nada aqui, serve de
nome.


## O que não aparece na mochila é zero

A mochila só lista o que existe: item zerado não aparece nela. A extensão lia essa ausência como
"não sei quanto tenho" e pulava o item — então justamente o que acabou, que é o que mais precisa de
reposição, era o único que nunca era comprado. Agora, **com a mochila lida**, o que não aparece vale
zero. Sem leitura nenhuma continua sendo "não sei": aí a ausência valeria para tudo, e o alvo
inteiro seria comprado por engano.

Depois de comprar, a mochila é lida de novo. Sem isso o painel seguiria mostrando os números de
antes da compra, e a rodada seguinte decidiria em cima deles.

## Janela já fechada não se fecha de novo

O jogo deixa a janela fechada no DOM, invisível, com o botão de fechar ainda dentro. Clicar nesse
`✕` de uma janela que já saiu da tela convence o jogo de que há uma janela aberta, e a partir daí
ele recusa qualquer outra — Caçadas, Inventário, Pacote — com *"Não foi possível abrir esta janela
agora"*, até um F5.

As duas extensões faziam isso ao limpar popups antes de agir. Agora só fecham o que está mesmo na
tela: o painel precisa ter largura, e o `✕` também.

**E o Times repetiu o erro mesmo com isto escrito aqui.** Ele conferia o fechamento por
`isConnected` — que continua verdadeiro numa janela fechada —, concluía que o clique tinha falhado e
clicava de novo, até três vezes. Era a própria ferramenta provocando o travamento que depois
relatava como defeito do jogo, e que aparecia "depois de usar umas três vezes".

Daí as duas regras, agora com teste de guarda: o critério é a janela **sair da tela**, nunca sair do
DOM; e não existe segunda tentativa. Se o clique não fechou, insistir é pior do que falhar.

## Arena de Defesa: os cinco ataques do dia, sozinha

As cinco tentativas diárias da arena rendem pontos e acabam à meia-noite de Brasília. A ferramenta
faz a rodada inteira dentro de uma **janela de horário** que você marca — 13h-15h, por exemplo —, num
instante sorteado lá dentro, e aí dá os cinco ataques seguidos, com um **intervalo sorteado entre
dois valores em segundos** que também são seus.

O ciclo é o da tela, clique por clique: abre a janela da arena pela barra de cima, escolhe um rival
da lista, carrega na tela de preparação o **ataque salvo** que você nomeou no painel (`pvp1`, ou só
o número do slot), confirma, assiste à batalha e clica em "Voltar ao local anterior" no fim. Quando
os rivais da lista acabam, ela **atualiza a lista de graça** e continua, que é exatamente o que você
faria: três ataques, um refresh, mais dois.

### Ela não compra nada, e isso está no código em três lugares

O jogo vende entrada extra a 25 diamantes e cobra pela atualização depois das três grátis. Nada
disso é alcançável daqui:

- a **ponte não sabe atacar**. `attackPvPDefense` e `refreshPvPDefenseOpponents` existem na mesma
  API que ela lê, e ficam de fora: uma ponte que soubesse atacar punha a ação mais cara do jogo a um
  evento de distância de qualquer engano. Ela só lê;
- a licença para atualizar é o `payment` da API, lido **antes** do clique — e nunca o texto do
  botão. Ler "grátis" de uma string para decidir se uma coisa custa diamante é apostar numa tradução;
- as entradas compradas não existem no código: a palavra `extra_` não aparece nele.

Acabou o de graça, ela para e diz por quê.

### A janela tem quatro abas, e lista vazia não é janela fechada

A janela da arena tem quatro abas, e o jogo deixa-a no "Histórico" assim que uma batalha acaba. Fora
da aba "Atacar" não existe um único cartão de rival no DOM — então a ferramenta volta para lá antes
de cada ataque e logo depois de cada resultado, escolhendo a aba pelo endereço dela e não pelo texto
do botão ("Atacar" é também o botão que gasta a tentativa na tela de preparação).

E **uma preparação que ficou aberta não é a lista**. Medido no jogo do dono em 13/10/2026: o painel
dizia *"n4th: o botão de atacar n4th sumiu da lista"* — e não tinha sumido nada. A janela estava
parada na tela de preparação de uma tentativa anterior; lá não existe barra de abas, então não havia
aba para clicar e a lista nunca voltava. Agora ela sai de lá pelo "Voltar" (que não gasta tentativa
nenhuma — quem gasta é o botão ao lado) e só então procura a aba.

E o cartão do rival **espera-se**, em vez de ser exigido no primeiro instante: entre trocar de aba e
a lista pintar há um intervalo, e ele não é zero. Até a 1.18.3 quem esperava era a abertura da
janela, que só a dava por aberta quando houvesse ao menos um rival na tela; tirada essa espera — por
boas razões, lista vazia não é janela fechada — faltava pôr a paciência onde ela faz falta.

O que ela confere depois de trocar de aba é **a aba**, e não a lista. Até a 1.18.2 ela esperava oito
segundos por um cartão de rival e, não vindo nenhum, o painel anunciava "Não consegui abrir a janela
da Arena de Defesa" — com a janela aberta na sua frente. Lista vazia não é janela fechada: é uma
rodada sem rival à vista, e quem sabe dizer isso é quem lê a arena pela API, ainda com as
atualizações de graça na mão.

### Quem te vence fica de fora até a temporada virar

Você pediu para pular a defesa que te ganhou e não entrar mais nela. Guarda-se o `trainer_id` — o
nome de um treinador muda, o id não — e a lista limpa-se sozinha quando a `season.id` muda, que é o
único momento em que o jogo recomeça de verdade (a temporada é `reset_mode: "hard"`). No painel ela
aparece inteira, com um `×` em cada um para dar outra chance a quem você quiser, e um botão de
limpar tudo.

Quando a lista nova vem cheia de gente que já te venceu, ela atualiza outra vez — **enquanto for de
graça**. Desistir na primeira deixaria tentativas por usar com atualizações grátis ainda na mão.

### Quem diz que o ataque aconteceu é a arena, e não a tela

Pedido pelo dono em **13/10/2026**: *"ele tá dizendo que atacou as 5 vezes sendo que só uma vez foi
bem sucedida"*. Até aí a prova de que houve batalha era a tela — apareceu o `.pokeidle-pvp-battle`,
apareceu o `.pvp-result` —, e tela é o que mais mente: um resultado da batalha anterior que não se
fechou responde "sim" ao primeiro olhar, e daí em diante cada volta do laço marca um ataque que não
aconteceu.

O contador de tentativas da própria arena não tem como mentir: ele só anda quando o jogo gasta uma.
Então, acabada a batalha, ela compara o contador com o de antes do clique. Não andou, não houve
ataque: não se marca vitória nem derrota, **não se barra o rival** — que ficaria de fora até a
temporada virar por causa de uma derrota que nunca houve — e a rodada para dizendo exatamente isso,
com os números à vista: *"a arena não registrou este ataque — as tentativas continuam em 1 de 5"*.

Não conseguindo ler o estado, ela não inventa: cai no caminho de sempre, que já decide pela classe
da tela quando os pontos não se mexem.

E o resultado da batalha anterior **sai da frente antes de começar a seguinte**. Ele já se fechava no
fim de cada batalha, mas um clique perdido ali deixava-o na tela. Fechá-lo é barato; confundir os
dois custa uma vitória marcada como derrota e um rival barrado por uma temporada inteira.

### Ganhou ou perdeu, quem diz é o placar

A tela traz `.pvp-result.is-win` na vitória, e seria o sinal óbvio. Mas a classe da derrota não foi
medida, e tratar "não é `is-win`" como derrota faria uma classe renomeada barrar a lista inteira de
rivais, uma por rodada, em silêncio. Por isso quem decide é a **diferença de pontos do perfil**,
lida pela API antes e depois do combate: subiu, ganhou. A classe entra só como segunda opinião, para
o caso improvável de os pontos não se mexerem.

### Na expedição ela espera, e a rodada fica a dever

A expedição dura duas horas a cada quatro, tem CAPTCHA para entrar e você só está lá porque quis.
Uma janela de 13h-15h cai dentro dela com facilidade — e um combate de arena no meio podia tirá-lo
de lá, coisa que eu não medi e não vou medir às suas custas.

Então a Arena faz o que a Escada já fazia: espera. Mas espera de um jeito que não lhe custa o dia —
quando a expedição acaba, ela faz a rodada **mesmo que a janela de horário já tenha fechado**. As
tentativas só se perdem à meia-noite de Brasília, então o dia ainda dá para recuperar.

O prazo dessa dívida é o `resets_at` da própria arena, guardado como instante na hora de adiar.
Assim a batida seguinte decide com um `Date.now()` e sem perguntar nada à API — e a dívida morre
sozinha quando o dia vira, em vez de disparar de madrugada e gastar a rodada do dia seguinte sem
ninguém pedir. É a mesma regra do calendário: ocorrência perdida fica perdida.

A expedição é conferida no início da rodada **e antes de cada ataque**, porque ela abre de quatro em
quatro horas e você pode entrar nela no meio de uma rodada de quinze minutos. Nesse caso o que sobra
fica a dever, como a rodada inteira ficaria.

O instante dentro da janela é sorteado **uma vez por ocorrência**. A Arena guarda esse instante em
memória e cada batida apenas confere quanto falta. Antes, ela fazia um novo sorteio a cada vinte
segundos, sempre contado do novo “agora”; o alvo fugia continuamente para a frente, então “Atacar
agora” funcionava, mas a rodada diária nunca começava sozinha.

### A vez é pedida por ataque, e não pela rodada inteira

A batalha joga-se sozinha — os golpes saem sem ninguém clicar e o pokémon derrotado é substituído
sem input — mas **demora**: 30 segundos de contagem e até 210 de combate, medidos no jogo. Cinco
ataques com os seus intervalos passam facilmente dos quinze minutos.

Segurar a fila esse tempo todo pararia a Escada, o ginásio e a venda por uma coisa que não tem pressa
nenhuma. Então ela pede a vez para **cada ataque** e solta-a antes do intervalo: entre um combate e
outro, a fila fica livre para quem precisar.

### Duas coisas medidas que não se adivinham

**Entrar na tela de preparação não gasta tentativa.** Conferido com a API antes e depois: quem gasta
é o "Atacar" de lá dentro. É o que permite à ferramenta conferir a tela — e sair pelo "Voltar" sem
custo nenhum quando o ataque salvo que você escolheu não dá para carregar. Atacar com outra equipe
gastaria a tentativa na mesma, e você pediu aquele time por algum motivo.

**O `✕` da janela da arena não é um botão.** É um `<div>`, e `click()` nele não fecha nada — o jogo
escuta o `pointerdown`. Nos botões o `click()` basta, e é o que se usa; só ali vai a sequência
inteira que um rato faz.

**A janela tem quatro abas, e só uma delas tem rivais.** `Atacar`, `Defesa e formações`,
`Histórico` e `Ranking` — e fora da primeira não existe um único cartão de rival no DOM. O jogo
larga a janela no **Histórico** assim que uma batalha acaba, então a ferramenta voltava ao ataque
seguinte a procurar cartões numa tela que não os tem; e, com a janela já aberta ali, o `abrirJanela`
dava-a por fechada e mexia no menu de cima, que a fecharia de verdade.

Agora ela garante a aba `Atacar` **logo depois de cada resultado** e **antes de cada ataque**, e a
aba escolhe-se pelo endereço (`data-defense-view="opponents"`), não pelo texto do botão: "Atacar" é
também o que diz o botão que gasta a tentativa na tela de preparação. Nas telas sem barra de abas —
preparação e batalha — não há o que trocar, e medir isso foi o que mostrou que ali não há `nav`.

**A tela de preparação reconhece-se pelo que tem, e não pelo que diz.** A primeira versão
confirmava a abertura procurando *"Ataque contra <nome>"* no `h3` do cabeçalho — e falhava sempre,
com a tela aberta à frente dela: no jogo aquele título é um `h2`, e o `h3` daquele cabeçalho é o
`ESCOLHIDOS · 6/6`. Trocar um seletor de título por outro era repetir o erro. O que vale é haver os
ataques salvos para carregar e o botão que confirma — que é exatamente o que os passos seguintes
vão usar — e já não haver a lista de rivais, que é a outra tela da mesma janela.

### Minimizada, os comandos ficam

Como na Escada: o `–` esconde o **corpo** do painel, e `Iniciar`/`Parar` e `Atacar agora` deixaram
de morar lá dentro. São os mesmos botões, não uma cópia — duas cópias seriam duas verdades sobre o
mesmo estado. Minimizada, a etiqueta fica assim:

```
ARE                □ ×
● em 42 min
[ Parar ] [ Atacar agora ]
```

### O atalho é Alt+M, com Shift para mostrar

É a única ferramenta do pacote que usa a mesma tecla para as duas coisas, e não por gosto: de A a Z
não sobrava mais nenhum par. As outras onze levaram vinte e tantas letras, o menu tem o Alt+Q, o
Alt+R é do próprio LionMultInstance e o Alt+Z/Alt+X esconde tudo de uma vez.

## Uma quebrada não leva as outras

Cada ferramenta continua sendo o seu próprio arquivo, carregado pelo navegador por conta própria, e
é iniciada dentro de um `try`. Se uma estourar, as outras seguem funcionando e o menu mostra o erro
ao lado do nome dela, em vez de ela sumir sem explicação.

Esse era o maior risco de juntar cinco extensões numa só, e é a razão de o pacote não ser um
arquivo gigante.

## Por que "Sem gráfico" é diferente

Ela roda no mundo da própria página (`world: "MAIN"` no manifest), porque precisa alcançar o
desenho do jogo. De lá ela não enxerga o menu — são dois `globalThis` separados —, e o que os dois
lados partilham é o `localStorage`. Por isso ela lê a sua escolha na carga: **ligar e desligar essa
vale a partir da próxima carga da página**, nunca na hora.

### A caçada é cortada de outro jeito

O mapa é desenho do motor, e some escondendo o `_spriteset`. A caçada **não é**: ela é feita de
elementos comuns da página, animados por CSS — os lutadores são `span.platform-hunt__sprite` com a
figura em `background-position`, e o fundo é um `div.platform-hunt__backdrop` com um parallax que
nunca para. Esconder o `_spriteset` não os alcança, e era por isso que o Alt+G parecia não fazer
nada dentro de uma caçada.

Agora a ferramenta também põe um estilo na página, e ele é deliberadamente desigual:

- **o fundo sai** (`display:none`). É a maior área de pixels da tela e a única coisa que se mexia
  sozinha o tempo todo;
- **os pokémon ficam, parados**. A animação do jogo é um `steps(2)`, então tirá-la congela a figura
  no quadro em que está. Quem está farmando precisa ver se o pokémon morreu, o HP e a pokébola — e
  isso continua na tela.

Medido numa máquina pequena em 08/10/2026, com uma caçada em andamento: com tudo animado a CPU
ociosa ficava entre 9% e 18%; com o corte, entre 28% e 71%. Numa máquina folgada a diferença não
aparece — isto é para quem joga em hardware apertado.

## O que o pacote acessa

O mesmo que as cinco acessavam, nada a mais: a página do jogo, para achar a loja do Mark, os
campos de login e os popups; e o armazenamento local, para guardar as suas escolhas. Nenhuma
chamada de rede, nenhum servidor, nenhuma conta.

A senha continua guardada em texto puro, como antes. Serve para este jogo e nada mais.

## Onde funciona

`pokepixel.nietore.com`, e só.

Até a 1.10.0 o pacote também se declarava em `poke.idleworld.online`. Saiu na 1.11.0: aquilo é
outro jogo — feito em Next.js, sem o motor nem a API de que estas ferramentas vivem —, e o que
carregava lá era um menu que não fazia nada. Cada jogo passa a ter o seu pacote, declarando só o
seu site. É isso que impede dois pacotes de se injetarem na mesma página e disputarem os atalhos.

As cinco extensões avulsas continuam publicadas e funcionando para quem já as usa; elas é que não
recebem mais novidades. Não instale as duas coisas na mesma janela: cada ferramenta apareceria duas
vezes.

## Instalação

Pela loja de extensões do LionMultInstance, ou à mão: baixe o `.zip` da
[última release](../../releases/latest), descompacte numa pasta e aponte a extensão da janela para
ela.

Ao lado do `.zip` há um arquivo `.sha256`, para conferir que o pacote baixado é exatamente o que
foi publicado aqui.
