/**
 * A taxonomia é o esqueleto do site: cada análise, comparativo e guia pertence
 * a exatamente uma categoria. Comece com poucas e só abra uma nova quando houver
 * três peças para ela — categoria vazia é página fina aos olhos do Google.
 */
export type Categoria = {
  slug: string;
  nome: string;
  descricao: string;
  /**
   * Meta description, quando a `descricao` da pagina nao serve para o
   * resultado de busca: curta demais (o Google completa com um trecho
   * qualquer) ou acima de 160 caracteres (ele corta no meio). Opcional.
   */
  descricaoSeo?: string;
  /** Pergunta que o leitor faz antes de comprar. Guia o ângulo das análises. */
  dorPrincipal: string;
  /**
   * Por que a categoria fechou no número em que fechou. Só preencher quando ela
   * parou porque a documentação acabou — não quando ainda está em apuração, que
   * é outra coisa e não deve ser anunciada como parada. A contagem não entra
   * aqui: a página conta os produtos sozinha, para os dois nunca divergirem.
   */
  porQueParou?: string;
};

export const categorias: Categoria[] = [
  {
    slug: "energia",
    nome: "Energia e carregamento",
    descricao: "Powerbanks, carregadores, cabos e tudo que mantém o celular vivo fora de casa.",
    dorPrincipal: "Vai aguentar o dia inteiro sem virar peso morto na mochila?",
    porQueParou:
      "Carregador e powerbank são o território do vendedor sem marca. Na lista geral de Carregadores da Amazon, sete dos trinta mais vendidos tinham fabricante identificável; foi preciso descer para Carregadores Portáteis, onde são vinte e dois, e é de lá que vem a maior parte destes. A Geonav, quarta do ranking, estava com o site fora do ar na apuração — volta quando voltar.",
  },
  {
    slug: "audio",
    nome: "Áudio",
    descricao: "Fones sem fio, fones com fio, caixas de som e microfones.",
    descricaoSeo:
      "Fones sem fio, fones com fio, caixas de som e microfones comparados pela ficha oficial: bateria, proteção contra água e o que a marca não publica.",
    dorPrincipal: "O cancelamento de ruído funciona no ônibus ou só no vídeo do fabricante?",
  },
  {
    slug: "perifericos",
    nome: "Periféricos",
    descricao: "Teclados, mouses, webcams e o que fica entre você e o computador.",
    descricaoSeo:
      "Teclados, mouses e webcams comparados pela ficha oficial do fabricante: conexão, DPI, pilha, peso e o que cada marca deixa de publicar.",
    dorPrincipal: "Aguenta oito horas por dia sem cansar a mão?",
    porQueParou:
      "Mousepad ficou de fora de propósito: ocupa um terço da lista de mais vendidos e não tem campo comparável além do tamanho. Do resto do ranking, Logitech e Multilaser são as que publicam ficha aberta, campo a campo. HP, Dell, Redragon, C3Tech e Fortrek aparecem bem colocadas e não têm página de produto com especificação legível — sem isso não há ficha, só o título do anúncio, que não é fonte.",
  },
  {
    slug: "monitores",
    nome: "Monitores",
    descricao: "Monitores de computador, com a taxa, o painel e o tempo de resposta como o fabricante declara — e em que condição.",
    dorPrincipal: "O \"1 ms\" é GtG ou MPRT, e os 144 Hz precisam de overclock?",
  },
  {
    slug: "armazenamento",
    nome: "Armazenamento",
    descricao:
      "Pen drives, SSDs internos e externos, HDs portáteis e cartões — com a velocidade de escrita ao lado da de leitura, quando o fabricante publica as duas.",
    dorPrincipal: "O número da caixa é de leitura. Quanto tempo leva para copiar para dentro?",
    porQueParou:
      "Duas marcas, SanDisk e Kingston, são as que publicam ficha aberta e campo a campo. A Seagate divulga especificação só em PDF de imagem, sem texto dentro. Toshiba, Western Digital, ADATA e Multilaser continuam em apuração. Preferimos parar aqui a completar a lista com fichas que a documentação não sustenta.",
  },
  {
    slug: "conectividade",
    nome: "Redes e Wi-Fi",
    descricao:
      "Roteadores, repetidores, sistemas mesh e adaptadores — com o número do nome desmontado banda por banda.",
    dorPrincipal: "O \"AX3000\" do nome é a soma das duas bandas. Quanto sai de verdade em uma?",
  },
  {
    slug: "casa-conectada",
    nome: "Casa conectada",
    descricao: "Tomadas inteligentes, lâmpadas, câmeras e assistentes de voz.",
    descricaoSeo:
      "Tomadas inteligentes, lâmpadas, câmeras Wi-Fi e assistentes de voz comparados pela ficha oficial: aplicativo, nuvem, garantia e o que falta.",
    dorPrincipal: "Funciona com o aplicativo que você já usa ou obriga a instalar mais um?",
    porQueParou:
      "Casa inteligente não é uma lista de mais vendidos na Amazon Brasil: tomada e lâmpada aparecem em Elétrica e Iluminação, câmera em Proteção e Segurança. Em cada uma dessas listas, os aparelhos conectados são três a cinco entre vinte — o resto é extensão, adaptador e luva. Estes são os que sobraram com fabricante e ficha publicada.",
  },
  {
    slug: "cftv",
    nome: "Câmeras e gravadores (CFTV)",
    descricao:
      "DVRs, câmeras cabeadas e o que o projeto pede junto — HD e cartão de vigilância, fonte 12 V —, com a resolução que o gravador grava de fato ao lado da que a caixa anuncia.",
    descricaoSeo:
      "DVRs, câmeras cabeadas, HD de vigilância e fonte 12 V, com a resolução que o gravador grava de fato ao lado da que a caixa anuncia.",
    dorPrincipal:
      "O DVR diz 1080p. Grava 1920 × 1080 ou 960 × 1080 — e o que ele desliga para gravar o cheio?",
    porQueParou:
      "A Amazon Brasil não tem lista de mais vendidos de gravador: os DVRs aparecem espalhados em Câmeras de Vigilância, DVD Players e Gravadores, Interfones Residenciais e Proteção e Segurança, e posição em listas diferentes não se compara. A seleção seguiu as séries completas de 4, 8 e 16 canais das duas marcas que dominam os anúncios. Nas câmeras cabeadas que apareceram nas buscas, as vinte mais bem colocadas no nó de Câmeras de Vigilância são todas Intelbras; a primeira de outra marca, uma HiLook, está na posição 1.077. Tecvoz, HiLook e Positivo aparecem nos anúncios de gravador e não entraram nesta primeira leva.",
  },
  {
    slug: "nobreaks",
    nome: "Nobreaks",
    descricao:
      "Nobreaks para computador, roteador e câmeras, com os watts ao lado dos VA do nome e a forma de onda chamada pelo que é.",
    dorPrincipal: "\"600 VA\" são quantos watts — e o meu computador pode ligar nele?",
  },
  {
    slug: "paineis-solares",
    nome: "Painéis solares",
    descricao:
      "Módulos fotovoltaicos de 100 a 585 Wp pela ficha do fabricante, com a tensão de circuito aberto ao lado da potência: é ela que diz quantas placas cabem na fileira do inversor.",
    descricaoSeo:
      "Painéis solares pela ficha oficial: potência, tensão de circuito aberto, corrente, eficiência, peso, garantia e o que o fabricante não informa.",
    dorPrincipal: "Quantas placas cabem na entrada do inversor? Quem responde é a tensão de circuito aberto, de 20,61 a 51,5 V nas oito fichas.",
    porQueParou:
      "Abriu com oito, e é a primeira categoria só com Mercado Livre: na Amazon Brasil, em 01/12/2026, um único módulo com ficha de fabricante tinha oferta. A escolha foi por módulo avulso à venda no Mercado Livre em 02/12/2026 cujo anúncio traz o código do modelo, ou números que só uma ficha tem, e cujo fabricante publica o datasheet: SGV Solar, Ronma, Trina, três Ztroon, Maxeon e Resun. Ficaram de fora ERA Solar RA72HC de 590 W e Renepv de 585 W (o site do fabricante não tem ficha dessa potência), TSUN de 625 W (o código do anúncio não existe no site da TSUN), ERA RC66 de 640 W (três variantes com a mesma tabela, e o anúncio não diz qual) e os anúncios de Znshine, Jinko, Longi, Astronergy, Osda e Risen, que trazem só a potência no lugar do modelo. Kits e painéis dobráveis não entraram.",
  },
  {
    slug: "inversores",
    nome: "Inversores híbridos e off-grid",
    descricao:
      "Inversores para banco de baterias, a maioria com carregador e entrada de placas, com a tensão de saída ao lado da potência — o campo que decide se o aparelho serve na sua casa.",
    descricaoSeo:
      "Inversores híbridos e off-grid pela ficha oficial: potência, pico, tensão de saída, entrada de placas, carga de bateria e o que falta para o Brasil.",
    dorPrincipal: "O inversor de 5.000 W sai em 230 V, em 120 V ou nos dois? Dois em seis entregam duas tensões, e um só fala em 127.",
    porQueParou:
      "Abriu com seis e continua com seis. A Amazon Brasil não tem lista de mais vendidos para este produto, e a escolha foi por modelo à venda lá em 01/12/2026 com manual ou datasheet do fabricante: Deye, Anenji e Victron. Em 04/12/2026 saíram Anern AN-SCI-ES-1500, PowMr SunSmart SP5K e PowMr RELAB 5KU-SPLIT, que não tinham anúncio no Mercado Livre, e entraram dois modelos anunciados lá com o código do fabricante: PowMr POW-SunSmart 10K e Intelbras ISV 1501, este só inversor, sem carregador. O PowMr RELAB 10KU-SPLIT entrou no mesmo dia só com Amazon, porque o Mercado Livre não gera link de afiliado para o anúncio dele. Ficaram de fora Anern AN-SCI-ECO-4200 e PowMr POW-LVM4K-24V: o site do fabricante não tem documento com esse código. Growatt, WEG, Must, SRNE e Epever têm documentação e não tinham inversor híbrido ou off-grid anunciado. Sumry e vários anúncios genéricos ficaram de fora porque o código do anúncio não existe no catálogo do fabricante.",
  },
  {
    slug: "baterias-estacionarias",
    nome: "Baterias estacionárias",
    descricao:
      "Baterias de backup para inversor e nobreak, com a capacidade nos três regimes de descarga — e o que a ficha não diz sobre ciclos e profundidade de descarga.",
    descricaoSeo:
      "Baterias estacionárias e de lítio para backup, pela ficha oficial: capacidade em C10, C20 e C100, tensões de carga, peso e garantia.",
    dorPrincipal: "A bateria de \"185 Ah\" tem 170 Ah no regime de 20 horas. O anúncio usa o regime que dá o número maior.",
    porQueParou:
      "Abriu com seis. A Amazon Brasil não tem lista de mais vendidos para bateria estacionária, e a escolha foi por modelo à venda lá em 01/12/2026 cujo fabricante publica ficha: quatro Freedom, uma Intelbras e uma SecPower de lítio. A Moura 12MN105 ficou de fora porque o código do anúncio não aparece no catálogo atual da Moura. Moura Solar, Moura Lítio, Intelbras de lítio, Dyness e Pylontech têm documentação e não tinham anúncio.",
  },
  {
    slug: "tvs",
    nome: "TVs",
    descricao:
      "Smart TVs, com o consumo em operação ao lado da polegada — quando o fabricante publica o número fora da etiqueta colada atrás do aparelho.",
    descricaoSeo:
      "Smart TVs comparadas pela ficha oficial: tela, painel, taxa nativa, entradas e o consumo em watts, que metade das marcas não publica na página.",
    dorPrincipal: "Quanto a TV consome ligada? Quatro fichas em oito respondem, e nenhuma na página do produto.",
    porQueParou:
      "Abriu com oito das dez TVs mais vendidas da Amazon em 01/12/2026. Ficaram de fora a AOC 32S5155, que não tem ficha técnica no site da AOC — só um cartão com seis palavras —, e a LG 55UN85C, que a LG cataloga como TV de hotel e cuja lista de especificações está vazia. Samsung, LG, TCL e Philco entraram.",
  },
  {
    slug: "smartwatches",
    nome: "Smartwatches",
    descricao:
      "Relógios e pulseiras inteligentes, com a autonomia separada entre uso típico e uso intenso — quando a marca publica os dois.",
    dorPrincipal: "\"Até 25 dias\" em que uso? Só uma marca aqui publica o número do uso pesado.",
    porQueParou:
      "Fechou em nove, com três marcas. A Samsung tem três no ranking e publica a ficha só no HTML da página de produto, com rótulo e valor separados no DOM — precisa de navegador, não de fetch, e ficou para a próxima. A Apple tem duas e a página de especificação responde, mas não deu tempo nesta rodada. O resto do ranking é Bettdow, PEJE e Haiz: marca branca sem página de fabricante.",
  },
  {
    slug: "celular",
    nome: "Celulares",
    descricao: "Smartphones, com o que a ficha oficial declara e o que ela deixa de fora.",
    dorPrincipal: "A bateria do anúncio é em horas de vídeo — quantos mAh a marca não diz?",
  },
  {
    slug: "tablets",
    nome: "Tablets",
    descricao: "Tablets Android e iPad, com o que vem na caixa e o que a ficha promete de atualização.",
    dorPrincipal: "A caneta vem na caixa ou só é \"compatível\"?",
  },
  {
    slug: "cozinha",
    nome: "Airfryers",
    descricao: "Fritadeiras sem óleo de cesto e de forno, com os litros da caixa separados dos litros do cesto.",
    dorPrincipal: "Os litros do anúncio são de cesto ou de caixa?",
  },
  {
    slug: "cafeteiras",
    nome: "Cafeteiras",
    descricao: "Cafeteiras elétricas de filtro, com as \"xícaras\" do anúncio convertidas em litros.",
    dorPrincipal: "A xícara do anúncio tem 40 ml — quantas canecas de verdade isso dá?",
  },
  {
    slug: "cafeteiras-de-capsula",
    nome: "Cafeteiras de cápsula",
    descricao:
      "Cafeteiras de espresso em cápsula, com o sistema que cada fabricante declara, a pressão da bomba e o reservatório em litros.",
    dorPrincipal: "Nespresso, Dolce Gusto ou TRES: cada máquina só declara a cápsula do próprio sistema.",
  },
  {
    slug: "lavadoras",
    nome: "Máquinas de lavar",
    descricao:
      "Lavadoras de carga superior, com o consumo de água por ciclo ao lado dos quilos do anúncio.",
    dorPrincipal: "Duas máquinas de 15 kg: uma gasta 110 litros por lavagem e a outra, 160.",
    porQueParou:
      "Fechou em oito. A lista de mais vendidos mistura cinco produtos diferentes — lavadora automática, lava e seca, secadora, centrífuga e tanquinho semiautomático —, e cada um pede o seu esquema; aqui entraram só as automáticas de carga superior. A Suggar aparece no ranking e o site dela responde 404. O modelo de 16 kg da Brastemp que está na lista é o branco, e o que achei no catálogo da marca é o cinza, com outros recursos: sem casar o código, não entra.",
  },
  {
    slug: "lavaloucas",
    nome: "Lava-louças",
    descricao:
      "Lava-louças de piso e de bancada, com o consumo de água por ciclo ao lado dos serviços do anúncio.",
    dorPrincipal: "Nenhuma ficha da categoria publica os dois consumos: ou a água, ou a energia.",
    porQueParou:
      "Fechou em onze. Electrolux, Brastemp e Philco publicam ficha e entraram inteiras. A Midea aparece bem colocada com títulos que dizem só a capacidade e a cor, sem código de modelo — e o catálogo dela tem vários modelos da mesma capacidade, então não dá para casar. Samsung, EOS e Praxis também estão no ranking sem ficha alcançável.",
  },
  {
    slug: "geladeiras",
    nome: "Geladeiras",
    descricao:
      "Geladeiras de uma e duas portas, inverse e French Door — com os litros do anúncio separados entre geladeira e freezer.",
    dorPrincipal: "Os 377 litros do anúncio somam geladeira e freezer. Quanto é só geladeira?",
    porQueParou:
      "Fechou em nove. Consul, Brastemp e Electrolux publicam ficha completa e as três entraram inteiras. A lista de mais vendidos mistura geladeira com freezer e frigobar, que são outros produtos e pedem outro esquema; a Hisense aparece nela e o site brasileiro da marca responde 404; e os dois modelos B= Smart da Brastemp não foram encontrados no catálogo dela com o código do anúncio. Voltam quando casar.",
  },
  {
    slug: "microondas",
    nome: "Micro-ondas",
    descricao:
      "Micro-ondas de bancada, com os litros da caixa separados dos litros que dá para usar — quando o fabricante publica os dois.",
    dorPrincipal: "Os 21 litros do anúncio viram 11 de uso. Quantos você está comprando de verdade?",
    porQueParou:
      "Fechou em 17 porque só cinco marcas do ranking publicam ficha. Midea e Fischer aparecem entre as mais vendidas e não têm página com especificação alcançável; o site da Panasonic responde 403 e a loja dela, que é a fonte usada aqui, responde. Britânia e Philco entram com cinco campos cada — é pouco, mas é o que elas publicam, e a nota de transparência delas mostra isso melhor do que a ausência mostraria.",
  },
  {
    slug: "processadores",
    nome: "Processadores de alimentos",
    descricao:
      "O motor com jarra e l\u00e2minas que pica, rala e fatia. Vendido sempre como \"X em 1\" \u2014 e o X quase nunca est\u00e1 em campo nenhum.",
    dorPrincipal:
      "O an\u00fancio diz \"9 em 1\". Nove o qu\u00ea, e o que muda para o 5 em 1 do lado?",
  },
  {
    slug: "mixers",
    nome: "Mixers",
    descricao:
      "O motor com haste que vai dentro da panela. Não é batedeira: não tem tigela própria e não fica parado na bancada.",
    dorPrincipal:
      "O copo é de 1.050 ml, mas quanto cabe com a haste dentro sem espirrar?",
  },
  {
    slug: "batedeiras",
    nome: "Batedeiras",
    descricao:
      "Batedeiras comuns e planetárias — com o tipo, as velocidades e os batedores ao lado do watt que dá nome ao modelo.",
    dorPrincipal:
      "A premium da categoria tem 275 W. As de 550 W são as baratas.",
    porQueParou:
      "Fechou em trinta e seis, com cinco marcas. A KitchenAid entrou depois, com nove fichas, e trouxe o campo que faltava na categoria inteira: **capacidade de farinha e de massa de pão em quilos** — o que a máquina trabalha, não o que a tigela comporta. É também a marca que derruba de vez a conversa de watt: a linha dela vai de 275 a 350 W, abaixo de qualquer batedeira comum de Britânia ou Philco. Da própria Britânia entraram seis das vinte e duas “comuns”, que cobrem toda a faixa de potência; as outras dezesseis repetem a mesma ficha em outra cor. Oster, Cadence, Mallory e Mondial aparecem no nó e publicam só potência, sem velocidade, tigela nem batedor; sem isso não dá para comparar.",
  },
  {
    slug: "escovas-secadoras",
    nome: "Escovas secadoras",
    descricao:
      "A escova que sopra ar quente e seca enquanto penteia. Não confundir com a escova alisadora, que esquenta as cerdas e não sopra ar.",
    dorPrincipal:
      "O \"4 em 1\" do anúncio são quatro do quê — e por que todas têm a mesma potência?",
  },
  {
    slug: "secadores",
    nome: "Secadores de cabelo",
    descricao:
      "Secadores de cabelo — com os níveis de temperatura e velocidade e a grade traseira ao lado do watt que a caixa estampa.",
    dorPrincipal:
      "Secador morre de fiapo entupindo a grade de trás. Duas marcas em cinco dizem se a delas sai.",
    porQueParou:
      "Fechou em quarenta e cinco, com cinco marcas. Nenhuma delas publica vazão de ar — que é o que seca —, e isso vale também para a Taiff, que é profissional e publica mais campo que todas: a lacuna é do mercado, não de quem a base alcançava. A Taiff entrou depois, com vinte fichas, e trouxe duas coisas que não existiam aqui — o registro no Inmetro, que dá para conferir fora do site de quem vende, e cabo de 3 metros. A WAP tem cinco secadores e publica só potência; ficou de fora por isso. A Gama continua sem catálogo que responda.",
  },
  {
    slug: "lavadoras-alta-pressao",
    nome: "Lavadoras de alta pressão",
    descricao:
      "Lavadoras e desobstruidoras de alta pressão — com a vazão em litros por hora ao lado da pressão que batiza o produto.",
    dorPrincipal:
      "Cinco Electrolux de 1.600 a 2.250 psi. Todas jogam os mesmos 280 L/h.",
    porQueParou:
      "Fechou em vinte e seis, com três marcas. Pressão e vazão aparecem nas três, o que torna a comparação honesta de ponta a ponta — raro. Philco, Britânia, Oster e Arno têm lavadora no catálogo e nenhuma delas publica vazão; a Philco não publica nem pressão. Ficaram de fora os acessórios que o nó mistura com as máquinas: lanças, mangueiras, pistolas, engates e escovas giratórias.",
  },
  {
    slug: "aspiradores",
    nome: "Aspiradores de pó",
    descricao:
      "Aspiradores verticais, portáteis, robôs e de pó e água — com a sucção convertida para pascal ao lado do watt que a caixa estampa.",
    dorPrincipal:
      "A caixa diz 2.000 W. O de 450 W da mesma marca puxa mais vácuo.",
    porQueParou:
      "Fechou em vinte e quatro, com cinco marcas. O nó tem muito mais produto que isso — só a Electrolux publica 97 aspiradores —, mas o número que a categoria existe para comparar aparece em duas marcas: WAP e Midea. As outras entram em menor número, justamente para mostrar o tamanho da lacuna. Arno e Oster têm catálogo aberto e nenhuma das duas publica sucção, ruído ou capacidade; sem pelo menos um desses, a ficha não se sustenta ao lado das outras.",
  },
  {
    slug: "ferros",
    nome: "Ferros de passar",
    descricao:
      "Ferros a vapor, a seco e estações de vapor — com a vazão em gramas por minuto e o número de saídas ao lado do watt que o anúncio estampa.",
    dorPrincipal:
      "O anúncio vende 1.200 W. Watt aquece a chapa; quem passa sente é vapor.",
    porQueParou:
      "Fechou em vinte e quatro, com cinco marcas. O que manteve a lista nesse tamanho não foi falta de produto — foi falta de número: treze das vinte e quatro fichas publicam vazão de vapor, e as onze restantes entram para mostrar exatamente isso. Black+Decker e Philips Walita aparecem bem colocadas no ranking e nenhuma das duas tem catálogo brasileiro que responda; sem ficha de fabricante não há ficha aqui. Ficaram de fora também os itens do nó que não são ferro: vaporizador de roupa, tapete de silício e kit de limpeza.",
  },
  {
    slug: "cooktops",
    nome: "Cooktops de indução",
    descricao:
      "Cooktops de indução de bancada e de embutir, com a potência de cada zona ao lado da potência total — que costuma ser menor que a soma delas.",
    dorPrincipal: "As quatro zonas somam exatamente o total declarado. Não sobra nada para o boost.",
    porQueParou:
      "Abriu com dezesseis de seis marcas. Philco e Britânia entram sem nenhuma potência publicada, o que num cooktop de indução é a ausência mais cara possível — e é o dado. Agratto, Eos e Suggar aparecem no ranking e não têm catálogo que responda com especificação. A Britânia BCT04P, única de quatro bocas da marca, ficou de fora por não ter anúncio na Amazon. Cooktop a gás não entra: não tem zona, não tem nível de potência e não depende de panela de material ferroso.",
  },
  {
    slug: "furadeiras",
    nome: "Furadeiras e parafusadeiras",
    descricao:
      "Furadeiras de impacto e parafusadeiras a bateria, com o torque em newton-metro ao lado da voltagem que vira nome de produto.",
    dorPrincipal: "A Mondial chama de \"48V\" uma parafusadeira cuja própria ficha declara 4,8 V.",
    porQueParou:
      "Abriu com catorze de quatro marcas. Bosch entra com dois modelos: as páginas brasileiras dela têm tabela técnica boa, mas exigem o número de pedido de cada produto e não respondem a consulta em lote. Black+Decker, DeWalt, Makita e Vonder aparecem no ranking e não têm catálogo que responda. Martelete não entra: é outra ferramenta, com encaixe SDS e energia de impacto em joules.",
  },
  {
    slug: "purificadores",
    nome: "Purificadores de água",
    descricao:
      "Purificadores de pressão, ligados à rede — com a vida útil do refil em litros ao lado do prazo em meses, e a capacidade de resfriamento ao lado do reservatório.",
    dorPrincipal: "O refil dura \"6 meses\" em modelos que filtram 2.000 e 3.000 litros. Um dos dois prazos supõe que você bebe 50% mais.",
    porQueParou:
      "Abriu com dezessete de cinco marcas. Ficaram de fora os bebedouros de garrafão, que são outro produto, e os filtros de parede e de torneira sem carcaça de purificador — a Lorenzetti aparece bem colocada no ranking com esses, e o site dela não responde à API. Philco entra com quatro campos de dezenove, e isso é o dado: a ficha dela não traz reservatório, refil nem classe de filtragem.",
  },
  {
    slug: "ar-condicionado",
    nome: "Ar-condicionado",
    descricao:
      "Splits de parede, com a área em metros quadrados ao lado dos BTU que todo anúncio estampa — e o consumo anual da etiqueta do INMETRO.",
    dorPrincipal: "O anúncio vende BTU. A pergunta é quantos metros quadrados, e uma linha de uma marca responde.",
    porQueParou:
      "Abriu com quinze splits de três marcas. LG e Samsung estão entre os mais vendidos e ficaram de fora: a página brasileira da LG entrega quatro linhas de especificação e o botão de ver todas não abre tabela legível; a loja oficial da Samsung publica treze campos, quase todos de título e descrição. Climatizador não entra: divide o mesmo nó do ranking e não tem um campo em comum com split. Em 27/12/2026 a base foi a 21: a LG e a Samsung passaram a publicar a tabela de especificações e entraram com três splits, e entraram dois portáteis, da Electrolux e da Hisense, mais o Midea 12.000 quente e frio.",
  },
  {
    slug: "ventiladores",
    nome: "Ventiladores",
    descricao:
      "Ventiladores de coluna, mesa e torre — com o diâmetro da hélice separado do diâmetro da grade, que é o número do anúncio.",
    dorPrincipal: "O \"50 cm\" do anúncio é a grade. A hélice, que move o ar, tem 40.",
    porQueParou:
      "Fechou em dez. O nó de ventiladores é dividido em oito — coluna, mesa, torre, parede, teto, chão, circulador e de grampo — e aqui entraram coluna, mesa e torre. Mondial, Britânia, Arno, WAP e Mallory publicam ficha e entraram; a Ventisol aparece bem colocada nos três nós e o site dela não responde à API. Vários modelos do ranking não casaram com o catálogo do fabricante pelo código, e não entram sem isso.",
  },
  {
    slug: "espremedores",
    nome: "Espremedores de frutas",
    descricao:
      "Espremedores de cítricos, com a rotação alternada e o número de cones ao lado da potência que todo anúncio estampa.",
    dorPrincipal: "De 30 a 260 W para a mesma laranja. O que os watts a mais compram?",
    porQueParou:
      "Fechou em nove. A lista de mais vendidos junta quatro produtos diferentes — espremedor de cítricos, centrífuga de alimentos, prensa a frio e até centrífuga de roupa e triturador de pia —, e aqui entraram só os de cítricos. Tramontina e Cuisinart aparecem no ranking e não têm catálogo brasileiro alcançável; o Mondial E-04 não foi encontrado no catálogo da marca com o código do anúncio.",
  },
  {
    slug: "chaleiras",
    nome: "Chaleiras elétricas",
    descricao:
      "Chaleiras elétricas de 1,7 a 2 litros, com a potência de cada tensão separada e o tempo de fervura quando a marca publica.",
    dorPrincipal: "Quanto tempo leva para ferver? Uma marca em nove responde.",
    porQueParou:
      "Fechou em nove, uma de cada marca — todas as do ranking que têm ficha de fabricante. Metade da lista de mais vendidos é de vendedor sem marca, com títulos que só repetem \"inox, desligamento automático\"; sem página de fabricante não há ficha. Agratto, Black+Decker e BEST aparecem no ranking e não responderam.",
  },
  {
    slug: "torradeiras",
    nome: "Torradeiras",
    descricao:
      "Torradeiras elétricas de duas fatias, com os níveis de tostagem ao lado do que cada marca deixa de dizer sobre eles.",
    dorPrincipal: "O nível 4 de uma marca não é o nível 4 da outra. Nenhuma diz o que cada um faz.",
    porQueParou:
      "Fechou em doze, com sete marcas — todas as do ranking que têm ficha de fabricante. Ficaram de fora a Ariete e a Smeg, que não têm catálogo brasileiro aberto, e os itens do nó que não são torradeira: torneira elétrica, torrador de café e prensa de sanduíche.",
  },
  {
    slug: "sanduicheiras",
    nome: "Sanduicheiras e grills",
    descricao:
      "Sanduicheiras, grills de abertura 180°, máquinas de waffle e churrasqueiras de mesa — com a pergunta da loja no lugar da potência da caixa.",
    dorPrincipal: "Cabem dois sanduíches de uma vez ou só um? Quase nenhuma ficha responde.",
  },
  {
    slug: "liquidificadores",
    nome: "Liquidificadores",
    descricao: "Liquidificadores de bancada, com a capacidade do copo separada da que dá para bater de verdade.",
    dorPrincipal: "O copo tem 3 litros — mas quantos cabem sem transbordar?",
  },
];

