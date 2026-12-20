import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { todosOsProdutos } from "./produtos";
import { aindaNaoSaiu } from "./specs";
import { LIMITE_DESCRICAO, LIMITE_TITULO, LOJAS } from "./site";
import { CURSOS } from "./cursos";

/**
 * As lojas de um produto, por chave: `{ amazon: "...", magalu: "..." }`.
 *
 * Era um tipo fechado com dois campos ate 25/09/2026. Abriu porque o site vai
 * apontar para varios parceiros, e cada loja nova exigia mexer no tipo, no
 * componente do botao e na home.
 *
 * As chaves validas moram em LOJAS, em lib/site.ts. `verificarLojas()`, no fim
 * deste arquivo, quebra o build quando aparece uma que nao esta la — senao um
 * "magazineluiza" escrito onde se esperava "magalu" sumiria da tela sem erro,
 * e o link de afiliado sumiria junto.
 */
export type Loja = Record<string, string | undefined>;

/**
 * Um criterio da analise: nome e o texto que explica o que a ficha declara.
 *
 * Sem `nota` e sem `peso` desde 15/12/2026 (decisao do Allan). Ate ali cada
 * criterio tinha nota de 0 a 10 e peso, e a analise tinha uma nota final
 * ponderada (`notaPonderada`, `PESOS_CRITERIOS`). Saiu pelo mesmo motivo que
 * levou o Vortyn a tirar as notas em novembro de 2026: um numero passa a
 * impressao de um teste fisico que o site nao faz. O leitor lia "5,8 de 10"
 * como nota do aparelho, e ela media a documentacao. Os criterios continuam,
 * como avaliacao em texto. Historico no CLAUDE.md, em "Regras editoriais".
 */
export type Criterio = {
  nome: string;
  comentario: string;
};

/**
 * Os cinco criterios de toda analise, na ordem em que a /metodologia os
 * apresenta. Sem peso: nao ha mais nota para ponderar.
 */
export const CRITERIOS: string[] = [
  "O que a especificação entrega",
  "Materiais e construção declarados",
  "Compatibilidade e limites",
  "Garantia e suporte no Brasil",
  "Transparência da documentação",
];

/**
 * De onde uma fonte fala, e por isso quanto ela vale como confirmação.
 *
 * A distinção existe para não cair na armadilha mais comum deste tipo de site:
 * cinco lojas anunciando o mesmo número não são cinco confirmações, são o texto
 * do fabricante copiado cinco vezes. Só `regulador` e `laboratorio` confirmam
 * de verdade, porque mediram ou registraram por conta própria.
 *
 * No Brasil, `regulador` é sobretudo a homologação da Anatel — pública,
 * independente e com dado técnico que às vezes contradiz o marketing.
 */
export type TipoFonte = "fabricante" | "regulador" | "laboratorio" | "varejo";

export const FONTES_INDEPENDENTES: TipoFonte[] = ["regulador", "laboratorio"];

export const rotuloTipoFonte: Record<TipoFonte, string> = {
  fabricante: "Fabricante",
  regulador: "Órgão regulador",
  laboratorio: "Laboratório independente",
  varejo: "Varejo",
};

/**
 * Página de onde o dado saiu. O site não testa produto: a única coisa que
 * separa uma análise daqui de uma cópia da loja é o leitor poder conferir cada
 * número na origem. Por isso `fontes` é obrigatório e o build quebra sem ele.
 */
export type Fonte = {
  /** Identificador curto, usado para apontar divergência e confirmação. */
  id?: string;
  titulo: string;
  url: string;
  tipo: TipoFonte;
  /** O que especificamente foi tirado desta página. */
  oQueSaiuDaqui: string;
  /** Data da consulta, ISO. Ficha técnica muda sem aviso. */
  consultadaEm: string;
};

/**
 * Imagem só entra com licença conhecida: press kit do fabricante, Product
 * Advertising API da Amazon ou banco com licença aberta. Crédito e origem são
 * obrigatórios porque foto de produto é obra protegida — salvar do Google
 * Imagens é infração, e nas lojas ainda viola os termos do programa de afiliado.
 */
export type Imagem = {
  src: string;
  alt: string;
  credito: string;
  origem: string;
};

export type Produto = {
  nome: string;
  marca: string;
  linhaResumo: string;
  imagem?: Imagem;
  lojas: Loja;
};

