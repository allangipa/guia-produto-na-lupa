/**
 * A primeira pergunta do /simulador: qual projeto montar.
 *
 * Até 29/09/2026 este arquivo guardava a matriz de indicações da primeira
 * versão (28/09): três perguntas e dois cards por combinação. As frentes
 * viraram questionários completos, com lista de compras, e a matriz saiu. A
 * especificação de cada um está em docs/simulador.md.
 *
 * Desde 29/09/2026 cada projeto tem a própria página (`/simulador/ar-condicionado`),
 * com título, texto e tabela voltados à busca de quem procura aquela conta. O
 * endereço antigo (`/simulador?projeto=ar`) ainda funciona: o /simulador
 * redireciona.
 */

export type Foco = "wifi" | "automacao" | "seguranca" | "ar" | "nobreak" | "airfryer" | "purificador" | "cooktop" | "backup" | "eletricista";

export const FOCOS: { valor: Foco; rotulo: string }[] = [
  { valor: "wifi", rotulo: "Rede Wi-Fi" },
  { valor: "automacao", rotulo: "Automação residencial" },
  { valor: "seguranca", rotulo: "Câmeras de segurança" },
  { valor: "ar", rotulo: "Ar-condicionado" },
  { valor: "nobreak", rotulo: "Nobreak" },
  { valor: "airfryer", rotulo: "Air fryer" },
  { valor: "purificador", rotulo: "Refil do purificador" },
  { valor: "cooktop", rotulo: "Cooktop e instalação" },
  { valor: "backup", rotulo: "Backup com bateria e solar" },
  { valor: "eletricista", rotulo: "Área do eletricista" },
];

/** A pergunta que cada projeto responde — na home e no aviso das fichas. */
export const CHAMADAS: Record<Foco, string> = {
  wifi: "O Wi-Fi não chega em toda a casa? Mesh, repetidor ou roteador, com os cabos.",
  automacao: "Luz, tomada, sensor e fechadura num aplicativo só — com ou sem fio neutro.",
  seguranca: "Câmeras, gravador, HD, cabo e conectores, peça por peça.",
  ar: "Quantos BTUs o seu cômodo pede, pela conta da LG.",
  nobreak: "Some os watts dos seus aparelhos e veja o nobreak que aguenta.",
  airfryer: "Quanta batata cabe de uma vez — o litro do nome não diz.",
  purificador: "Quanto o refil dura na sua casa, em litros, e não em meses.",
  cooktop: "A corrente que o cooktop puxa e o disjuntor que a ficha declara.",
  backup: "Bateria, inversor híbrido e placas para as horas sem rede, pela sua carga.",
  eletricista: "Corrente, seção do cabo, queda de tensão e disjuntor de um circuito.",
};

/** O endereço de cada ferramenta. Mudar um slug quebra link já indexado. */
export const SLUG_DO_FOCO: Record<Foco, string> = {
  wifi: "wi-fi",
  automacao: "automacao-residencial",
  seguranca: "cameras-de-seguranca",
  ar: "ar-condicionado",
  nobreak: "nobreak",
  airfryer: "air-fryer",
  purificador: "refil-purificador",
  cooktop: "cooktop-inducao",
  backup: "backup-residencial",
  eletricista: "eletricista",
};

export const hrefDoFoco = (f: Foco) => `/simulador/${SLUG_DO_FOCO[f]}`;

export const focoDoSlug = (slug: string): Foco | undefined =>
  FOCOS.find((f) => SLUG_DO_FOCO[f.valor] === slug)?.valor;

/**
 * Endereços que não são de ferramenta nenhuma, mas que circulam: as descrições
 * dos vídeos do YouTube publicados de outubro a dezembro de 2026 apontam para
 * /simulador/<valor interno do foco> — /simulador/wifi, /simulador/ar — em vez
 * do slug, e o do purificador está escrito na tela do próprio vídeo. Cada um
 * vira uma página de redirecionamento para a ferramenta (ver a página do
 * simulador). Só entram os valores que diferem do slug.
 */
export const APELIDOS_DO_SIMULADOR: string[] = FOCOS.map((f) => f.valor).filter((v) => SLUG_DO_FOCO[v] !== v);

export const focoDoApelido = (slug: string): Foco | undefined =>
  APELIDOS_DO_SIMULADOR.includes(slug) ? (slug as Foco) : undefined;

export const ehFoco = (v: string | null): v is Foco => FOCOS.some((f) => f.valor === v);

/** Qual projeto do simulador atende quem está numa ficha desta categoria. */
export const FOCO_DA_CATEGORIA: Record<string, Foco> = {
  "ar-condicionado": "ar",
  nobreaks: "nobreak",
  cozinha: "airfryer",
  purificadores: "purificador",
  cooktops: "cooktop",
  cftv: "seguranca",
  conectividade: "wifi",
  "casa-conectada": "automacao",
  "baterias-estacionarias": "backup",
  inversores: "backup",
  "paineis-solares": "backup",
};