/**
 * A ordem das prateleiras na home, por slug.
 *
 * Antes a home ordenava pelas categorias com mais fichas, e isso fazia a
 * pagina se reorganizar sozinha a cada categoria nova: as cinco abertas em
 * 18/09/2026 ocuparam as seis vagas e empurraram Celulares para fora. Contagem
 * de fichas nao e interesse do leitor — e so o tamanho do trabalho recente.
 *
 * Esta lista comeca na ordem em que as categorias foram criadas, da mais
 * antiga para a mais nova (sai do historico do repositorio). **E uma escolha
 * editorial, nao um ranking**: o site nao tem dado de venda nem de audiencia,
 * e ordenar por "mais vendido" seria afirmar o que nao da para sustentar —
 * os rankings da Amazon sao por no, e o primeiro lugar de um no nao se compara
 * com o de outro.
 *
 * Para mudar a ordem da home, mova as linhas daqui. Nao precisa mexer em
 * mais nada. Categoria fora desta lista quebra o build (ver `verificarOrdem`),
 * de proposito: sem isso ela cairia no fim da home sem ninguem perceber.
 */
export const ORDEM_NA_HOME: string[] = [
  "audio",
  "cozinha",
  "celular",
  "tablets",
  "monitores",
  "liquidificadores",
  "cafeteiras",
  "energia",
  "conectividade",
  "casa-conectada",
  "cftv",
  "nobreaks",
  "armazenamento",
  "perifericos",
  "sanduicheiras",
  "microondas",
  "geladeiras",
  "lavadoras",
  "torradeiras",
  "chaleiras",
  "espremedores",
  "lavaloucas",
  "smartwatches",
  "tvs",
  "baterias-estacionarias",
  "inversores",
  "paineis-solares",
  "cooktops",
  "furadeiras",
  "purificadores",
  "ar-condicionado",
  "ventiladores",
  "ferros",
  "aspiradores",
  "lavadoras-alta-pressao",
  "secadores",
  "escovas-secadoras",
  "batedeiras",
  "mixers",
  "processadores",
  "cafeteiras-de-capsula",
];