export type Review = {
  tipo: "review";
  slug: string;
  categoria: string;
  titulo: string;
  /**
   * O <title> do resultado de busca, quando o titulo editorial nao cabe nele.
   *
   * O <h1> continua sendo o `titulo` inteiro — quem abre a pagina le a frase
   * completa. Isto aqui e so o anuncio no Google, que corta perto de 60
   * caracteres. Cortar a frase por regra automatica produz titulo truncado
   * feio; escrever um curto a mao produz titulo que funciona.
   *
   * Obrigatorio quando `titulo` passa de 60 caracteres: o `verificar()` no fim
   * do arquivo quebra o build sem ele, para nao voltar a ter 320 paginas com o
   * titulo cortado no meio.
   */
  tituloCurto?: string;
  /** Meta description para o Google (120 a 155 caracteres), no formato de
   * busca. Opcional: sem ele, a description e o `subtitulo`, como antes. */
  descricao?: string;
  subtitulo: string;
  publicadoEm: string;
  atualizadoEm: string;
  produto: Produto;
  /**
   * A resposta em uma frase, para quem o produto vale a compra. Opcional, em
   * teste desde 17/11/2026: com ela, o card do topo abre pelo veredito. (Até
   * 15/12/2026 o card também mostrava a "nota da ficha" de 0 a 10; ela saiu
   * com todas as notas numéricas de produto.)
   */
  veredito?: string;
  criterios: Criterio[];
  para: string[];
  naoPara: string[];
  pros: string[];
  contras: string[];
  /** O que o fabricante não informa. A lacuna fica escrita; nunca se preenche com estimativa. */
  lacunas: string[];
  /**
   * Perguntas a mais, específicas do produto, desde 19/11/2026. Opcional: as
   * quatro perguntas de toda análise são montadas do veredito, de `para`, de
   * `naoPara` e das lacunas em lib/perguntas-analise.ts; o que vier aqui soma.
   */
  perguntas?: { pergunta: string; resposta: string }[];
  fontes: Fonte[];
  corpo: string;
};

export type Comparativo = {
  tipo: "comparativo";
  slug: string;
  categoria: string;
  titulo: string;
  /**
   * O <title> do resultado de busca, quando o titulo editorial nao cabe nele.
   *
   * O <h1> continua sendo o `titulo` inteiro — quem abre a pagina le a frase
   * completa. Isto aqui e so o anuncio no Google, que corta perto de 60
   * caracteres. Cortar a frase por regra automatica produz titulo truncado
   * feio; escrever um curto a mao produz titulo que funciona.
   *
   * Obrigatorio quando `titulo` passa de 60 caracteres: o `verificar()` no fim
   * do arquivo quebra o build sem ele, para nao voltar a ter 320 paginas com o
   * titulo cortado no meio.
   */
  tituloCurto?: string;
  /** Meta description para o Google (120 a 155 caracteres), no formato de
   * busca. Opcional: sem ele, a description e o `subtitulo`, como antes. */
  descricao?: string;
  subtitulo: string;
  publicadoEm: string;
  atualizadoEm: string;
  concorrentes: Produto[];
  linhas: { criterio: string; valores: string[] }[];
  vencedores: { perfil: string; produto: string; porque: string }[];
  lacunas: string[];
  /**
   * "Perguntas de quem compara os dois", desde 19/11/2026: as dúvidas que
   * chegam pela busca ("X ou Y", "X é bom?", "X tem tal recurso?"),
   * respondidas com os números da tabela — ou com "a ficha não informa".
   * Opcional; quando existe, a página emite FAQPage, como no guia.
   */
  perguntas?: { pergunta: string; resposta: string }[];
  fontes: Fonte[];
  /**
   * Arte de capa do comparativo, opcional.
   *
   * Existe para o compartilhamento: é o que aparece quando alguém cola o link
   * no WhatsApp ou numa rede. Segue a mesma exigência de `credito` e `origem`
   * das fotos de produto — quando a arte monta render de fabricante, o crédito
   * diz de quem é o render, não só quem montou a peça.
   */
  imagem?: Imagem;
  corpo: string;
};

/**
 * Guia = página pilar da categoria ("melhores powerbanks"). É a que ranqueia
 * para a busca genérica e distribui link para as análises e comparativos.
 */
