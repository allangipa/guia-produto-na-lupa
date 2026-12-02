import type { Item } from "./simulador-lista";

/**
 * A ÁREA DO ELETRICISTA do /simulador, desde 01/12/2026: o dimensionamento de
 * um circuito — corrente, seção do condutor, queda de tensão e disjuntor.
 * Puro — roda no navegador.
 *
 * MUDANÇA DE REGRA, POR DECISÃO DO ALLAN
 *
 * Até esta data o site não indicava fio nem disjuntor: o simulador de cooktop
 * dá a corrente e para ali ("é dimensionamento de instalação, trabalho do
 * eletricista"). Em 01/12/2026 o Allan pediu uma área do eletricista "com fio
 * e disjuntor". A regra de fonte não mudou: nenhum número daqui é nosso.
 *
 * DE ONDE VEM CADA TABELA
 *
 * - Capacidade de condução, seção mínima, fatores de temperatura e de
 *   agrupamento, resistência do condutor e limite de queda de tensão: Guia de
 *   Dimensionamento de Cabos para Baixa Tensão da Prysmian, versão 9/2020,
 *   que declara reproduzir as tabelas 36, 40, 42 e 47 e os itens 6.2.6 e
 *   6.2.7 da NBR 5410:2004. O site não leu a norma (é paga): a fonte é o guia
 *   do fabricante, e a página diz isso.
 * - Condição de sobrecarga (IB ≤ In ≤ Iz) e correntes nominais de disjuntor:
 *   catálogo de minidisjuntores 5SL, 5SY e 5SP da Siemens, janeiro de 2022.
 *
 * O QUE A CONTA NÃO FAZ, E DIZ QUE NÃO FAZ
 *
 * Só o método de referência B1 (condutores isolados em eletroduto embutido em
 * alvenaria ou aparente), cobre, isolação de PVC a 70 °C, de 1,5 a 35 mm².
 * Não verifica curto-circuito, proteção contra choque, DR, neutro reduzido
 * nem condutor de proteção — três dos seis critérios que o guia lista. A
 * queda de tensão usa só a resistência do condutor a 70 °C; a reatância da
 * linha, que o guia inclui, fica de fora, e pesa pouco nessas seções com
 * fator de potência alto. Não há folga nossa.
 */

export const FONTE_CABOS = {
  titulo: "Guia de Dimensionamento de Cabos para Baixa Tensão, Prysmian, versão 9/2020",
  url: "https://br.prysmian.com/sites/default/files/atoms/files/Guia_de_Dimensionamento-Baixa_Tensao_Rev9.pdf",
};
export const FONTE_DISJUNTOR = {
  titulo: "Catálogo de minidisjuntores 5SL, 5SY e 5SP, Siemens, janeiro de 2022",
  url: "https://assets.new.siemens.com/siemens/assets/api/uuid:5e2a000b-6c1f-43be-853e-1799db7956e2/catalogo-minidisjuntores-janeiro-2022-net.pdf",
};
export const CONSULTADAS_EM = "2026-12-01";

/**
 * Tabela 7 do guia da Prysmian ("conforme tabela 36 da NBR 5410:2004"), método
 * B1, cobre, PVC, 70 °C no condutor e 30 °C no ambiente: ampères com 2 e com 3
 * condutores carregados. A resistência é a da tabela 18 do mesmo guia, em
 * corrente contínua a 20 °C, cobre classe 5 (flexível), em Ω/km.
 */
export const SECOES: { mm2: number; b1: { 2: number; 3: number }; r20: number }[] = [
  { mm2: 1.5, b1: { 2: 17.5, 3: 15.5 }, r20: 13.3 },
  { mm2: 2.5, b1: { 2: 24, 3: 21 }, r20: 7.98 },
  { mm2: 4, b1: { 2: 32, 3: 28 }, r20: 4.95 },
  { mm2: 6, b1: { 2: 41, 3: 36 }, r20: 3.3 },
  { mm2: 10, b1: { 2: 57, 3: 50 }, r20: 1.91 },
  { mm2: 16, b1: { 2: 76, 3: 68 }, r20: 1.21 },
  { mm2: 25, b1: { 2: 101, 3: 89 }, r20: 0.78 },
  { mm2: 35, b1: { 2: 125, 3: 110 }, r20: 0.554 },
];

