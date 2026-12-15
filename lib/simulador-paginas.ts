import type { Produto } from "./specs";
import type { Foco } from "./simulador";
import { calcularBtu, RESPOSTAS_AR } from "./simulador-ar";
import { mesesNaCasa } from "./simulador-refil";
import { COBERTURA, KIT_VENDIDO } from "./simulador-wifi";
import { calcularAutonomia } from "./simulador-backup";
import { NOTA_DOS_EXEMPLOS, exemplosDeBackup } from "./simulador-backup-exemplos";
import {
  CONSULTADAS_EM,
  DISJUNTORES,
  FATOR_AGRUPAMENTO,
  FATOR_TEMPERATURA,
  FONTE_CABOS,
  FONTE_DISJUNTOR,
  SECOES,
} from "./simulador-eletricista";

/**
 * O texto e a tabela de cada página do simulador, desde 29/09/2026. Só roda
 * no build.
 *
 * A ferramenta é JavaScript; o buscador lê o HTML. Cada página leva, além do
 * questionário, uma tabela montada da base na hora do build — é o conteúdo que
 * o Google indexa e que responde à busca mesmo para quem não clica em nada.
 * Nenhum número daqui é digitado: sai das fichas ou da conta que a própria
 * ferramenta faz, e a tabela muda sozinha quando a base muda.
 */

/**
 * A descrição vai para o resultado de busca, e o Google corta perto de 155
 * caracteres. O build para se passar de 160 — descrição cortada no meio da
 * frase custa clique.
 */
export const LIMITE_DESCRICAO = 160;

export type PaginaFerramenta = {
  /** Título da aba e do resultado de busca. */
  seo: string;
  h1: string;
  descricao: string;
  intro: string[];
  /** Guia e categoria que a página indica no fim. */
  guia: { slug: string; nome: string };
  categoria: { slug: string; nome: string };
  /**
   * Só para ferramenta sem produto na base (o backup, desde 01/12/2026): a
   * data que a página mostra e o parágrafo que troca o "só recomenda produto
   * com ficha", que ali seria falso.
   */
  semProdutos?: { atualizadoEm: string; texto: string; linha: string; fontes?: { titulo: string; url: string }[] };
};

