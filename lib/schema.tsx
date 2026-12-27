import { site } from "./site";
import type { Review } from "./conteudo";

/**
 * A publicação como Organization, com `sameAs` para os perfis dela: é por
 * aqui que o Google junta o site e o Instagram numa entidade só.
 */
const EDITORA = {
  "@type": "Organization",
  name: site.nome,
  url: site.url,
  sameAs: Object.values(site.redes),
};

/**
 * Caminhos de imagem do site em URL absoluta, sem repetição e sem vazio.
 * Imagem que não existe não entra: melhor nenhuma que uma URL com 404.
 */
function urlsDeImagem(srcs: (string | undefined)[]): string[] {
  return [...new Set(srcs.filter((x): x is string => !!x))].map((x) =>
    x.startsWith("http") ? x : `${site.url}${x}`,
  );
}

/**
 * Análise: `Article`, desde 15/12/2026. Até ali era `Product` + `Review` com
 * `reviewRating` (a nota editorial de 0 a 10), que o Google podia mostrar como
 * estrelas no resultado.
 *
 * A nota saiu do site (decisão do Allan, mesmo motivo do Vortyn: um número
 * passa a impressão de um teste físico que não fazemos), e sem ela o par
 * Product + Review não fecha. Para o Google, `reviewRating` é obrigatório no
 * Review do trecho de avaliação, e o Product só é válido com `offers`,
 * `review` ou `aggregateRating`. Review sem nota vira erro no Search Console,
 * e Product sem review e sem preço é o mesmo erro que tirou o Product da ficha
 * em 01/10/2026. Prós e contras (`positiveNotes`/`negativeNotes`) só valem
 * dentro desse Review, e por isso saem junto; continuam visíveis na página.
 *
 * O que a página é, sem forçar: um artigo editorial sobre um produto, como o
 * comparativo. `about` vai como `Thing`, e não `Product`, pela mesma razão
 * das páginas de categoria e de comparativo: todo Product declarado é
 * validado e cobrado de preço ou nota. Nada de `aggregateRating`.
 */
export function schemaReview(r: Review, imagens: (string | undefined)[] = []) {
  const image = urlsDeImagem([r.produto.imagem?.src, ...imagens]);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: r.titulo,
    description: r.descricao ?? r.subtitulo,
    datePublished: r.publicadoEm,
    dateModified: r.atualizadoEm,
    mainEntityOfPage: `${site.url}/reviews/${r.slug}/`,
    // A foto vem do frontmatter ou, na falta (as 51 análises até 27/12/2026),
    // do cartão de compartilhamento e da foto da base, passados pela página.
    ...(image.length ? { image } : {}),
    // Autoria é da publicação, não de uma pessoa: ninguém aqui teve o produto
    // na mão, e assinar com nome próprio sugeriria experiência que não houve.
    author: { "@type": "Organization", name: site.editor.nome, url: site.url },
    publisher: EDITORA,
    about: { "@type": "Thing", name: r.produto.nome },
    inLanguage: "pt-BR",
    // As páginas oficiais que sustentam a análise, declaradas ao buscador.
    ...(r.fontes?.length
      ? {
          citation: r.fontes.map((f) => ({
            "@type": "WebPage",
            name: f.titulo,
            url: f.url,
          })),
        }
      : {}),
  };
}

/**
 * Comparativo: ItemList dos produtos comparados, dentro de um Article.
 *
 * Não é `Product`: a página não é sobre um produto, é sobre a comparação de
 * dois — declarar Product aqui faria o buscador escolher um dos dois como
 * assunto, e nenhum dos dois é.
 *
 * Vale a mesma regra da análise (`schemaReview`): nada de `aggregateRating`. Agregado
 * exige avaliação real de terceiro coletada no site, e forçar estrelinha é o
 * caminho curto para uma ação manual.
 */