/** Tabela 11 do guia ("conforme tabela 40 da NBR 5410:2004"), PVC, temperatura ambiente. */
export const FATOR_TEMPERATURA: Record<number, number> = {
  10: 1.22, 15: 1.17, 20: 1.12, 25: 1.06, 30: 1, 35: 0.94, 40: 0.87, 45: 0.79, 50: 0.71, 55: 0.61, 60: 0.5,
};

/**
 * Tabela 13 do guia ("conforme tabela 42 da NBR 5410:2004"), condutores em
 * feixe ou em conduto fechado: de 1 a 8 circuitos; o nono valor vale de 9 a 11.
 */
export const FATOR_AGRUPAMENTO = [1, 0.8, 0.7, 0.65, 0.6, 0.57, 0.54, 0.52, 0.5];

/** Tabela 2 do guia (6.2.6 da NBR 5410:2004): seção mínima em cobre, mm². */
export const SECAO_MINIMA = { iluminacao: 1.5, forca: 2.5 } as const;

/** Nota 1 de 6.1 do guia: queda máxima nos circuitos terminais, em %. */
export const QUEDA_TERMINAL_PCT = 4;

/** Guia, 6.3: coeficiente de temperatura do cobre a 20 °C e temperatura de operação do PVC. */
const ALFA_COBRE = 0.00393;
const T_OPERACAO = 70;

/** Correntes nominais da linha 5SL6 da Siemens, curvas B e C, de 6 a 63 A. */
export const DISJUNTORES = [6, 10, 13, 16, 20, 25, 32, 40, 50, 63];

export type Uso = keyof typeof SECAO_MINIMA;
export type Condutores = 2 | 3;

export type RespostasCircuito = {
  potenciaW: number;
  tensao: 127 | 220 | 380;
  /** 2: fase e neutro ou duas fases. 3: trifásico. */
  condutores: Condutores;
  /** Fator de potência, em % (50–100). */
  fpPct: number;
  comprimentoM: number;
  uso: Uso;
  temperatura: number;
  /** Circuitos no mesmo eletroduto, contando este. 9 vale "9 a 11". */
  circuitos: number;
  quedaMaxPct: number;
};

export const RESPOSTAS_CIRCUITO: RespostasCircuito = {
  potenciaW: 0,
  tensao: 220,
  condutores: 2,
  fpPct: 100,
  comprimentoM: 0,
  uso: "forca",
  temperatura: 30,
  circuitos: 1,
  quedaMaxPct: QUEDA_TERMINAL_PCT,
};

export const GRUPOS_CIRCUITO = [
  { grupo: "condutor", titulo: "Condutor" },
  { grupo: "protecao", titulo: "Proteção" },
];

const n = (v: number, casas = 1) => v.toLocaleString("pt-BR", { maximumFractionDigits: casas });

/** Corrente de projeto: P ÷ (V × FP), com √3 no trifásico. */
export function correnteDeProjeto(r: RespostasCircuito): number {
  const fp = r.fpPct / 100;
  if (r.potenciaW <= 0 || fp <= 0) return 0;
  return r.potenciaW / ((r.condutores === 3 ? Math.sqrt(3) : 1) * r.tensao * fp);
}

export const fatorDeCorrecao = (r: RespostasCircuito) =>
  (FATOR_TEMPERATURA[r.temperatura] ?? 1) * FATOR_AGRUPAMENTO[Math.min(Math.max(r.circuitos, 1), FATOR_AGRUPAMENTO.length) - 1];

