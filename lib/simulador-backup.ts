import type { Item } from "./simulador-lista";
import type { Produto } from "./specs";

/**
 * O projeto de backup residencial do /simulador, desde 01/12/2026: bateria,
 * inversor híbrido e placas solares. Puro — roda no navegador.
 *
 * A conta de autonomia veio de uma calculadora que o Allan montou fora do
 * site (calc.js) e pediu para portar; `calcularAutonomia` é ela, com os mesmos
 * nomes. Ficaram de fora o preço por kWh (o site não escreve preço) e a
 * completude de ficha (não há ficha de bateria na base).
 *
 * NENHUM NÚMERO É NOSSO
 *
 * O site não tem ficha de bateria estacionária, de inversor híbrido nem de
 * placa, e não tem fonte para valor típico de nada disso. Tudo o que entra na
 * conta é digitado pelo leitor, da etiqueta ou da ficha do que ele vai
 * comprar: watts, tempo ligado, partida do motor, profundidade de descarga,
 * eficiência do inversor, potência da placa e horas de sol pleno do lugar.
 * Profundidade e eficiência começam em 100% — o teto, sem desconto — e a tela
 * diz isso. A lista sai com a especificação de cada peça e sem link, como as
 * peças que o projeto de câmeras ainda não tem na base.
 *
 * Não há folga nossa: os números da lista são o mínimo que a conta dá. Folga
 * é decisão de projeto, e aqui ela seria um percentual inventado.
 */

export type Carga = {
  nome: string;
  /** Ficha do site de onde o número veio, nos projetos de exemplo. */
  slug?: string;
  qtd: number;
  /** Potência com o aparelho ligado. */
  potenciaW: number;
  /** % do tempo em que fica ligado. */
  usoPct: number;
  /** Multiplicador de partida (motor, compressor); 1 se não houver. */
  picoMult: number;
};

export type EntradaAutonomia = {
  /** Energia nominal da bateria. */
  energiaKwh: number;
  /** Profundidade de descarga, em % (0–100). */
  dod: number;
  /** Eficiência do inversor, em % (0–100). */
  eficiencia: number;
  cargas: Carga[];
  consumoInversorW?: number;
};

export type Autonomia = {
  utilKwh: number;
  mediaW: number;
  totalW: number;
  simultaneaW: number;
  /** Pior caso: tudo ligado e o maior motor dando partida. */
  picoW: number;
  horas: number | null;
};

export function calcularAutonomia(e: EntradaAutonomia): Autonomia {
  const utilKwh = e.energiaKwh * (e.dod / 100) * (e.eficiencia / 100);
  let mediaW = 0;
  let simultaneaW = 0;
  let maiorPartidaW = 0;
  for (const c of e.cargas) {
    const q = Number(c.qtd) || 0;
    const p = Number(c.potenciaW) || 0;
    const uso = (Number(c.usoPct) || 0) / 100;
    const pico = Number(c.picoMult) || 1;
    mediaW += q * p * uso;
    simultaneaW += q * p;
    if (q > 0) maiorPartidaW = Math.max(maiorPartidaW, p * (pico - 1));
  }
  const totalW = mediaW + (Number(e.consumoInversorW) || 0);
  return {
    utilKwh,
    mediaW,
    totalW,
    simultaneaW,
    picoW: simultaneaW + maiorPartidaW,
    horas: totalW > 0 ? (utilKwh * 1000) / totalW : null,
  };
}

export type RespostasBackup = {
  cargas: Carga[];
  /** Quantas horas sem rede o projeto precisa cobrir. */
  horas: number;
  dod: number;
  eficiencia: number;
  consumoInversorW: number;
  solar: boolean;
  /** Potência de cada placa, em Wp. */
  placaWp: number;
  /** Horas de sol pleno do lugar, em kWh/m² por dia. */
  hsp: number;
  /** Em que tensão estão os aparelhos do backup. Decide quais inversores da base servem. */
  tensaoCasa: TensaoCasa;
};

export type TensaoCasa = "127" | "220" | "ambas";

const carga = (nome: string, qtd = 0): Carga => ({ nome, qtd, potenciaW: 0, usoPct: 100, picoMult: 1 });