export function schemaComparativo(c: {
  slug: string;
  titulo: string;
  subtitulo: string;
  publicadoEm: string;
  atualizadoEm: string;
  concorrentes: { nome: string; marca: string; linhaResumo: string; imagem?: { src: string } }[];
  fontes?: { titulo: string; url: string }[];
}, imagens: (string | undefined)[] = []) {
  // Desde 27/12/2026: a foto dos produtos comparados (da base), que é a mesma
  // da tela. Só imagem; continua sem Product, Review ou nota.
  const image = urlsDeImagem(imagens);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: c.titulo,
    description: c.subtitulo,
    datePublished: c.publicadoEm,
    dateModified: c.atualizadoEm,
    mainEntityOfPage: `${site.url}/comparativos/${c.slug}/`,
    ...(image.length ? { image } : {}),
    inLanguage: "pt-BR",
    // Autoria da publicação, não de pessoa: ninguém aqui teve o produto na mão.
    author: { "@type": "Organization", name: site.editor.nome, url: site.url },
    publisher: EDITORA,
    about: {
      "@type": "ItemList",
      numberOfItems: c.concorrentes.length,
      // Sem Product aninhado, pela mesma razao da pagina de categoria: o
      // Google valida todo Product declarado e exige preco, avaliacao ou nota
      // agregada. O assunto desta pagina e a comparacao; quem e produto e a
      // ficha, e e la que o Product fica.
      itemListElement: c.concorrentes.map((x, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: x.nome,
      })),
    },
    ...(c.fontes?.length
      ? {
          citation: c.fontes.map((f) => ({
            "@type": "WebPage",
            name: f.titulo,
            url: f.url,
          })),
        }
      : {}),
  };
}

/**
 * Pagina de categoria: CollectionPage com a ItemList dos produtos dentro.
 *
 * `CollectionPage`, e nao `ItemList` solto, porque a pagina e mais do que a
 * lista — tem a descricao da categoria, a pergunta que a guia e, quando existe,
 * a nota de por que ela parou no numero em que parou. A lista e o conteudo
 * principal, e e isso que `mainEntity` quer dizer.
 *
 * Os produtos entram com nome, marca, URL e foto — nada de preco, que o site
 * ainda nao publica, e nada de `aggregateRating`, pela mesma razao de sempre:
 * agregado exige avaliacao real de terceiro coletada aqui.
 */
export function schemaCategoria(
  cat: { slug: string; nome: string; descricao: string },
  produtos: {
    slug: string;
    nome: string;
    marca: string;
    imagem?: { src: string };
  }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cat.nome,
    description: cat.descricao,
    url: `${site.url}/categorias/${cat.slug}/`,
    isPartOf: { "@type": "WebSite", name: site.nome, url: site.url },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: produtos.length,
      // ListItem com nome e URL, e NUNCA um Product aninhado.
      //
      // Ate 26/09/2026 cada item trazia um objeto Product completo aqui, e o
      // Search Console recusou: "Especifique offers, review ou
      // aggregateRating". Um Product declarado e uma promessa de que ha algo
      // a comprar, e o Google cobra preco, avaliacao ou nota agregada. Este
      // site nao publica preco (so a Product Advertising API autoriza, com
      // horario da consulta) e nao tem agregado de leitor.
      //
      // Pagina de lista nao precisa disso: a recomendacao do proprio Google
      // para pagina-resumo e ListItem apontando para a pagina de detalhe, que
      // e onde o Product mora. A ficha emite ItemPage (ver `schemaProduto`).
      itemListElement: produtos.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.nome,
        url: `${site.url}/produtos/${p.slug}/`,
      })),
    },
  };
}

/**
 * A ficha de produto declara `ItemPage`, e NÃO `Product`, desde 01/10/2026.
 *
 * Até então emitia Product com um AggregateOffer sem preço, e o relatório de
 * trechos de produto do Search Console marcou as fichas como inválidas:
 * "O campo lowPrice não foi encontrado (em offers)", erro crítico. O Google
 * só aceita Product com preço, com review ou com aggregateRating, e a ficha não
 * pode ter nenhum dos três:
 *   - preço só sai da Product Advertising API, com horário, e ela está fechada;
 *   - a ficha não tem nota editorial (e, desde 15/12/2026, nenhuma página tem);
 *   - agregado exige avaliação real de leitor, que o site não tem.
 * Antes disso (26/09) a saída foi oferta sem preço, que trocou um erro por
 * outro. Não há como declarar Product honesto aqui; declarar a página é.
 *
 * Quando a API liberar preço com horário, o Product volta com `Offer` de
 * verdade — `price`, `priceCurrency` e `priceValidUntil` da consulta.
 */