/** Queda de tensão em %, só com a resistência do condutor a 70 °C. */
export function quedaPct(r: RespostasCircuito, s: (typeof SECOES)[number], corrente: number): number {
  const r70 = s.r20 * (1 + ALFA_COBRE * (T_OPERACAO - 20));
  const k = r.condutores === 3 ? Math.sqrt(3) : 2;
  const volts = k * corrente * (r.comprimentoM / 1000) * r70 * (r.fpPct / 100);
  return (volts / r.tensao) * 100;
}

export type Dimensionamento = {
  ib: number;
  fator: number;
  porMinima: number;
  porCapacidade: number | null;
  porQueda: number | null;
  /** A maior das três; nula se alguma não coube até 35 mm². */
  secao: (typeof SECOES)[number] | null;
  iz: number | null;
  quedaPct: number | null;
  disjuntor: number | null;
  /** Seção que foi preciso subir para caber um disjuntor entre IB e Iz. */
  subiuPeloDisjuntor: boolean;
};

export function dimensionar(r: RespostasCircuito): Dimensionamento {
  const ib = correnteDeProjeto(r);
  const fator = fatorDeCorrecao(r);
  const iz = (s: (typeof SECOES)[number]) => s.b1[r.condutores] * fator;
  const porMinima = SECAO_MINIMA[r.uso];
  const cap = SECOES.find((s) => iz(s) >= ib) ?? null;
  const queda = SECOES.find((s) => quedaPct(r, s, ib) <= r.quedaMaxPct) ?? null;
  const base: Dimensionamento = {
    ib,
    fator,
    porMinima,
    porCapacidade: cap?.mm2 ?? null,
    porQueda: queda?.mm2 ?? null,
    secao: null,
    iz: null,
    quedaPct: null,
    disjuntor: null,
    subiuPeloDisjuntor: false,
  };
  if (!cap || !queda || ib <= 0) return base;
  const maior = Math.max(porMinima, cap.mm2, queda.mm2);
  let i = SECOES.findIndex((s) => s.mm2 === maior);
  const cabe = (s: (typeof SECOES)[number]) => DISJUNTORES.find((d) => d >= ib && d <= iz(s)) ?? null;
  const inicial = i;
  while (i < SECOES.length && cabe(SECOES[i]) == null) i++;
  if (i >= SECOES.length) {
    const s = SECOES[inicial];
    return { ...base, secao: s, iz: iz(s), quedaPct: quedaPct(r, s, ib) };
  }
  const s = SECOES[i];
  return { ...base, secao: s, iz: iz(s), quedaPct: quedaPct(r, s, ib), disjuntor: cabe(s), subiuPeloDisjuntor: i > inicial };
}

export type ProjetoCircuito = { titulo: string; motivos: string[]; avisos: string[]; itens: Item[] };