export type Guia = {
  tipo: "guia";
  slug: string;
  categoria: string;
  titulo: string;
  /**
   * O <title> do resultado de busca, quando o titulo editorial nao cabe nele.
   *
   * O <h1> continua sendo o `titulo` inteiro — quem abre a pagina le a frase
   * completa. Isto aqui e so o anuncio no Google, que corta perto de 60
   * caracteres. Cortar a frase por regra automatica produz titulo truncado
   * feio; escrever um curto a mao produz titulo que funciona.
   *
   * Obrigatorio quando `titulo` passa de 60 caracteres: o `verificar()` no fim
   * do arquivo quebra o build sem ele, para nao voltar a ter 320 paginas com o
   * titulo cortado no meio.
   */
  tituloCurto?: string;
  /** Meta description para o Google (120 a 155 caracteres), no formato de
   * busca. Opcional: sem ele, a description e o `subtitulo`, como antes. */
  descricao?: string;
  subtitulo: string;
  publicadoEm: string;
  atualizadoEm: string;
  /** Um pick por perfil de leitor, com link para a análise completa quando existir. */
  escolhas: {
    perfil: string;
    produto: string;
    porque: string;
    reviewSlug?: string;
    lojas: Loja;
  }[];
  lacunas: string[];
  /**
   * "Perguntas que a ficha responde", desde 17/10/2026: as perguntas que o
   * autocomplete do Google completa para a categoria, respondidas com os
   * números das fichas — ou com "a ficha não responde". Opcional; quando
   * existe, a página emite FAQPage. Ver components/perguntas.tsx.
   */
  perguntas?: { pergunta: string; resposta: string }[];
  /**
   * Id de um curso de afiliado em lib/cursos.ts, desde 23/10/2026. Opcional:
   * quando existe, a página mostra o bloco "Para instalar você mesmo" depois
   * de "Onde comprar cada um". Id inexistente quebra o build.
   */
  curso?: string;
  fontes: Fonte[];
  corpo: string;
};

const RAIZ = path.join(process.cwd(), "content");

function ler<T>(pasta: string, tipo: "review" | "comparativo" | "guia"): T[] {
  const dir = path.join(RAIZ, pasta);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const bruto = fs.readFileSync(path.join(dir, f), "utf8");
      const { data, content } = matter(bruto);
      return {
        ...(data as object),
        tipo,
        slug: f.replace(/\.mdx$/, ""),
        corpo: content,
      } as T;
    })
    .sort((a, b) =>
      String((b as { publicadoEm: string }).publicadoEm).localeCompare(
        String((a as { publicadoEm: string }).publicadoEm),
      ),
    );
}

export function todosOsReviews(): Review[] {
  return ler<Review>("reviews", "review");
}

/**
 * COMPARATIVO NÃO LEVA LINK DO MERCADO LIVRE
 *
 * Desde 20/12/2026, decisão do Allan ("Tira os 115 links"). A cláusula 5.3
 * dos Termos do Programa de Afiliados do Mercado Livre
 * (mercadolivre.com.br/ajuda/30228) proíbe publicidade que compare os
 * produtos com outros produtos, e um comparativo é exatamente isso. O link
 * continua na base (`dados/`), nas análises e nos guias; só sai daqui.
 *
 * Duas travas: `verificarComparativosSemMercadoLivre()`, no fim do arquivo,
 * quebra o build se um MDX de comparativo trouxer o link; e esta função tira
 * a chave das lojas de qualquer jeito, para nenhum componente que receba um
 * comparativo (botão, barra de compra, cartão) chegar a desenhar o botão.
 */
const LOJAS_FORA_DO_COMPARATIVO = ["mercadolivre"];

function semLojasProibidas(lojas: Loja | undefined): Loja {
  const limpo: Loja = {};
  for (const [k, v] of Object.entries(lojas ?? {})) {
    if (!LOJAS_FORA_DO_COMPARATIVO.includes(k)) limpo[k] = v;
  }
  return limpo;
}

export function todosOsComparativos(): Comparativo[] {
  return ler<Comparativo>("comparativos", "comparativo").map((c) => ({
    ...c,
    concorrentes: (c.concorrentes ?? []).map((x) => ({ ...x, lojas: semLojasProibidas(x.lojas) })),
  }));
}

export function todosOsGuias(): Guia[] {
  return ler<Guia>("guias", "guia");
}

export function guia(slug: string): Guia | undefined {
  return todosOsGuias().find((g) => g.slug === slug);
}