export const PAGINAS: Record<Foco, PaginaFerramenta> = {
  ar: {
    seo: "Calculadora de BTU: quantos BTUs o seu cômodo precisa",
    h1: "Calculadora de BTU para ar-condicionado",
    descricao:
      "Calcule os BTUs do ar-condicionado pelo tamanho do cômodo, pessoas, sol e aparelhos, com a conta da LG, e veja os splits que atendem.",
    intro: [
      "A conta não é nossa: é a do simulador de capacidade da LG — 600 BTU por metro quadrado, mais 600 por pessoa, mais 15% com muito sol e 20% no Norte, Nordeste e Centro-Oeste, mais a carga de TV, computador e geladeira.",
      "Quando o fabricante do split declara a área que o aparelho atende, ela aparece ao lado do resultado. Hoje só a Electrolux escreve a área na ficha; Midea e Elgin vendem por BTU e deixam a conversão para o comprador.",
    ],
    guia: { slug: "ar-condicionado", nome: "Guia de ar-condicionado" },
    categoria: { slug: "ar-condicionado", nome: "Ar-condicionado" },
  },
  nobreak: {
    // "Calculadora" no <title> desde 18/10/2026: o H1 já dizia, o título
    // não, e "calculadora para nobreak" estava na posição 51 no Search Console.
    seo: "Calculadora de nobreak: watts, VA e autonomia pela ficha",
    h1: "Calculadora de nobreak",
    descricao:
      "Some os watts dos seus aparelhos e veja qual nobreak aguenta a carga — em watts, não em VA —, com forma de onda e PFC tirados da ficha oficial.",
    intro: [
      "O número grande da caixa é o VA; o que o aparelho consome é watt. Nesta base, os nobreaks de 600 VA que publicam o watt declaram entre 250 e 300 W. O simulador soma a carga em watts, compara com o watt que o fabricante declara e avisa quando a ficha só publica o VA.",
      "Para fonte de computador com PFC ativo, o simulador só indica nobreak de onda senoidal. A tabela abaixo mostra o que cada ficha declara sobre isso — e onde ela não diz nada.",
    ],
    guia: { slug: "nobreak-para-casa", nome: "Guia de nobreak para casa" },
    categoria: { slug: "nobreaks", nome: "Nobreaks" },
  },
  airfryer: {
    // "Tamanhos" e "medidas" no <title> desde 18/10/2026: "tamanhos de air
    // fryer" e "dimensões air fryer" estavam entre as posições 70 e 92.
    seo: "Tamanhos de air fryer: litros, cesto e medidas, por ficha",
    h1: "Qual air fryer para a sua família",
    descricao:
      "Qual tamanho de air fryer para quantas pessoas: o litro do nome é a caixa; decide o cesto e quanta batata o fabricante diz que cabe.",
    intro: [
      "O litro que vai no nome da air fryer é a capacidade da caixa. O que cabe de comida é o cesto — e poucas fichas dizem quanto de batata ele leva de uma vez.",
      "O simulador pergunta quantas pessoas comem e escolhe pelo que o fabricante declara, não pelo litro do nome. A tabela abaixo põe os três números lado a lado.",
    ],
    guia: { slug: "airfryers", nome: "Guia de air fryers" },
    categoria: { slug: "cozinha", nome: "Airfryers" },
  },
  purificador: {
    seo: "Quanto tempo dura o refil do purificador de água",
    h1: "Quanto dura o refil do purificador de água",
    descricao:
      "Calcule de quanto em quanto tempo trocar o refil do purificador de água pelo consumo da sua casa, em litros, e não pelo prazo em meses.",
    intro: [
      "O prazo de troca em meses é o litro dividido por um consumo diário que nenhuma ficha escreve. A Consul dá 1.500 litros em 6 meses — 250 litros por mês; a IBBL dá os mesmos 6 meses a refis de 2.000 e 3.000 litros.",
      "O simulador faz a conta com o litro, que é o número que o fabricante declara, e o consumo que você informa. A tabela abaixo mostra a duração em três consumos diferentes.",
    ],
    guia: { slug: "purificadores", nome: "Guia de purificadores de água" },
    categoria: { slug: "purificadores", nome: "Purificadores de água" },
  },
  cooktop: {
    seo: "Disjuntor para cooktop de indução: calcule a corrente em A",
    h1: "Cooktop de indução: a corrente e o disjuntor",
    descricao:
      "Um cooktop de 7.400 W puxa 34 A em 220 V, acima dos 20 A da maior tomada. Calcule a corrente do seu modelo e veja o disjuntor que o fabricante declara.",
    intro: [
      "Corrente é potência dividida por tensão: um cooktop de 7.400 W puxa 34 ampères a 220 V. Acima de 20 A não há tomada no padrão brasileiro, e a ligação é direta, num circuito só dele.",
      "O simulador dá a corrente e o disjuntor que o fabricante declara, quando declara. O dimensionamento do disjuntor e do fio é trabalho do eletricista, pela NBR 5410 — e a página diz isso em vez de fingir que sabe.",
    ],
    guia: { slug: "cooktops-inducao", nome: "Guia de cooktops de indução" },
    categoria: { slug: "cooktops", nome: "Cooktops de indução" },
  },
  seguranca: {
    seo: "Simulador de câmeras de segurança: DVR, HD, cabo e fonte",
    h1: "Monte o sistema de câmeras de segurança",
    descricao:
      "Monte o sistema de câmeras de segurança peça por peça — câmeras, DVR, HD, cabo, conectores e fonte —, com as fichas da Intelbras e da Hikvision.",
    intro: [
      "Cada resposta vira uma peça ou uma quantidade: os pontos definem as câmeras e os canais do gravador, a distância define os metros de cabo, e cada cabo leva um conector em cada ponta. Peça que o site ainda não apurou aparece na lista com a especificação que o projeto exige e sem link.",
      "O detalhe da imagem é conta, não promessa: na distância informada, a cena tem uma largura que depende do ângulo declarado, e os pixels da câmera se repartem por ela, nos degraus da norma IEC 62676-4. Em 1080p Lite o DVR grava metade da largura da câmera, e o detalhe gravado cai à metade.",
    ],
    guia: { slug: "dvr-para-casa", nome: "Guia de DVR para casa" },
    categoria: { slug: "cftv", nome: "CFTV" },
  },
  wifi: {
    seo: "Wi-Fi não chega em toda a casa: mesh, repetidor ou roteador",
    h1: "Wi-Fi para a casa inteira: mesh, repetidor ou roteador",
    descricao:
      "Mesh, repetidor ou roteador? Veja quantas unidades a sua casa pede pela cobertura em m² que cada fabricante declara para o kit.",
    intro: [
      "A área da casa é comparada com a cobertura que o fabricante declara para cada número de unidades. Quando o anúncio vende menos unidades do que a conta pede, a unidade que falta entra na lista.",
      "Nenhum roteador nem repetidor desta base declara área, e a lista diz isso em vez de estimar. A tabela abaixo mostra os únicos números de cobertura publicados.",
    ],
    guia: { slug: "conectividade", nome: "Guia de conectividade" },
    categoria: { slug: "conectividade", nome: "Conectividade" },
  },
  automacao: {
    seo: "Simulador de automação residencial: o que comprar",
    h1: "Monte a automação residencial da sua casa",
    descricao:
      "Monte a casa inteligente — interruptor, tomada, lâmpada, sensor, fechadura e portão — num app só, Zigbee ou Wi-Fi, com ou sem fio neutro.",
    intro: [
      "A primeira escolha é o aplicativo: o simulador procura o que cobre mais peças do projeto, para a casa não ficar com três apps no celular, e avisa onde uma peça obriga a um segundo. Central (hub) só entra quando a ficha de uma peça a exige.",
      "Fio neutro e funcionamento sem internet só contam quando o fabricante escreve — e a lista diz quantas peças escrevem. A tabela abaixo mostra o que a base tem de cada tipo.",
    ],
    guia: { slug: "casa-conectada", nome: "Guia de casa conectada" },
    categoria: { slug: "casa-conectada", nome: "Casa conectada" },
  },
  backup: {
    seo: "Simulador de backup residencial: bateria, inversor e solar",
    h1: "Backup residencial: bateria, inversor híbrido e placas",
    descricao:
      "Dimensione o backup da casa pela sua carga: a bateria para as horas sem rede, a potência e o pico do inversor híbrido e quantas placas solares repõem o consumo.",
    intro: [
      "Quantas horas a bateria segura a casa depende de três números: a energia que ela guarda, quanto dessa energia pode ser usado e quanto os aparelhos puxam em média. O simulador faz a conta com os watts que você digita e devolve a bateria, o inversor e as placas que o projeto pede.",
      "A bateria sai da carga média — cada aparelho conta pelo tempo em que fica ligado — multiplicada pelas horas sem rede e dividida pela profundidade de descarga e pela eficiência do inversor. O inversor sai de outra soma: tudo ligado ao mesmo tempo, mais a partida do maior motor.",
      "As placas entram sempre, pela energia de um dia: a carga média em 24 horas, dividida pelo que cada placa gera, que é a potência dela em Wp vezes as horas de sol pleno do lugar. Sem esses dois números, a lista mostra uma grade com valores redondos. É o teto da geração, sem perda nenhuma descontada, e a soma das placas vira a entrada mínima do inversor.",
      "No fim, a lista indica bateria, inversor e placa entre as fichas do site. A bateria só é indicada quando a ficha escreve a tensão nominal, porque a energia em watt-hora é conta nossa, de tensão vezes ampère-hora. O inversor é o menor que cobre a soma dos aparelhos e sai na tensão da sua casa. A placa é a de potência mais próxima da que você informou, com a conta de quantas cabem em série na entrada do inversor: o limite de tensão dele dividido pela tensão de circuito aberto da placa, sem a correção do frio. Nenhum valor típico vem preenchido: os números de entrada são os seus, o resultado é o mínimo que a conta dá, sem folga, e não substitui o projeto de um profissional habilitado.",
    ],
    guia: { slug: "inversores", nome: "Guia de inversores híbridos e off-grid" },
    categoria: { slug: "baterias-estacionarias", nome: "Baterias estacionárias" },
  },
  eletricista: {
    seo: "Calculadora de cabo e disjuntor: seção e queda de tensão",
    h1: "Área do eletricista: cabo, queda de tensão e disjuntor",
    descricao:
      "Dimensione um circuito: corrente de projeto, seção do cabo pela capacidade e pela queda de tensão, e o disjuntor certo para o cabo, com a fonte de cada tabela.",
    intro: [
      "Um circuito por vez: a carga, a tensão e o comprimento entram, e saem a corrente de projeto, a seção do cabo de cobre e a corrente nominal do disjuntor. Cada número de tabela aparece na página, com a fonte de onde foi copiado.",
      "A seção sai de três critérios, e vale a maior: a seção mínima do tipo de circuito, a capacidade de condução de corrente — já com os fatores de temperatura e de agrupamento — e a queda de tensão no comprimento informado. O disjuntor é o menor valor da série que fica entre a corrente de projeto e a capacidade do cabo.",
      "As tabelas são as do guia de dimensionamento da Prysmian, que declara reproduzir as da NBR 5410:2004, e a condição do disjuntor é a do catálogo de minidisjuntores da Siemens. O site não consultou o texto da norma, e por isso cita o fabricante que a reproduz.",
    ],
    guia: { slug: "cooktops-inducao", nome: "Guia de cooktops de indução" },
    categoria: { slug: "cooktops", nome: "Cooktops de indução" },
    semProdutos: {
      atualizadoEm: CONSULTADAS_EM,
      linha: "Tabelas de fabricante, com a fonte",
      texto:
        "A conta cobre um caso só: cabo de cobre com isolação de PVC a 70 °C, em eletroduto embutido em alvenaria ou aparente (método de referência B1), de 1,5 a 35 mm². Ela não verifica curto-circuito, proteção contra choque, DR, neutro nem condutor de proteção, e a queda de tensão usa só a resistência do condutor, sem a reatância da linha. É ferramenta de conferência para quem faz a instalação, e não substitui o projeto nem a norma. O site ainda não tem ficha de cabo nem de disjuntor, e a lista não indica modelo.",
      fontes: [FONTE_CABOS, FONTE_DISJUNTOR],
    },
  },
};