export function montarProjetoCircuito(r: RespostasCircuito): ProjetoCircuito {
  const d = dimensionar(r);
  const tipo = r.condutores === 3 ? "trifásico" : "monofásico ou bifásico";
  const motivos = [
    `Corrente de projeto: ${n(r.potenciaW, 0)} W em ${r.tensao} V, circuito ${tipo}, fator de potência ${n(r.fpPct / 100, 2)} — ${n(d.ib)} A.`,
    `Fator de correção ${n(d.fator, 2)}: ${n(FATOR_TEMPERATURA[r.temperatura] ?? 1, 2)} pela temperatura ambiente de ${r.temperatura} °C e ${n(FATOR_AGRUPAMENTO[Math.min(r.circuitos, 9) - 1], 2)} por ${r.circuitos >= 9 ? "9 a 11 circuitos" : r.circuitos === 1 ? "um circuito só" : `${r.circuitos} circuitos`} no eletroduto.`,
    `Três critérios, e vale a maior seção: ${n(d.porMinima)} mm² pela seção mínima de ${r.uso === "forca" ? "circuito de força (tomadas incluídas)" : "circuito de iluminação"}, ${d.porCapacidade == null ? "acima de 35 mm²" : `${n(d.porCapacidade)} mm²`} pela capacidade de condução e ${d.porQueda == null ? "acima de 35 mm²" : `${n(d.porQueda)} mm²`} pela queda de tensão de até ${n(r.quedaMaxPct)}% em ${n(r.comprimentoM, 0)} m.`,
  ];
  const avisos = [
    "Vale para condutores de cobre com isolação de PVC, em eletroduto embutido em alvenaria ou aparente (método de referência B1). Outra maneira de instalar tem outra tabela.",
    "A conta não verifica curto-circuito, proteção contra choque, DR, neutro nem condutor de proteção, e não substitui o projeto: confira com a NBR 5410 e com o catálogo do disjuntor que for instalar.",
  ];
  if (r.quedaMaxPct > QUEDA_TERMINAL_PCT) {
    avisos.unshift(`O guia da Prysmian registra que a queda nos circuitos terminais não pode passar de ${QUEDA_TERMINAL_PCT}%. Você informou ${n(r.quedaMaxPct)}%.`);
  }

  if (!d.secao) {
    return {
      titulo: `Circuito de ${n(d.ib)} A`,
      motivos,
      avisos: ["Algum dos critérios pede mais de 35 mm², e a ferramenta para em 35 mm². Acima disso a reatância da linha pesa na queda de tensão e a conta daqui deixa de servir.", ...avisos],
      itens: [],
    };
  }

  const itens: Item[] = [
    {
      id: "condutor",
      grupo: "condutor",
      papel: "Condutor de fase",
      qtd: r.condutores,
      especificacao: `Cabo de cobre flexível, isolação de PVC 70 °C, de ${n(d.secao.mm2)} mm².`,
      porque: `Nessa seção a capacidade de condução é de ${n(d.iz!)} A (${n(d.secao.b1[r.condutores])} A da tabela × ${n(d.fator, 2)}), para ${n(d.ib)} A de projeto, e a queda de tensão fica em ${n(d.quedaPct!, 2)}%.${d.subiuPeloDisjuntor ? " A seção subiu um degrau além dos três critérios para caber um disjuntor entre a corrente de projeto e a capacidade do cabo." : ""}`,
      regra: "Capacidade: tabela 7 do guia da Prysmian (tabela 36 da NBR 5410:2004), método B1. Queda: 2 × corrente × comprimento × resistência a 70 °C × fator de potência (√3 no trifásico), sem a reatância.",
      confira: [
        "A seção do neutro e a do condutor de proteção, que têm tabela própria.",
        "Se a maneira de instalar é mesmo a do método B1.",
      ],
    },
  ];
  if (d.disjuntor != null) {
    itens.push({
      id: "disjuntor",
      grupo: "protecao",
      papel: "Disjuntor",
      qtd: 1,
      especificacao: `Disjuntor termomagnético com corrente nominal de ${d.disjuntor} A.`,
      porque: `${n(d.ib)} A de projeto ≤ ${d.disjuntor} A do disjuntor ≤ ${n(d.iz!)} A de capacidade do cabo.`,
      regra: "IB ≤ In ≤ Iz, a condição de sobrecarga como o catálogo da Siemens a escreve. In é o menor valor da série de 6 a 63 A que atende.",
      confira: [
        "A segunda condição, I2 ≤ 1,45 Iz: depende da corrente convencional de atuação do disjuntor escolhido.",
        "A curva (B ou C), pela carga, e o número de polos, pelo circuito.",
        "A capacidade de interrupção do disjuntor contra a corrente de curto-circuito no ponto de instalação.",
      ],
    });
  } else {
    avisos.unshift(`Nenhum disjuntor da série de 6 a 63 A fica entre ${n(d.ib)} A e a capacidade do cabo, mesmo subindo a seção até 35 mm².`);
  }

  return { titulo: `Circuito de ${n(d.ib)} A: ${n(d.secao.mm2)} mm²${d.disjuntor != null ? ` e disjuntor de ${d.disjuntor} A` : ""}`, motivos, avisos, itens };
}