export function conteudoDaCategoria(slug: string) {
  return {
    guias: todosOsGuias().filter((g) => g.categoria === slug),
    reviews: todosOsReviews().filter((r) => r.categoria === slug),
    comparativos: todosOsComparativos().filter((c) => c.categoria === slug),
  };
}

/**
 * O ASIN dentro de um link da Amazon, ou `undefined`.
 *
 * É o único identificador que aparece igual nos dois lados: na base de
 * produtos e no conteúdo editorial.
 */
export function asinDe(url?: string): string | undefined {
  return url?.match(/\/dp\/([A-Z0-9]{10})/)?.[1];
}

/**
 * O conteúdo editorial que apresenta um produto — análise, comparativo ou guia.
 *
 * Existe porque a ficha de produto era um beco sem saída: 434 páginas sem link
 * para as 14 comparações e as análises que falam delas. Quem chegava pela busca
 * numa ficha não tinha como descobrir que havia um comparativo do mesmo produto,
 * e o buscador também não.
 *
 * A ligação é pelo **ASIN**, não pelo nome. Casar por nome falha: o mesmo monitor
 * é "LG UltraGear 24G411A 24\"" no comparativo e "LG UltraGear 24G411A" na base,
 * e há nomes com aspas escapadas e polegadas que nenhuma normalização resolve.
 * Pelo ASIN, as 75 referências do conteúdo casam com a base — todas.
 *
 * Só conta produto **apresentado**: concorrente do comparativo, produto da
 * análise, escolha do guia. Link que aparece só na lista de fontes não entra,
 * porque citar a página de um produto não é falar dele.
 */
/**
 * A mesma loja nos dois lados? Pelo ASIN, na Amazon; na falta dele, pelo link
 * do Mercado Livre, que é copiado inteiro da base para o frontmatter. Existe
 * desde 02/12/2026, quando painéis solares abriu só com Mercado Livre: sem
 * isto, a ficha de um painel não acharia o guia que a cita.
 */
function mesmaLoja(a: Loja | undefined, b: Loja | undefined): boolean {
  const asin = asinDe(a?.amazon);
  if (asin) return asinDe(b?.amazon) === asin;
  return !!a?.mercadolivre && a.mercadolivre === b?.mercadolivre;
}

/**
 * `nome` é a reserva para o comparativo: desde 20/12/2026 ele não carrega o
 * link do Mercado Livre, e o concorrente que só tinha esse link (painéis e
 * inversores) passou a casar com a base pelo nome exato, como em
 * `produtoDaBase`.
 */
export function conteudoDoProduto(lojas?: Loja, nome?: string) {
  const vazio = { reviews: [] as Review[], comparativos: [] as Comparativo[], guias: [] as Guia[] };
  if (!asinDe(lojas?.amazon) && !lojas?.mercadolivre && !nome) return vazio;
  return {
    reviews: todosOsReviews().filter((r) => mesmaLoja(lojas, r.produto.lojas)),
    comparativos: todosOsComparativos().filter((c) =>
      c.concorrentes.some((x) => mesmaLoja(lojas, x.lojas) || (!!nome && x.nome === nome)),
    ),
    guias: todosOsGuias().filter((g) => g.escolhas.some((e) => mesmaLoja(lojas, e.lojas))),
  };
}

/**
 * A foto oficial que a base tem para o produto de um conteúdo, achada pelo ASIN.
 *
 * O frontmatter dos MDX não carrega imagem — o produto lá é só nome, marca,
 * linha de resumo e lojas. A foto, com crédito e origem, vive em `dados/`. Sem
 * esta ponte, comparativos, análises e guias saiam sem `og:image`: 32 páginas
 * compartilhadas como retângulo vazio, com a foto parada a um ASIN de distância.
 *
 * Aceita vários produtos e devolve a primeira foto encontrada, porque num
 * comparativo qualquer um dos dois serve de capa.
 */
/**
 * A ficha da base que corresponde a um produto citado em peça editorial.
 *
 * Casa por ASIN e, na falta dele, por nome exato — produto sem link de loja não
 * tem ASIN para casar, e o nome no MDX é o mesmo que está em `dados/` porque os
 * dois são escritos aqui. Exato de propósito: normalizar nome foi testado e
 * erra em 56 de 131 referências.
 *
 * Era privado dentro de `fotoDaBase` até 26/09/2026. Virou função própria
 * quando o selo de transparência passou a aparecer nas peças: são três lugares
 * precisando da mesma ficha, e não só da foto dela.
 */
