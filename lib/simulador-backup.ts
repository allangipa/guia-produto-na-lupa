import type { Item } from "./simulador-lista";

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
};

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

export function montarProjetoBackup(r: RespostasBackup): ProjetoBackup {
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

  const itens: Item[] = [
    {
      id: "bateria",
      grupo: "bateria",
      papel: "Banco de baterias",
      qtd: 1,
      especificacao: `Bateria com pelo menos ${n(nominal)} Wh nominais (${n(nominal / 1000, 2)} kWh). Em ampère-hora: ${TENSOES_BANCO.map((v) => `${n(nominal / v)} Ah em ${v} V`).join(", ")}.`,
      porque: semDesconto
        ? `${n(util)} Wh de consumo nas ${n(r.horas)} h, sem desconto de profundidade de descarga nem de eficiência.`
        : `${n(util)} Wh de consumo nas ${n(r.horas)} h, divididos por ${n(r.dod)}% de profundidade de descarga e ${n(r.eficiencia)}% de eficiência do inversor.`,
      regra: "Energia nominal = carga média × horas ÷ (profundidade de descarga × eficiência). Sem folga: é o mínimo que a conta dá.",
      confira: [
        "A profundidade de descarga que o fabricante da bateria declara, e com quantos ciclos.",
        "A corrente máxima de descarga da bateria, que precisa atender ao inversor.",
      ],
    },
    {
      id: "inversor",
      grupo: "inversor",
      papel: "Inversor híbrido",
      qtd: 1,
      especificacao: `Inversor híbrido com potência contínua de pelo menos ${n(c.simultaneaW)} W${c.picoW > c.simultaneaW ? ` e pico de pelo menos ${n(c.picoW)} W` : ""}, na tensão do banco de baterias.`,
      porque:
        c.picoW > c.simultaneaW
          ? `${n(c.simultaneaW)} W com tudo ligado ao mesmo tempo; no pior caso, tudo ligado e o maior motor dando partida, ${n(c.picoW)} W.`
          : `${n(c.simultaneaW)} W com tudo ligado ao mesmo tempo. Nenhum aparelho foi marcado com partida de motor.`,
      regra: "A potência contínua é a soma de tudo ligado; o pico soma a partida do maior motor. Compare com os watts que o inversor declara, não com o VA.",
      confira: [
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
      motivos.push(`Em 24 horas a mesma carga consome ${n(dia)} Wh. Cada placa de ${n(r.placaWp)} Wp, com ${n(r.hsp, 2)} horas de sol pleno, gera no máximo ${n(porPlaca)} Wh por dia.`);
      itens.push({
        id: "placas",
        grupo: "solar",
        papel: "Placa solar",
        qtd: placas,
        especificacao: `${n(placas)} ${placas === 1 ? "placa" : "placas"} de ${n(r.placaWp)} Wp, ${n(placas * r.placaWp)} Wp ao todo, para repor os ${n(dia)} Wh que a carga consome por dia.`,
        porque: `${n(dia)} Wh por dia ÷ ${n(porPlaca)} Wh por placa.`,
        regra: "Geração por placa = potência em Wp × horas de sol pleno. É o teto: a conta não desconta perda nenhuma, e a geração real é menor.",
        confira: [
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
          "A potência da placa que você vai comprar e as horas de sol pleno do pior mês no seu endereço: com os dois, volte e informe para ter a conta exata.",
          "A potência de placas que o inversor híbrido aceita na entrada, que precisa cobrir a soma das placas.",
          "As perdas do sistema (temperatura, sujeira, cabos, inversor), que o projeto de um integrador desconta.",
        ],
      });
    }
  }

  return { titulo: `Backup para ${n(c.simultaneaW)} W por ${n(r.horas)} ${r.horas === 1 ? "hora" : "horas"}`, motivos, avisos, itens };
}