export const RESPOSTAS_BACKUP: RespostasBackup = {
  cargas: [carga("Geladeira ou freezer", 1), carga("Iluminação", 1), carga("Roteador e modem", 1), carga("TV", 0), carga("Outro aparelho", 0)],
  horas: 4,
  dod: 100,
  eficiencia: 100,
  consumoInversorW: 0,
  solar: false,
  placaWp: 0,
  hsp: 0,
  tensaoCasa: "220",
};

export const GRUPOS_BACKUP = [
  { grupo: "bateria", titulo: "Bateria" },
  { grupo: "inversor", titulo: "Inversor híbrido" },
  { grupo: "solar", titulo: "Placas solares" },
];

/**
 * A grade das placas, para quem ainda não sabe a placa nem o sol do lugar
 * (pedido do Allan em 01/12/2026: sugerir as placas sempre). São valores
 * redondos, escolhidos só para dar a ordem de grandeza: não são a potência de
 * placa nenhuma nem o sol de lugar nenhum, e a lista diz isso.
 */
export const GRADE_WP = [400, 500, 600];
export const GRADE_HSP = [3, 4, 5];

/** Tensões de banco em que a energia é convertida para ampère-hora. */
export const TENSOES_BANCO = [12, 24, 48];

const n = (v: number, casas = 0) => v.toLocaleString("pt-BR", { maximumFractionDigits: casas });

export const contaDoBackup = (r: RespostasBackup) =>
  calcularAutonomia({ energiaKwh: 0, dod: r.dod, eficiencia: r.eficiencia, cargas: r.cargas, consumoInversorW: r.consumoInversorW });

/** Energia nominal que a bateria precisa ter, em Wh, para cobrir as horas. */
export function energiaNominalWh(r: RespostasBackup): number {
  const fator = (r.dod / 100) * (r.eficiencia / 100);
  return fator > 0 ? (contaDoBackup(r).totalW * r.horas) / fator : 0;
}

export type ProjetoBackup = { titulo: string; motivos: string[]; avisos: string[]; itens: Item[] };

/**
 * INDICAÇÃO DE MODELO, desde 01/12/2026, quando abriram as categorias de
 * baterias estacionárias e de inversores (pedido do Allan: "ter indicações ao
 * final do projeto").
 *
 * Bateria: só entra a que escreve a tensão nominal e uma capacidade — a
 * energia em Wh é conta nossa, tensão × ampère-hora, e sem a tensão escrita
 * não há conta. Os quatro cartões da Freedom não escrevem a tensão nominal e
 * ficam fora da indicação, com aviso. Entre as que cabem, a que pede menos
 * unidades; no empate, a de menor energia total.
 *
 * Inversor: potência contínua declarada maior ou igual à soma de tudo ligado,
 * e saída na tensão da casa. "230 V" e "220/230 V" atendem 220; "120 V"
 * atende a casa de 127 com aviso quando a ficha não escreve 127; só a
 * saída em fase dividida atende as duas. Entre os que cabem, o menor.
 */
const num = (v: unknown) => (typeof v === "number" ? v : null);
const txt = (v: unknown) => (typeof v === "string" ? v : "");

/** Energia de uma bateria, em Wh, quando a ficha escreve tensão e capacidade. */
export function energiaDaBateriaWh(p: Produto): { wh: number; conta: string } | null {
  const v = num(p.specs.tensaoNominalV);
  const c20 = num(p.specs.capacidadeC20Ah);
  const nominal = num(p.specs.capacidadeNominalAh);
  const ah = c20 ?? nominal;
  if (v == null || ah == null) return null;
  return { wh: v * ah, conta: `${n(v)} V × ${n(ah)} Ah${c20 != null ? " em C20" : ""}` };
}

/** Quais tensões de casa a saída do inversor atende, pela frase da ficha. */
export function saidasDoInversor(p: Produto): { v127: boolean; v220: boolean } {
  const s = txt(p.specs.tensaoSaida);
  const baixa = /\b(110|120|127)\b/.test(s);
  const alta = /\b(220|230|240)\b/.test(s);
  return { v127: baixa, v220: alta };
}