for (const [foco, p] of Object.entries(PAGINAS)) {
  if (p.descricao.length > LIMITE_DESCRICAO) {
    throw new Error(`Descrição do simulador "${foco}" tem ${p.descricao.length} caracteres; o limite é ${LIMITE_DESCRICAO}.`);
  }
}

export type Tabela = {
  titulo: string;
  nota: string;
  cabecalho: string[];
  /** A primeira célula de cada linha pode levar à ficha. */
  linhas: { slug?: string; celulas: string[] }[];
};

const NI = "Não informado";
const n = (v: number, casas = 1) => v.toLocaleString("pt-BR", { maximumFractionDigits: casas });
const num = (v: unknown) => (typeof v === "number" ? v : null);
const txt = (v: unknown) => (typeof v === "string" ? v : "");
const ou = (v: number | null, sufixo = "", casas = 1) => (v == null ? NI : `${n(v, casas)}${sufixo}`);
const sim = (v: unknown) => (v === true ? "Sim" : v === false ? "Não" : NI);
/** Algumas fichas não trazem a marca no nome ("High Wall Eco Inverter 3"). */
const nome = (p: Produto) => (p.nome.toLowerCase().includes(p.marca.toLowerCase()) ? p.nome : `${p.marca} ${p.nome}`);
/** "453 × 333 × 303 (P × L × A)" vira "453 × 333 × 303 mm"; a ordem vai no cabeçalho. */
const medidas = (p: Produto) => {
  const m = txt(p.specs.dimensoesMm).replace(/\s*\(P × L × A\)\s*$/, "").trim();
  return m ? `${m} mm` : NI;
};
const porMarca = (a: Produto, b: Produto) => a.marca.localeCompare(b.marca) || a.nome.localeCompare(b.nome);