export function produtoDaBase(
  lojas: (Loja | undefined)[],
  nomes: string[] = [],
) {
  const base = todosOsProdutos();
  for (const l of lojas) {
    if (!asinDe(l?.amazon) && !l?.mercadolivre) continue;
    const achado = base.find((p) => mesmaLoja(l, p.lojas));
    if (achado) return achado;
  }
  for (const n of nomes) {
    const achado = base.find((p) => p.nome === n);
    if (achado) return achado;
  }
  return undefined;
}

export function fotoDaBase(
  lojas: (Loja | undefined)[],
  nomes: string[] = [],
): Imagem | undefined {
  // Percorre ASIN e nome separadamente, e não pelo produto achado: uma ficha
  // pode casar e não ter foto, e nesse caso a próxima referência ainda vale.
  const base = todosOsProdutos();
  for (const l of lojas) {
    if (!asinDe(l?.amazon) && !l?.mercadolivre) continue;
    const achado = base.find((p) => mesmaLoja(l, p.lojas));
    if (achado?.imagem) return achado.imagem;
  }
  for (const n of nomes) {
    const achado = base.find((p) => p.nome === n);
    if (achado?.imagem) return achado.imagem;
  }
  return undefined;
}

/**
 * A data em que um produto chega às lojas, quando ela ainda não passou.
 *
 * Existe para a seção "Onde comprar cada um" de um guia. Escolha sem link
 * aparecia ali como nome pelado, sem botão e sem explicação, o que parece
 * defeito — e às vezes não é falta de pesquisa, é produto que ainda não saiu.
 * Casada por nome exato, como a reserva de `fotoDaBase`: o nome no MDX e o de
 * `dados/` são escritos no mesmo lugar.
 */
export function chegadaDe(nome: string): string | undefined {
  const achado = todosOsProdutos().find((p) => p.nome === nome);
  return achado && aindaNaoSaiu(achado) ? achado.nasLojasEm : undefined;
}

export function review(slug: string): Review | undefined {
  return todosOsReviews().find((r) => r.slug === slug);
}

export function comparativo(slug: string): Comparativo | undefined {
  return todosOsComparativos().find((c) => c.slug === slug);
}

/**
 * Cobra `tituloCurto` em todo conteudo cujo titulo nao cabe no resultado de
 * busca. Quebra o build de proposito, pela mesma razao dos outros
 * `verificar()` do projeto: titulo cortado no meio nao aparece errado na tela,
 * so no Google — ninguem descobre olhando o site.
 */
function verificarTitulos() {
  const longos: string[] = [];
  const curtoAindaLongo: string[] = [];
  const descricaoLonga: string[] = [];
  const tudo = [
    ...todosOsComparativos().map((c) => ({ o: "comparativo", ...c })),
    ...todosOsReviews().map((r) => ({ o: "review", ...r })),
    ...todosOsGuias().map((g) => ({ o: "guia", ...g })),
  ];
  for (const x of tudo) {
    if (x.titulo.length > LIMITE_TITULO && !x.tituloCurto) {
      longos.push(`${x.o} "${x.slug}" (${x.titulo.length} caracteres)`);
    }
    if (x.tituloCurto && x.tituloCurto.length > LIMITE_TITULO) {
      curtoAindaLongo.push(`${x.o} "${x.slug}" (${x.tituloCurto.length})`);
    }
    if (x.descricao && x.descricao.length > LIMITE_DESCRICAO) {
      descricaoLonga.push(`${x.o} "${x.slug}" (${x.descricao.length})`);
    }
  }
  if (longos.length) {
    throw new Error(
      `Conteudo com titulo acima de ${LIMITE_TITULO} caracteres e sem \`tituloCurto\` no frontmatter: ` +
        `${longos.join("; ")}. O <h1> continua com o titulo inteiro; o \`tituloCurto\` e so o <title> do Google, ` +
        `que corta perto dai.`,
    );
  }
  if (curtoAindaLongo.length) {
    throw new Error(
      `\`tituloCurto\` acima de ${LIMITE_TITULO} caracteres: ${curtoAindaLongo.join("; ")}.`,
    );
  }
  if (descricaoLonga.length) {
    throw new Error(
      `\`descricao\` acima de ${LIMITE_DESCRICAO} caracteres (o Google corta): ${descricaoLonga.join("; ")}.`,
    );
  }
}