function indicarBateria(nominalWh: number, base: Produto[]): Partial<Item> & { aviso?: string } {
  const todas = base.filter((p) => p.categoria === "baterias-estacionarias");
  if (!todas.length || nominalWh <= 0) return {};
  const com = todas
    .map((p) => ({ p, e: energiaDaBateriaWh(p) }))
    .filter((x): x is { p: Produto; e: { wh: number; conta: string } } => x.e != null)
    .map((x) => ({ ...x, qtd: Math.ceil(nominalWh / x.e.wh) }))
    .sort((a, b) => a.qtd - b.qtd || a.qtd * a.e.wh - b.qtd * b.e.wh);
  const sem = todas.length - com.length;
  const aviso = sem
    ? `${sem} das ${todas.length} baterias da base não escrevem a tensão nominal na ficha oficial, e o simulador não as converte em watt-hora. A capacidade delas, em C20, está na categoria de baterias estacionárias.`
    : undefined;
  if (!com.length) return { aviso };
  const frase = (x: (typeof com)[number]) => `${n(x.qtd)} × ${x.p.nome}: ${x.e.conta} = ${n(x.e.wh)} Wh cada, ${n(x.qtd * x.e.wh)} Wh ao todo`;
  const [a, ...resto] = com;
  return {
    aviso,
    produto: a.p.slug,
    qtd: a.qtd,
    porque: `Para ${n(nominalWh)} Wh nominais: ${frase(a)}. A energia em Wh é conta nossa, da tensão e da capacidade que a ficha escreve.`,
    alternativa: resto[0] ? { produto: resto[0].p.slug, motivo: frase(resto[0]) } : undefined,
  };
}

function indicarInversor(simultaneaW: number, casa: TensaoCasa, base: Produto[]): Partial<Item> & { aviso?: string } {
  const todos = base.filter((p) => p.categoria === "inversores");
  if (!todos.length || simultaneaW <= 0) return {};
  const serve = (p: Produto) => {
    const s = saidasDoInversor(p);
    return casa === "ambas" ? s.v127 && s.v220 : casa === "127" ? s.v127 : s.v220;
  };
  const cabem = todos
    .filter((p) => (num(p.specs.potenciaW) ?? 0) >= simultaneaW && serve(p))
    .sort((a, b) => (num(a.specs.potenciaW) ?? 0) - (num(b.specs.potenciaW) ?? 0) || (num(a.specs.pesoKg) ?? 999) - (num(b.specs.pesoKg) ?? 999));
  const rotuloCasa = casa === "ambas" ? "110/127 V e 220 V" : `${casa} V`;
  if (!cabem.length) {
    return { aviso: `Nenhum dos ${todos.length} inversores da base declara ${n(simultaneaW)} W contínuos com saída para ${rotuloCasa}.` };
  }
  const frase = (p: Produto) =>
    [`${n(num(p.specs.potenciaW) ?? 0)} W contínuos`, `saída de ${txt(p.specs.tensaoSaida)}`, txt(p.specs.pico) ? `pico de ${txt(p.specs.pico)}` : null, txt(p.specs.tensaoBateria) ? `bateria de ${txt(p.specs.tensaoBateria)}` : null]
      .filter(Boolean)
      .join(", ");
  const [a, ...resto] = cabem;
  return {
    aviso: [
      casa === "127" && !/\b127\b/.test(txt(a.specs.tensaoSaida)) ? "A ficha do inversor indicado para casa de 127 V declara saída de 110 ou 120 V, não de 127." : null,
      /^só inversor/i.test(txt(a.specs.tipo)) ? `O ${a.nome} é só inversor: não carrega a bateria nem tem entrada de placas. O carregador ou o controlador de carga é outro aparelho.` : null,
    ].filter(Boolean).join(" ") || undefined,
    produto: a.slug,
    porque: `Para ${n(simultaneaW)} W com tudo ligado, em ${rotuloCasa}, o menor da base que cabe é o ${a.nome}: ${frase(a)}.`,
    alternativa: resto[0] ? { produto: resto[0].slug, motivo: frase(resto[0]) } : undefined,
    outras: resto.slice(1, 2).map((o) => ({ produto: o.slug, motivo: frase(o) })),
  };
}

/**
 * A placa da base mais próxima da potência que o leitor informou, desde
 * 02/12/2026. A quantidade é refeita com os Wp da ficha, e a conta de fileira
 * (limite de tensão do inversor ÷ Voc) só sai quando as duas fichas escrevem o
 * número. É divisão simples, sem a correção de temperatura, e a página diz.
 */