export function tabelasDoFoco(foco: Foco, base: Record<string, Produto>): Tabela[] {
  const produtos = (cat: string) => Object.values(base).filter((p) => p.categoria === cat).sort(porMarca);

  switch (foco) {
    case "eletricista": {
      const temps = Object.keys(FATOR_TEMPERATURA).map(Number).sort((a, b) => a - b);
      return [
        {
          titulo: "Capacidade de condução de corrente, método B1",
          nota: "Cobre, isolação de PVC, 70 °C no condutor e 30 °C no ambiente, condutores isolados em eletroduto. Tabela 7 do guia da Prysmian, que a apresenta como a tabela 36 da NBR 5410:2004. A resistência é a da tabela 18 do mesmo guia, cobre flexível, em corrente contínua a 20 °C.",
          cabecalho: ["Seção", "2 condutores carregados", "3 condutores carregados", "Resistência a 20 °C"],
          linhas: SECOES.map((s) => ({ celulas: [`${n(s.mm2)} mm²`, `${n(s.b1[2])} A`, `${n(s.b1[3])} A`, `${n(s.r20, 3)} Ω/km`] })),
        },
        {
          titulo: "Fator de correção pela temperatura ambiente",
          nota: "Isolação de PVC, linhas não subterrâneas. Tabela 11 do guia da Prysmian (tabela 40 da NBR 5410:2004). Multiplica a capacidade de condução.",
          cabecalho: ["Temperatura", "Fator"],
          linhas: temps.map((t) => ({ celulas: [`${t} °C`, n(FATOR_TEMPERATURA[t], 2)] })),
        },
        {
          titulo: "Fator de correção por agrupamento de circuitos",
          nota: "Condutores em feixe ou em conduto fechado. Tabela 13 do guia da Prysmian (tabela 42 da NBR 5410:2004). Multiplica a capacidade de condução.",
          cabecalho: ["Circuitos no eletroduto", "Fator"],
          linhas: FATOR_AGRUPAMENTO.map((f, i) => ({ celulas: [i === 8 ? "9 a 11" : String(i + 1), n(f, 2)] })),
        },
        {
          titulo: "Correntes nominais de disjuntor usadas na conta",
          nota: "Linha 5SL6 do catálogo de minidisjuntores da Siemens, curvas B e C, de 6 a 63 A. A condição de sobrecarga do mesmo catálogo: IB ≤ In ≤ Iz e I2 ≤ 1,45 Iz.",
          cabecalho: ["Corrente nominal (In)"],
          linhas: DISJUNTORES.map((d) => ({ celulas: [`${d} A`] })),
        },
      ];
    }
    case "backup": {
      const energias = [1000, 2500, 5000, 10000];
      const cargas = [100, 200, 500, 1000, 2000];
      const horas = (wh: number, w: number) =>
        calcularAutonomia({ energiaKwh: wh / 1000, dod: 100, eficiencia: 100, cargas: [{ nome: "", qtd: 1, potenciaW: w, usoPct: 100, picoMult: 1 }] }).horas!;
      return [
        ...exemplosDeBackup().map((e) => ({
          titulo: `${e.titulo}: um projeto de exemplo`,
          nota: `${e.descricao} Só com esses aparelhos, tudo ligado soma ${n(e.resultado.simultaneaW, 0)} W, a carga média é de ${n(e.resultado.mediaW)} W e a bateria para ${n(e.resultado.horas)} horas pede ${n(e.resultado.bateriaWh, 0)} Wh, sem desconto de profundidade de descarga nem de eficiência. É um exemplo montado com fichas do site, e não uma medida do consumo de casa nenhuma. ${NOTA_DOS_EXEMPLOS}`,
          cabecalho: ["Aparelho", "Quantos", "O que a ficha declara", "Na conta, cada um", "Tempo ligado"],
          linhas: e.linhas.map((l) => ({ slug: l.slug, celulas: [`${l.papel} ${l.nome}`, String(l.qtd), l.declarado, `${n(l.watts)} W`, l.hipotese ? `${l.usoPct}%, por hipótese` : "O tempo todo"] })),
        })),
        {
          titulo: "Horas de autonomia por energia útil e carga média",
          nota: "Horas = energia útil ÷ carga média. Energia útil é a nominal da bateria multiplicada pela profundidade de descarga e pela eficiência do inversor que as fichas declaram; a tabela parte dela já descontada.",
          cabecalho: ["Carga média", ...energias.map((e) => `${n(e / 1000)} kWh úteis`)],
          linhas: cargas.map((w) => ({ celulas: [`${n(w)} W`, ...energias.map((e) => `${n(horas(e, w))} h`)] })),
        },
      ];
    }
    case "ar": {
      const areas = [9, 12, 15, 20, 25, 30];
      return [
        {
          titulo: "BTUs por tamanho de cômodo, pela conta da LG",
          nota: `Com ${RESPOSTAS_AR.pessoas} pessoas, ${RESPOSTAS_AR.tvs} TV, sem sol forte e fora do Norte, Nordeste e Centro-Oeste. No Norte, Nordeste e Centro-Oeste a conta sobe 20%, e com muito sol, mais 15% — o simulador acima faz a conta exata com o seu cômodo.`,
          cabecalho: ["Área do cômodo", "BTUs pela conta"],
          linhas: areas.map((a) => ({
            celulas: [`${a} m²`, `${n(calcularBtu({ ...RESPOSTAS_AR, areaM2: a }).total)} BTU/h`],
          })),
        },
        {
          titulo: "A área que cada fabricante declara",
          nota: "Área em branco quer dizer que a ficha oficial não publica a área que o aparelho atende.",
          cabecalho: ["Modelo", "Capacidade", "Área declarada", "Ciclo"],
          linhas: produtos("ar-condicionado")
            .sort((a, b) => (num(a.specs.capacidadeBtus) ?? 0) - (num(b.specs.capacidadeBtus) ?? 0) || porMarca(a, b))
            .map((p) => ({
              slug: p.slug,
              celulas: [nome(p), ou(num(p.specs.capacidadeBtus), " BTU/h"), txt(p.specs.areaRecomendadaM2) || NI, txt(p.specs.ciclo) || NI],
            })),
        },
      ];
    }
    case "nobreak":
      return [
        {
          titulo: "VA, watt e forma de onda de cada nobreak",
          nota: "O watt é o que decide se o nobreak aguenta a carga. Onde a ficha só publica o VA, o simulador não adivinha o watt.",
          cabecalho: ["Modelo", "Potência (VA)", "Potência (W)", "Forma de onda", "Compatível com PFC"],
          linhas: produtos("nobreaks")
            .sort((a, b) => (num(a.specs.potenciaVa) ?? 0) - (num(b.specs.potenciaVa) ?? 0) || porMarca(a, b))
            .map((p) => ({
              slug: p.slug,
              celulas: [nome(p), ou(num(p.specs.potenciaVa), " VA"), ou(num(p.specs.potenciaW), " W"), txt(p.specs.formaOnda) || NI, sim(p.specs.compativelPfc)],
            })),
        },
        {
          // Desde 18/10/2026: "calcular autonomia nobreak" e "calculadora
          // nobreak autonomia" aparecem no Search Console e no autocomplete.
          // A autonomia só vale com a carga, e a tabela copia a carga que a
          // ficha declara junto — sem converter, sem estimar.
          titulo: "A autonomia que cada ficha declara, com a carga",
          nota: "Minutos sem a carga não dizem nada: cada linha traz a carga que o próprio fabricante escreveu. Onde a ficha não publica autonomia, o simulador não calcula uma.",
          cabecalho: ["Modelo", "Potência (VA)", "Autonomia declarada"],
          linhas: produtos("nobreaks")
            .sort((a, b) => (num(a.specs.potenciaVa) ?? 0) - (num(b.specs.potenciaVa) ?? 0) || porMarca(a, b))
            .map((p) => ({
              slug: p.slug,
              celulas: [nome(p), ou(num(p.specs.potenciaVa), " VA"), txt(p.specs.autonomia) || NI],
            })),
        },
      ];
    case "airfryer":
      return [
        {
          titulo: "O litro do nome, o cesto, a batata e as medidas",
          nota: "Capacidade total é a caixa; útil é o cesto. A batata é o que o fabricante declara que cabe de uma vez. As medidas são as do aparelho, em milímetros, na ordem profundidade × largura × altura que as fichas usam.",
          cabecalho: ["Modelo", "Capacidade total", "Capacidade útil", "Batata por vez", "Medidas (P × L × A)"],
          linhas: produtos("cozinha")
            .sort((a, b) => (num(a.specs.capacidadeTotalL) ?? 0) - (num(b.specs.capacidadeTotalL) ?? 0) || porMarca(a, b))
            .map((p) => ({
              slug: p.slug,
              celulas: [
                nome(p),
                ou(num(p.specs.capacidadeTotalL), " L"),
                ou(num(p.specs.capacidadeUtilL), " L"),
                ou(num(p.specs.batataMaxKg), " kg", 2),
                medidas(p),
              ],
            })),
        },
      ];
    case "purificador": {
      const consumos = [5, 8, 12];
      const comRefil = produtos("purificadores").filter((p) => num(p.specs.vidaUtilFiltroL) != null);
      const sem = produtos("purificadores").length - comRefil.length;
      return [
        {
          titulo: "Quanto o refil dura em litros e em meses",
          nota: `Duração = litros declarados ÷ (consumo diário × 30,4 dias). ${sem} dos ${produtos("purificadores").length} purificadores da base não declaram a vida útil do refil em litros e ficam fora da tabela.`,
          cabecalho: ["Modelo", "Refil declarado", "Prazo declarado", ...consumos.map((c) => `A ${c} L/dia`)],
          linhas: comRefil
            .sort((a, b) => (num(a.specs.vidaUtilFiltroL) ?? 0) - (num(b.specs.vidaUtilFiltroL) ?? 0) || porMarca(a, b))
            .map((p) => ({
              slug: p.slug,
              celulas: [
                nome(p),
                ou(num(p.specs.vidaUtilFiltroL), " L", 0),
                ou(num(p.specs.vidaUtilFiltroMeses), " meses", 0),
                ...consumos.map((c) => `${n(mesesNaCasa(p, c)!)} meses`),
              ],
            })),
        },
      ];
    }
    case "cooktop":
      return [
        {
          titulo: "Potência, corrente e disjuntor de cada cooktop",
          nota: "Corrente = potência declarada ÷ tensão. Só calculada na tensão que a ficha declara. Acima de 20 A não há tomada no padrão brasileiro.",
          cabecalho: ["Modelo", "Bocas", "Potência total", "Corrente a 127 V", "Corrente a 220 V", "Disjuntor declarado"],
          linhas: produtos("cooktops")
            .sort((a, b) => (num(a.specs.bocas) ?? 0) - (num(b.specs.bocas) ?? 0) || porMarca(a, b))
            .map((p) => {
              const w = num(p.specs.potenciaTotalW);
              const t = txt(p.specs.tensao);
              const a = (v: 127 | 220) => (!t.includes(String(v)) ? `Só ${v === 127 ? 220 : 127} V` : w == null ? NI : `${n(w / v)} A`);
              return {
                slug: p.slug,
                celulas: [nome(p), ou(num(p.specs.bocas), "", 0), ou(w, " W", 0), t ? a(127) : NI, t ? a(220) : NI, ou(num(p.specs.disjuntorA), " A", 0)],
              };
            }),
        },
      ];
    case "seguranca":
      return [
        {
          titulo: "Os gravadores da base e o que eles gravam",
          nota: "\"1080p Lite\" é 960 × 1080, metade da largura da câmera Full HD — a definição é do rodapé do datasheet da Intelbras.",
          cabecalho: ["Modelo", "Canais", "Gravação em 1920 × 1080", "HD máximo"],
          linhas: produtos("cftv")
            .filter((p) => txt(p.specs.tipo) === "Gravador DVR")
            .sort((a, b) => (num(a.specs.canais) ?? 0) - (num(b.specs.canais) ?? 0) || porMarca(a, b))
            .map((p) => ({
              slug: p.slug,
              celulas: [nome(p), ou(num(p.specs.canais), "", 0), txt(p.specs.gravacao1080p) || NI, ou(num(p.specs.hdMaxTb), " TB", 0)],
            })),
        },
      ];
    case "wifi":
      return [
        {
          titulo: "A cobertura que cada fabricante declara",
          nota: "Só os kits mesh desta base publicam área. A coluna do anúncio diz quantas unidades vêm no produto que o site linka.",
          cabecalho: ["Modelo", "1 unidade", "2 unidades", "3 unidades", "Unidades no anúncio"],
          linhas: Object.entries(COBERTURA)
            .filter(([slug]) => base[slug])
            .map(([slug, c]) => ({
              slug,
              celulas: [nome(base[slug]), ...[1, 2, 3].map((u) => (c[u] ? `${n(c[u])} m²` : NI)), ou(KIT_VENDIDO[slug] ?? null, "", 0)],
            })),
        },
      ];
    case "automacao": {
      const porTipo = new Map<string, Produto[]>();
      for (const p of produtos("casa-conectada")) {
        const t = txt(p.specs.tipo) || "Outros";
        porTipo.set(t, [...(porTipo.get(t) ?? []), p]);
      }
      const conta = (ps: Produto[], f: (p: Produto) => boolean) => String(ps.filter(f).length);
      return [
        {
          titulo: "O que a base tem de cada peça",
          nota: "Zigbee e Wi-Fi como a ficha declara a conexão. \"Sem internet\" conta só quem escreve que funciona sem a nuvem; ficha que não diz nada não entra na conta.",
          cabecalho: ["Peça", "Fichas", "Zigbee", "Wi-Fi", "Sem internet declarado"],
          linhas: [...porTipo.entries()]
            .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
            .map(([tipo, ps]) => ({
              celulas: [
                tipo,
                String(ps.length),
                conta(ps, (p) => /zigbee/i.test(txt(p.specs.conexao))),
                conta(ps, (p) => /wi-?fi/i.test(txt(p.specs.conexao))),
                conta(ps, (p) => p.specs.funcionaSemNuvem === true),
              ],
            })),
        },
      ];
    }
  }
}
