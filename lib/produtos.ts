import fs from "node:fs";
import path from "node:path";
import type { Produto } from "./specs";
import { asinDe, dadosAmazon } from "./amazon";
import { verificarVariantes } from "./variantes-conferir";
import { LIMITE_DESCRICAO, LIMITE_TITULO } from "./site";

/**
 * Leitura da base de produtos. Só de servidor: usa `node:fs`, então nada que
 * rode no navegador pode importar daqui — os componentes de filtro e comparação
 * importam de `lib/specs.ts`, que é puro.
 */

export * from "./specs";

const RAIZ = path.join(process.cwd(), "dados");

/**
 * `resumo` e texto puro, e a pagina o imprime como texto.
 *
 * Os scripts que montam a base escrevem `**assim**` no `oQueSaiuDaqui`, e o
 * habito vazou para o `resumo`. Vinte fichas ficaram exibindo os asteriscos na
 * tela e, pior, mandando-os para a `description` da pagina: o texto que
 * aparece no resultado do Google.
 *
 * O `oQueSaiuDaqui` hoje passa por `negrito()` e so aparece na pagina, nunca
 * em metadado — por isso la a marcacao e permitida, e aqui e proibida.
 *
 * Nao aparece errado para quem escreve o script; so na pagina pronta. Por isso
 * quebra o build, como os outros `verificar()` do projeto.
 */
function verificarResumos(produtos: Produto[]) {
  const comMarcacao = produtos
    .filter((p) => /\*\*|__|\[.+?\]\(.+?\)/.test(p.resumo ?? ""))
    .map((p) => p.slug);
  if (comMarcacao.length) {
    throw new Error(
      `Marcacao de markdown no \`resumo\` de: ${comMarcacao.join(", ")}. ` +
        `O resumo e impresso como texto puro e vai inteiro para a meta description — ` +
        `os asteriscos apareceriam na pagina e no resultado de busca. Escreva sem marcacao.`,
    );
  }
}

/**
 * `tituloBusca` e `descricaoBusca` escritos à mão (15/12/2026) seguem os mesmos
 * limites do frontmatter: 60 no título e 160 na descrição. Passou, o build
 * quebra, como em `verificarTitulos()` de lib/conteudo.ts.
 */
function verificarBusca(produtos: Produto[]) {
  const erros = produtos.flatMap((p) => [
    ...(p.tituloBusca && p.tituloBusca.length > LIMITE_TITULO
      ? [`tituloBusca de "${p.slug}" (${p.tituloBusca.length})`]
      : []),
    ...(p.descricaoBusca && p.descricaoBusca.length > LIMITE_DESCRICAO
      ? [`descricaoBusca de "${p.slug}" (${p.descricaoBusca.length})`]
      : []),
  ]);
  if (erros.length) {
    throw new Error(
      `Acima do limite (${LIMITE_TITULO} no título, ${LIMITE_DESCRICAO} na descrição): ${erros.join("; ")}.`,
    );
  }
}

/**
 * A base lida fica guardada em memória durante o build.
 *
 * Até 29/11/2026 cada chamada relia os JSON e, em `todosOsProdutos`, conferia
 * no disco os 1.639 degraus de foto do manifesto — cerca de 100 ms. Parece
 * pouco, mas `fotoDaBase` e `produtoDaBase` chamam isto uma vez por card: o
 * sitemap sozinho fazia 624 chamadas, um milhão de `existsSync`, 56 segundos.
 * O Next derruba a página que passa de 60, e o build local caía de forma
 * intermitente em /, /sitemap.xml e /transparencia. Com a memória, 1,9 s.
 *
 * Só em produção: no `next dev` o JSON muda com o servidor no ar, e a ficha
 * editada tem de aparecer sem reiniciar. Quem chama recebe uma cópia da
 * lista, para que um `.sort()` de uma página não reordene a de outra.
 */
const GUARDAR = process.env.NODE_ENV === "production";
const porCategoria = new Map<string, Produto[]>();
let todosGuardados: Produto[] | undefined;

export function produtosDaCategoria(categoria: string): Produto[] {
  if (!GUARDAR) return lerCategoria(categoria);
  let lista = porCategoria.get(categoria);
  if (!lista) {
    lista = lerCategoria(categoria);
    porCategoria.set(categoria, lista);
  }
  return [...lista];
}

function lerCategoria(categoria: string): Produto[] {
  const arquivo = path.join(RAIZ, `${categoria}.json`);
  if (!fs.existsSync(arquivo)) return [];
  const bruto = JSON.parse(fs.readFileSync(arquivo, "utf8")) as Produto[];
  // Os dados da Amazon entram aqui, uma vez, para que card, ficha e
  // comparador leiam `produto.amazon` sem tocar em disco — inclusive os
  // componentes que rodam no navegador.
  return bruto.map((p) => {
    const amazon = dadosAmazon(asinDe(p.lojas?.amazon));
    // Foto sem `alt` sai com o nome do produto. Em 18/10/2026 eram 74 de 747
    // (ar-condicionado e outras categorias apuradas em lote), e o Lighthouse
    // marcava a home por isso em acessibilidade e em SEO. O nome é a
    // descrição mínima honesta: diz o que está na foto sem inventar detalhe.
    const imagem = p.imagem && !p.imagem.alt?.trim() ? { ...p.imagem, alt: p.nome } : p.imagem;
    return { ...p, categoria, ...(imagem ? { imagem } : {}), ...(amazon ? { amazon } : {}) };
  });
}

export function todosOsProdutos(): Produto[] {
  if (!GUARDAR) return lerTodos();
  todosGuardados ??= lerTodos();
  return [...todosGuardados];
}

function lerTodos(): Produto[] {
  if (!fs.existsSync(RAIZ)) return [];
  const todos = fs
    .readdirSync(RAIZ)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => produtosDaCategoria(f.replace(/\.json$/, "")));
  verificarResumos(todos);
  verificarBusca(todos);
  verificarVariantes(
    todos.map((p) => p.imagem?.src).filter((s): s is string => Boolean(s)),
  );
  return todos;
}

export function produto(slug: string): Produto | undefined {
  return todosOsProdutos().find((p) => p.slug === slug);
}
