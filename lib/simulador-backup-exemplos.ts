import { produto } from "./produtos";
import { RESPOSTAS_BACKUP, montarProjetoBackup, contaDoBackup, energiaNominalWh, type Carga } from "./simulador-backup";

/**
 * Os três projetos de exemplo do backup residencial — casa pequena, média e
 * grande —, pedidos pelo Allan em 01/12/2026. Só roda no build.
 *
 * O site não tem fonte para "o consumo de uma casa média", e não inventa um.
 * Cada exemplo é uma lista de aparelhos que têm ficha aqui, com o consumo que
 * o fabricante declara: a geladeira pelo kWh por mês, o ventilador pela
 * potência, o monitor, o gravador, as câmeras e o HD pelo consumo em watts.
 * "Pequena", "média" e "grande" são o tamanho da lista, e o texto diz isso.
 *
 * O que fica de fora por falta de número: iluminação, roteador e TV (nenhuma
 * ficha do site declara consumo deles), a potência do compressor ligado e a
 * partida da geladeira. As linhas vão em branco para o leitor digitar.
 *
 * Se uma ficha sair da base ou perder o campo, o build para.
 */

type Peca = { slug: string; papel: string; qtd: number };

const EXEMPLOS: { id: string; titulo: string; descricao: string; pecas: Peca[] }[] = [
  {
    id: "pequena",
    titulo: "Casa pequena",
    descricao: "Uma geladeira de uma porta, um ventilador de torre e um monitor: comida gelada e um ponto de trabalho durante a queda de luz.",
    pecas: [
      { slug: "electrolux-re31", papel: "Geladeira", qtd: 1 },
      { slug: "mondial-vtr-01-b", papel: "Ventilador", qtd: 1 },
      { slug: "lg-24ms500", papel: "Monitor", qtd: 1 },
    ],
  },
  {
    id: "media",
    titulo: "Casa média",
    descricao: "Geladeira duplex, dois ventiladores de coluna, um monitor e um sistema de quatro câmeras com gravador e HD.",
    pecas: [
      { slug: "consul-crm44mb", papel: "Geladeira", qtd: 1 },
      { slug: "mallory-eolo", papel: "Ventilador", qtd: 2 },
      { slug: "lg-27ms500", papel: "Monitor", qtd: 1 },
      { slug: "intelbras-mhdx-1004-c", papel: "Gravador", qtd: 1 },
      { slug: "wd-purple-1tb", papel: "HD do gravador", qtd: 1 },
      { slug: "intelbras-vhl-1220-b-g8", papel: "Câmera", qtd: 4 },
    ],
  },
  {
    id: "grande",
    titulo: "Casa grande",
    descricao: "Geladeira French Door, três ventiladores de coluna, dois monitores e oito câmeras com gravador e HD.",
    pecas: [
      { slug: "brastemp-bro85mk", papel: "Geladeira", qtd: 1 },
      { slug: "arno-x-treme-7", papel: "Ventilador", qtd: 3 },
      { slug: "aoc-u27b3a", papel: "Monitor", qtd: 2 },
      { slug: "intelbras-mhdx-1008-c", papel: "Gravador", qtd: 1 },
      { slug: "wd-purple-2tb", papel: "HD do gravador", qtd: 1 },
      { slug: "intelbras-vhl-1220-b-g8", papel: "Câmera", qtd: 8 },
    ],
  },
];

/** Horas em um mês de 30 dias, em milhares: kWh por mês ÷ 0,72 = watts médios. */
const KWH_MES_PARA_W = 0.72;

export const NOTA_DOS_EXEMPLOS =
  "A geladeira entra pela média do consumo mensal declarado (kWh por mês ÷ 0,72). A ficha não publica a potência do compressor ligado nem a partida dele, e o inversor precisa dos dois: confira na etiqueta. O ventilador entra na potência máxima declarada. Iluminação, roteador e TV não têm consumo em ficha no site, e as linhas ficam em branco para você digitar.";

const n = (v: number, casas = 1) => v.toLocaleString("pt-BR", { maximumFractionDigits: casas });

export type LinhaExemplo = { slug: string; nome: string; papel: string; qtd: number; declarado: string; watts: number };

export type ExemploBackup = {
  id: string;
  titulo: string;
  descricao: string;
  linhas: LinhaExemplo[];
  cargas: Carga[];
  /** A conta com as respostas padrão (horas, 100% e 100%), só com as fichas. */
  resultado: { mediaW: number; simultaneaW: number; horas: number; bateriaWh: number };
};

function linha(p: Peca): LinhaExemplo {
  const f = produto(p.slug);
  if (!f) throw new Error(`Exemplo de backup aponta para "${p.slug}", que não está na base. Troque em lib/simulador-backup-exemplos.ts.`);
  const s = f.specs as Record<string, unknown>;
  const num = (k: string) => (typeof s[k] === "number" ? (s[k] as number) : null);
  let declarado: string;
  let watts: number;
  if (num("consumoKwhMes") != null && f.categoria === "geladeiras") {
    const kwh = num("consumoKwhMes")!;
    watts = kwh / KWH_MES_PARA_W;
    declarado = `${n(kwh)} kWh por mês`;
  } else if (num("consumoW") != null) {
    watts = num("consumoW")!;
    declarado = `${n(watts, 2)} W de consumo`;
  } else if (num("potenciaW") != null) {
    watts = num("potenciaW")!;
    declarado = `${n(watts)} W de potência`;
  } else {
    throw new Error(`Exemplo de backup: a ficha "${p.slug}" não declara consumo nem potência. Troque em lib/simulador-backup-exemplos.ts.`);
  }
  const nome = f.nome.toLowerCase().includes(f.marca.toLowerCase()) ? f.nome : `${f.marca} ${f.nome}`;
  return { slug: p.slug, nome, papel: p.papel, qtd: p.qtd, declarado, watts: Math.round(watts * 10) / 10 };
}

const EM_BRANCO: Carga[] = [
  { nome: "Iluminação", qtd: 1, potenciaW: 0, usoPct: 100, picoMult: 1 },
  { nome: "Roteador e modem", qtd: 1, potenciaW: 0, usoPct: 100, picoMult: 1 },
  { nome: "Outro aparelho", qtd: 0, potenciaW: 0, usoPct: 100, picoMult: 1 },
];

export function exemplosDeBackup(): ExemploBackup[] {
  return EXEMPLOS.map((e) => {
    const linhas = e.pecas.map(linha);
    const cargas: Carga[] = [
      ...linhas.map((l) => ({ nome: `${l.papel} ${l.nome}`, slug: l.slug, qtd: l.qtd, potenciaW: l.watts, usoPct: 100, picoMult: 1 })),
      ...EM_BRANCO,
    ];
    const r = { ...RESPOSTAS_BACKUP, cargas };
    montarProjetoBackup(r); // se o motor quebrar com o exemplo, quebra no build
    const c = contaDoBackup(r);
    return {
      id: e.id,
      titulo: e.titulo,
      descricao: e.descricao,
      linhas,
      cargas,
      resultado: { mediaW: c.mediaW, simultaneaW: c.simultaneaW, horas: r.horas, bateriaWh: energiaNominalWh(r) },
    };
  });
}