function indicarPlaca(diaWh: number, placaWp: number, hsp: number, inversor: Produto | undefined, base: Produto[]): Partial<Item> & { aviso?: string; confira: string[] } {
  const w = (p: Produto) => num(p.specs.potenciaW) ?? 0;
  const todas = base.filter((p) => p.categoria === "paineis-solares" && w(p) > 0);
  if (!todas.length || diaWh <= 0 || hsp <= 0) return { confira: [] };
  const qtdDe = (p: Produto) => Math.ceil(diaWh / (w(p) * hsp));
  const frase = (p: Produto) => `${n(qtdDe(p))} × ${p.nome}: ${n(w(p))} Wp × ${n(hsp, 2)} h = ${n(w(p) * hsp)} Wh por placa, ${n(qtdDe(p) * w(p))} Wp ao todo`;
  const [a, ...resto] = [...todas].sort((x, y) => Math.abs(w(x) - placaWp) - Math.abs(w(y) - placaWp) || w(y) - w(x));
  const qtd = qtdDe(a);
  const confira: string[] = [];
  let aviso: string | undefined;
  const voc = num(a.specs.vocV);
  if (inversor) {
    const vmax = num(inversor.specs.tensaoFvMaxV);
    const fv = num(inversor.specs.potenciaFvMaxW);
    if (vmax && voc) {
      confira.push(
        `A fileira: pela divisão simples, cabem até ${n(Math.floor(vmax / voc))} placas dessas em série nos ${n(vmax)} V de entrada do ${inversor.nome} (Voc de ${n(voc, 2)} V cada). É o teto: a Voc sobe no frio, e o projeto desconta isso.`,
      );
    } else {
      confira.push(`A ficha do ${inversor.nome} não traz a tensão máxima das placas; sem ela não há conta de fileira.`);
    }
    if (fv && qtd * w(a) > fv) {
      aviso = `As ${n(qtd)} placas indicadas somam ${n(qtd * w(a))} Wp, acima dos ${n(fv)} W de placas que a ficha do ${inversor.nome} declara na entrada.`;
    }
  }
  confira.push("A tensão máxima do sistema na ficha da placa, que limita a fileira inteira, e a faixa do MPPT do inversor, onde a soma das Vmp precisa cair.");
  return {
    aviso,
    confira,
    produto: a.slug,
    qtd,
    porque: `Entre as ${n(todas.length)} fichas de painel do site, a de potência mais próxima dos ${n(placaWp)} Wp informados é o ${a.nome}. Com os Wp dela: ${frase(a)}.`,
    alternativa: resto[0] ? { produto: resto[0].slug, motivo: frase(resto[0]) } : undefined,
  };
}