export function schemaProduto(p: {
  nome: string;
  resumo?: string;
  slug: string;
  imagem?: { src: string };
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name: p.nome,
    ...(p.resumo ? { description: p.resumo } : {}),
    url: `${site.url}/produtos/${p.slug}/`,
    ...(p.imagem ? { primaryImageOfPage: `${site.url}${p.imagem.src}` } : {}),
    inLanguage: "pt-BR",
    isPartOf: { "@type": "WebSite", name: site.nome, url: site.url },
    publisher: EDITORA,
  };
}

/**
 * FAQPage para as "Perguntas que a ficha responde" do guia. Verdadeiro porque
 * cada par pergunta/resposta está visível na página, na mesma ordem. O
 * negrito de edição (**x**) sai do texto do schema.
 */
export function schemaPerguntas(itens: { pergunta: string; resposta: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: itens.map((q) => ({
      "@type": "Question",
      name: q.pergunta,
      acceptedAnswer: { "@type": "Answer", text: q.resposta.replace(/\*\*/g, "") },
    })),
  };
}

/**
 * ItemList para o guia: a lista de escolhas, na ordem em que a pagina as mostra.
 *
 * O comparativo ja emitia ItemList e o guia nao, embora o guia SEJA uma lista —
 * uma escolha por perfil de leitor. Inconsistencia interna, nao falta de dado.
 */
export function schemaGuia(g: {
  titulo: string;
  slug: string;
  escolhas: { produto: string; perfil: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: g.titulo,
    url: `${site.url}/guias/${g.slug}/`,
    numberOfItems: g.escolhas.length,
    itemListOrder: "https://schema.org/ItemListUnordered",
    itemListElement: g.escolhas.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: e.produto,
      description: e.perfil,
    })),
  };
}

// A trilha chega sem a barra final ("/comparativos/x"), que é como o `href`
// do next/link aceita. Aqui a URL é absoluta e o Google a lê como está: até
// 07/11/2026 ela saía sem barra em toda página, o GitHub Pages respondia 301,
// e o Search Console mostrava 92 páginas em dois endereços, com e sem barra,
// dividindo impressão e clique. A canonical e o sitemap já tinham a barra.
const comBarra = (u: string) => (u.endsWith("/") ? u : `${u}/`);

export function schemaBreadcrumb(trilha: { nome: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trilha.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.nome,
      item: `${site.url}${comBarra(t.url)}`,
    })),
  };
}

/**
 * WebSite + Organization da home, desde 19/11/2026.
 *
 * A home era a única página do site sem dado estruturado nenhum: as internas
 * citavam a publicação como `publisher`, mas nenhuma página DECLARAVA a
 * entidade — nome, endereço, logo e perfis — num lugar só. É aqui que o Google
 * aprende quem é "Guia Produto na Lupa" e liga o site ao Instagram e ao canal.
 *
 * Sem `SearchAction`: a busca do site roda no navegador, sobre `busca.json`,
 * e não existe endereço de resultado para declarar. Sem `aggregateRating` e
 * sem `offers`, pelas mesmas razões das outras páginas.
 */
export function schemaHome() {
  const raiz = `${site.url}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${raiz}#site`,
        name: site.nome,
        url: raiz,
        description: site.descricao,
        inLanguage: "pt-BR",
        publisher: { "@id": `${raiz}#organizacao` },
      },
      {
        "@type": "Organization",
        "@id": `${raiz}#organizacao`,
        name: site.nome,
        url: raiz,
        description: site.editor.resumo,
        email: site.editor.contato,
        // Responsável com nome desde 15/12/2026. Só aqui, como `founder`:
        // `author` das páginas continua sendo a Organization.
        founder: { "@type": "Person", name: site.editor.responsavel },
        logo: {
          "@type": "ImageObject",
          url: `${site.url}/marca/emblema-1080.png`,
          width: 1080,
          height: 1080,
        },
        sameAs: Object.values(site.redes),
      },
    ],
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