verificarTitulos();

/**
 * Pergunta sem interrogação não é pergunta, e resposta curta demais é slogan.
 * O limite baixo (80 caracteres) só pega esquecimento; a qualidade é editorial.
 */
function verificarPerguntas() {
  const problemas: string[] = [];
  for (const g of todosOsGuias()) {
    for (const q of g.perguntas ?? []) {
      if (!q.pergunta?.trim().endsWith("?")) problemas.push(`guia "${g.slug}": pergunta sem "?": "${q.pergunta}"`);
      if (!q.resposta || q.resposta.length < 80) problemas.push(`guia "${g.slug}": resposta curta demais para "${q.pergunta}"`);
    }
  }
  for (const c of todosOsComparativos()) {
    for (const q of c.perguntas ?? []) {
      if (!q.pergunta?.trim().endsWith("?")) problemas.push(`comparativo "${c.slug}": pergunta sem "?": "${q.pergunta}"`);
      if (!q.resposta || q.resposta.length < 80) problemas.push(`comparativo "${c.slug}": resposta curta demais para "${q.pergunta}"`);
    }
  }
  for (const r of todosOsReviews()) {
    for (const q of r.perguntas ?? []) {
      if (!q.pergunta?.trim().endsWith("?")) problemas.push(`análise "${r.slug}": pergunta sem "?": "${q.pergunta}"`);
      if (!q.resposta || q.resposta.length < 80) problemas.push(`análise "${r.slug}": resposta curta demais para "${q.pergunta}"`);
    }
  }
  for (const p of todosOsProdutos()) {
    for (const q of p.perguntas ?? []) {
      if (!q.pergunta?.trim().endsWith("?")) problemas.push(`produto "${p.slug}": pergunta sem "?": "${q.pergunta}"`);
      if (!q.resposta || q.resposta.length < 80) problemas.push(`produto "${p.slug}": resposta curta demais para "${q.pergunta}"`);
    }
  }
  if (problemas.length) throw new Error(`Perguntas: ${problemas.join("; ")}.`);
}
verificarPerguntas();

/**
 * Toda analise passa pelos cinco criterios publicados, e nenhuma traz nota.
 *
 * Quebra o build quando: falta criterio, sobra criterio, o nome nao e um dos
 * cinco, um criterio esta sem comentario, ou volta a aparecer `nota` ou
 * `peso` — no criterio ou no topo do frontmatter. A nota numerica de produto
 * saiu em 15/12/2026 por decisao do Allan; voltar com ela e decisao dele, nao
 * um campo esquecido num arquivo novo copiado de um antigo.
 */
function verificarCriterios() {
  const problemas: string[] = [];

  for (const r of ler<Review>("reviews", "review")) {
    const criterios = (r.criterios ?? []) as (Criterio & { nota?: unknown; peso?: unknown })[];
    const nomes = criterios.map((c) => c.nome);

    for (const n of CRITERIOS) {
      if (!nomes.includes(n)) problemas.push(`"${r.slug}" nao tem o criterio "${n}"`);
    }
    for (const n of nomes) {
      if (!CRITERIOS.includes(n)) problemas.push(`"${r.slug}" tem criterio desconhecido "${n}"`);
    }
    for (const c of criterios) {
      if (!c.comentario) problemas.push(`"${r.slug}" > "${c.nome}" esta sem comentario`);
      if (c.nota !== undefined || c.peso !== undefined) {
        problemas.push(`"${r.slug}" > "${c.nome}" tem \`nota\` ou \`peso\`, que sairam em 15/12/2026`);
      }
    }
    if ((r as Review & { nota?: unknown }).nota !== undefined) {
      problemas.push(`"${r.slug}" tem \`nota:\` no frontmatter, que saiu em 15/12/2026`);
    }
  }

  if (problemas.length) {
    throw new Error(
      "Criterios de analise fora da regra publicada em /metodologia: " +
        problemas.join("; ") +
        ". Os cinco criterios moram em CRITERIOS, em lib/conteudo.ts.",
    );
  }
}

verificarCriterios();

/**
 * Toda chave de loja usada no conteudo existe em LOJAS.
 *
 * Sem isto, uma chave errada nao daria erro nenhum: o botao simplesmente nao
 * apareceria, e a pagina iria ao ar sem link de afiliado. E o tipo `Loja` e
 * aberto de proposito, entao o TypeScript tambem nao pegaria.
 */