export function montarProjetoBackup(r: RespostasBackup, baseTodas: Record<string, Produto> = {}): ProjetoBackup {
  const base = Object.values(baseTodas);
  const c = contaDoBackup(r);
  const usadas = r.cargas.filter((x) => x.qtd > 0 && x.potenciaW > 0);
  const nominal = energiaNominalWh(r);
  const util = c.totalW * r.horas;
  const semDesconto = r.dod >= 100 && r.eficiencia >= 100;
  const avisos: string[] = [];

  const motivos = [
    `Os aparelhos somam ${n(c.simultaneaW)} W com tudo ligado e ${n(c.mediaW)} W na média, contando o tempo em que cada um funciona: ${usadas
      .map((x) => `${x.qtd > 1 ? `${n(x.qtd)} × ` : ""}${x.slug ? x.nome : x.nome.toLowerCase()} de ${n(x.potenciaW, 1)} W${x.usoPct < 100 ? ` em ${n(x.usoPct)}% do tempo` : ""}`)
      .join(", ")}.`,
    `Para ${n(r.horas)} ${r.horas === 1 ? "hora" : "horas"} sem rede, a carga média${r.consumoInversorW > 0 ? `, mais os ${n(r.consumoInversorW)} W do próprio inversor,` : ""} consome ${n(util)} Wh.`,
  ];

  const semWatts = r.cargas.filter((x) => x.qtd > 0 && x.potenciaW <= 0);
  if (semWatts.length) {
    avisos.push(`Sem os watts de ${semWatts.map((x) => x.nome.toLowerCase()).join(", ")}, eles ficaram fora da conta. O número está na etiqueta do aparelho.`);
  }
  if (semDesconto) {
    avisos.push(
      "Profundidade de descarga e eficiência do inversor ficaram em 100%: a bateria abaixo é o piso, sem desconto nenhum. A ficha da bateria e a do inversor trazem os dois números; com eles, a energia pedida sobe.",
    );
  }
  avisos.push(
    "É aritmética com os números que você digitou, e não medição nem promessa de fabricante. O projeto elétrico, a proteção e a ligação com a rede da distribuidora são trabalho de profissional habilitado.",
  );

  const bat = indicarBateria(nominal, base);
  const invIndicado = indicarInversor(c.simultaneaW, r.tensaoCasa, base);
  if (bat.aviso) avisos.push(bat.aviso);
  if (invIndicado.aviso) avisos.push(invIndicado.aviso);
  const requisitoBateria = `Pelo menos ${n(nominal)} Wh nominais (${n(nominal / 1000, 2)} kWh): ${TENSOES_BANCO.map((v) => `${n(nominal / v)} Ah em ${v} V`).join(", ")}.`;

  const itens: Item[] = [
    {
      id: "bateria",
      grupo: "bateria",
      papel: "Banco de baterias",
      qtd: bat.qtd ?? 1,
      produto: bat.produto,
      alternativa: bat.alternativa,
      especificacao: `Bateria com pelo menos ${n(nominal)} Wh nominais (${n(nominal / 1000, 2)} kWh). Em ampère-hora: ${TENSOES_BANCO.map((v) => `${n(nominal / v)} Ah em ${v} V`).join(", ")}.`,
      porque: semDesconto
        ? `${n(util)} Wh de consumo nas ${n(r.horas)} h, sem desconto de profundidade de descarga nem de eficiência.${bat.porque ? ` ${bat.porque}` : ""}`
        : `${n(util)} Wh de consumo nas ${n(r.horas)} h, divididos por ${n(r.dod)}% de profundidade de descarga e ${n(r.eficiencia)}% de eficiência do inversor.${bat.porque ? ` ${bat.porque}` : ""}`,
      regra: `Energia nominal = carga média × horas ÷ (profundidade de descarga × eficiência). Sem folga: é o mínimo que a conta dá.${bat.produto ? " Entre as baterias da base que escrevem a tensão nominal, a que pede menos unidades." : ""}`,
      confira: [
        ...(bat.produto
          ? [
              requisitoBateria,
              "A tensão do banco precisa ser a do inversor: baterias de 12 V vão em série, e o número de unidades tem de fechar em 2 para 24 V ou em 4 para 48 V.",
            ]
          : []),
        "A profundidade de descarga que o fabricante da bateria declara, e com quantos ciclos.",
        "A corrente máxima de descarga da bateria, que precisa atender ao inversor.",
      ],
    },
    {
      id: "inversor",
      grupo: "inversor",
      papel: "Inversor híbrido",
      qtd: 1,
      produto: invIndicado.produto,
      alternativa: invIndicado.alternativa,
      outras: invIndicado.outras,
      especificacao: `Inversor híbrido com potência contínua de pelo menos ${n(c.simultaneaW)} W${c.picoW > c.simultaneaW ? ` e pico de pelo menos ${n(c.picoW)} W` : ""}, na tensão do banco de baterias.`,
      porque:
        (c.picoW > c.simultaneaW
          ? `${n(c.simultaneaW)} W com tudo ligado ao mesmo tempo; no pior caso, tudo ligado e o maior motor dando partida, ${n(c.picoW)} W.`
          : `${n(c.simultaneaW)} W com tudo ligado ao mesmo tempo. Nenhum aparelho foi marcado com partida de motor.`) + (invIndicado.porque ? ` ${invIndicado.porque}` : ""),
      regra: `A potência contínua é a soma de tudo ligado; o pico soma a partida do maior motor. Compare com os watts que o inversor declara, não com o VA.${invIndicado.produto ? " Entre os inversores da base com saída na tensão da casa, o de menor potência que cabe." : ""}`,
      confira: [
        ...(invIndicado.produto && c.picoW > c.simultaneaW ? [`O pico de ${n(c.picoW)} W do seu projeto contra o pico que a ficha do inversor declara: a comparação é sua, porque as fichas misturam W e VA.`] : []),
        ...(invIndicado.produto ? ["A garantia no Brasil: um documento dos inversores da base declara, o da Intelbras."] : []),
        "A potência de pico do inversor e por quantos segundos ele a sustenta.",
        "O consumo do inversor sem carga, que entra na conta da bateria.",
        "As tensões de bateria e a potência de placas que o inversor aceita.",
      ],
    },
  ];

  {
    const dia = c.totalW * 24;
    const porPlaca = r.solar ? r.placaWp * r.hsp : 0;
    if (porPlaca > 0) {
      const placas = Math.ceil(dia / porPlaca);
      const inv = itens.find((i) => i.id === "inversor")!;
      inv.especificacao = `${inv.especificacao!.replace(/\.$/, "")}, e entrada de placas de pelo menos ${n(placas * r.placaWp)} Wp.`;
      inv.confira = [`A entrada de placas do inversor, que precisa aceitar os ${n(placas * r.placaWp)} Wp do projeto e a tensão da fileira.`, ...(inv.confira ?? [])];
      motivos.push(`Em 24 horas a mesma carga consome ${n(dia)} Wh. Cada placa de ${n(r.placaWp)} Wp, com ${n(r.hsp, 2)} horas de sol pleno, gera no máximo ${n(porPlaca)} Wh por dia.`);
      const pl = indicarPlaca(dia, r.placaWp, r.hsp, invIndicado.produto ? baseTodas[invIndicado.produto] : undefined, base);
      if (pl.aviso) avisos.push(pl.aviso);
      itens.push({
        id: "placas",
        grupo: "solar",
        papel: "Placa solar",
        qtd: pl.qtd ?? placas,
        produto: pl.produto,
        alternativa: pl.alternativa,
        especificacao: `${n(placas)} ${placas === 1 ? "placa" : "placas"} de ${n(r.placaWp)} Wp, ${n(placas * r.placaWp)} Wp ao todo, para repor os ${n(dia)} Wh que a carga consome por dia.`,
        porque: `${n(dia)} Wh por dia ÷ ${n(porPlaca)} Wh por placa de ${n(r.placaWp)} Wp dá ${n(placas)}.${pl.porque ? ` ${pl.porque}` : ""}`,
        regra: `Geração por placa = potência em Wp × horas de sol pleno. É o teto: a conta não desconta perda nenhuma, e a geração real é menor.${pl.produto ? " Entre as placas da base, a de potência mais próxima da que você informou." : ""}`,
        confira: [
          ...pl.confira,
          "As perdas do sistema (temperatura, sujeira, cabos, inversor), que o projeto de um integrador desconta.",
          "As horas de sol pleno do pior mês do ano no seu endereço, e não a média anual.",
        ],
      });
    } else {
      const conta = (wp: number, h: number) => Math.ceil(dia / (wp * h));
      const pior = conta(GRADE_WP[0], GRADE_HSP[0]);
      motivos.push(`Em 24 horas a mesma carga consome ${n(dia)} Wh, e é isso que as placas precisam repor para a bateria voltar cheia no dia seguinte.`);
      itens.push({
        id: "placas",
        grupo: "solar",
        papel: "Placa solar, no pior caso da grade",
        qtd: pior,
        especificacao: `Para repor ${n(dia)} Wh por dia: ${GRADE_WP.map((wp) => `com placas de ${wp} Wp, ${GRADE_HSP.map((h) => `${n(conta(wp, h))} a ${h} h de sol pleno`).join(", ")}`).join("; ")}.`,
        porque: `A quantidade depende da placa e do sol do seu endereço, que você ainda não informou. O número ao lado é o pior caso da grade: placas de ${GRADE_WP[0]} Wp com ${GRADE_HSP[0]} horas de sol pleno.`,
        regra: "Placas = consumo de um dia ÷ (potência da placa em Wp × horas de sol pleno). Os Wp e as horas da grade são valores redondos, só para a ordem de grandeza; a conta não desconta perda nenhuma.",
        confira: [
          "A potência da placa que você vai comprar e as horas de sol pleno do pior mês no seu endereço: com os dois, volte e informe para ter a conta exata e a indicação de um módulo entre as fichas do site.",
          "A potência de placas que o inversor híbrido aceita na entrada, que precisa cobrir a soma das placas.",
          "As perdas do sistema (temperatura, sujeira, cabos, inversor), que o projeto de um integrador desconta.",
        ],
      });
    }
  }

  return { titulo: `Backup para ${n(c.simultaneaW)} W por ${n(r.horas)} ${r.horas === 1 ? "hora" : "horas"}`, motivos, avisos, itens };
}