/** A posicao de uma categoria na home. Quem nao esta na lista vai para o fim. */
export function posicaoNaHome(slug: string): number {
  const i = ORDEM_NA_HOME.indexOf(slug);
  return i === -1 ? Number.MAX_SAFE_INTEGER : i;
}

/**
 * Quebra o build quando a lista sai de sincronia com as categorias. Vale o
 * mesmo argumento do `verificar()` dos departamentos: o erro seria silencioso
 * na tela, e categoria nova estreando no rodape da home nao e o que ninguem
 * quis.
 */
function verificarOrdem() {
  const conhecidas = new Set(categorias.map((c) => c.slug));
  const vistas = new Set<string>();
  for (const s of ORDEM_NA_HOME) {
    if (!conhecidas.has(s)) {
      throw new Error(
        `ORDEM_NA_HOME aponta para a categoria "${s}", que nao existe em lib/categorias.ts.`,
      );
    }
    if (vistas.has(s)) {
      throw new Error(`ORDEM_NA_HOME tem "${s}" duas vezes.`);
    }
    vistas.add(s);
  }
  const faltando = categorias.filter((c) => !vistas.has(c.slug)).map((c) => c.slug);
  if (faltando.length) {
    throw new Error(
      `Categoria fora de ORDEM_NA_HOME: ${faltando.join(", ")}. Encaixe em lib/categorias.ts — sem isso ela estreia no fim da home.`,
    );
  }
}

verificarOrdem();

export function categoria(slug: string): Categoria | undefined {
  return categorias.find((c) => c.slug === slug);
}