function verificarLojas() {
  const validas = Object.keys(LOJAS);
  const ruins = new Map<string, string[]>();

  const anota = (chave: string, onde: string) => {
    if (validas.includes(chave)) return;
    ruins.set(chave, [...(ruins.get(chave) ?? []), onde]);
  };

  for (const r of ler<Review>("reviews", "review")) {
    for (const c of Object.keys(r.produto?.lojas ?? {})) anota(c, `analise "${r.slug}"`);
  }
  for (const c of ler<Comparativo>("comparativos", "comparativo")) {
    for (const x of c.concorrentes ?? []) {
      for (const k of Object.keys(x.lojas ?? {})) anota(k, `comparativo "${c.slug}"`);
    }
  }
  for (const g of ler<Guia>("guias", "guia")) {
    for (const e of g.escolhas ?? []) {
      for (const k of Object.keys(e.lojas ?? {})) anota(k, `guia "${g.slug}"`);
    }
  }
  for (const p of todosOsProdutos()) {
    for (const k of Object.keys(p.lojas ?? {})) anota(k, `produto "${p.slug}"`);
  }

  if (ruins.size) {
    const lista = [...ruins.entries()]
      .map(([chave, ondes]) => `"${chave}" em ${[...new Set(ondes)].slice(0, 3).join(", ")}`)
      .join("; ");
    throw new Error(
      `Chave de loja desconhecida: ${lista}. As chaves validas sao ${validas.join(", ")}, ` +
        `e moram em LOJAS, no lib/site.ts. Loja nova entra la primeiro, com nome, preposicao e ordem.`,
    );
  }
}

verificarLojas();

/**
 * O CURSO DO GUIA PRECISA EXISTIR, E A HOTMART NÃO VENDE APARELHO
 *
 * Desde 23/10/2026. `curso:` no frontmatter aponta para lib/cursos.ts; um id
 * errado sumiria com o bloco sem erro nenhum. E a chave `hotmart` em LOJAS é
 * só para curso: num produto da base ela poria "Comprar na Hotmart" no botão
 * de um aparelho, o que não existe.
 */
function verificarCursos() {
  for (const g of ler<Guia>("guias", "guia")) {
    if (g.curso && !CURSOS[g.curso]) {
      throw new Error(
        `Guia "${g.slug}" aponta para o curso "${g.curso}", que nao existe em lib/cursos.ts. ` +
          `Os ids validos sao ${Object.keys(CURSOS).join(", ")}.`,
      );
    }
    for (const e of g.escolhas ?? []) {
      if (e.lojas?.hotmart) throw new Error(`Guia "${g.slug}": a loja "hotmart" e so para curso, nao para "${e.produto}".`);
    }
  }
  for (const p of todosOsProdutos()) {
    if (p.lojas?.hotmart) throw new Error(`Produto "${p.slug}": a loja "hotmart" e so para curso (lib/cursos.ts).`);
  }
}

verificarCursos();

/**
 * Nenhum MDX de comparativo pode trazer link do Mercado Livre: nem na loja do
 * concorrente, nem nas fontes, nem no corpo. Ver o comentário de
 * `todosOsComparativos()`. Vale para os comparativos que ainda vão nascer.
 */
function verificarComparativosSemMercadoLivre() {
  const dir = path.join(RAIZ, "comparativos");
  if (!fs.existsSync(dir)) return;
  const proibido = /meli\.la|mercadolivre\.com|mercadolibre\.com|mercadolivre\s*:/i;
  const achados = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx") && proibido.test(fs.readFileSync(path.join(dir, f), "utf8")));
  if (achados.length) {
    throw new Error(
      `Comparativo com link do Mercado Livre: ${achados.slice(0, 5).join(", ")}` +
        `${achados.length > 5 ? ` e mais ${achados.length - 5}` : ""}. ` +
        `A clausula 5.3 dos termos de afiliado do Mercado Livre proibe publicidade comparando produtos; ` +
        `o link fica na base, nas analises e nos guias, nunca em content/comparativos/.`,
    );
  }
}

verificarComparativosSemMercadoLivre();

export function dataLegivel(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// `notaLegivel()` saiu em 15/12/2026, junto com a nota de 0 a 10 das análises:
// era a única coisa que ela formatava.
