import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, schemaBreadcrumb } from "@/lib/schema";
import { site } from "@/lib/site";
import { review, comparativo, guia } from "@/lib/conteudo";
import { todosOsProdutos } from "@/lib/produtos";
import { focoDoSlug } from "@/lib/simulador";
import { LinkDeLista } from "@/components/link-de-lista";
import { Icone } from "@/components/icones";
import agenda from "@/ig/agenda.json";
import destinosBrutos from "@/ig/destinos.json";
import { PINS } from "@/scripts/pins-decoracao-dados.mjs";

/**
 * /links — a página do "link da bio".
 *
 * Todo Reel do Instagram termina em "está no link da bio", e a bio só tem um
 * link. Esta página é esse link: cada vídeo leva à página do site de que ele
 * fala, e os itens de decoração e mesa posta dos pins do Pinterest e dos Reels
 * levam ao anúncio do Mercado Livre.
 *
 * DE ONDE VEM CADA COISA
 *
 * Até 14/12/2026 a lista era escrita à mão aqui dentro, sete itens. Com um
 * Reel quase todo dia ela envelhecia no dia seguinte. Agora:
 *
 * - Os vídeos vêm de `ig/agenda.json` (só os `publicado`), com o destino em
 *   `ig/destinos.json`. A rotina que publica faz push, o push refaz o site, e
 *   o vídeo aparece aqui no mesmo dia.
 * - Os itens vêm de `scripts/pins-decoracao-dados.mjs`, o mesmo arquivo de
 *   onde saem os pins. O link de afiliado não é redigitado em lugar nenhum.
 *
 * A EXCEÇÃO À REGRA DOS TRÊS BLOCOS DE COMPRA
 *
 * Uma análise leva no máximo três chamadas de compra. Aqui há uma por item,
 * porque a página é a lista: quem chega veio de uma imagem e procura aquele
 * item. Para continuar parecendo publicação e não vitrine, o item sai como
 * cartão de texto, sem botão cheio, sem preço, sem selo, e a divulgação vem
 * antes da lista.
 *
 * FORA DO GOOGLE
 *
 * `noindex` e fora do sitemap: é página de serviço para quem vem da rede
 * social. Indexada, competiria com os comparativos que ela lista, e uma lista
 * de links de afiliado é o tipo de página que o Google lê como conteúdo raso.
 */
export const metadata: Metadata = {
  title: "Links do Instagram e do Pinterest",
  description:
    "O link de cada vídeo do Instagram e os itens de decoração e mesa posta mostrados no Pinterest, num lugar só.",
  alternates: { canonical: "/links" },
  robots: { index: false, follow: true },
};

type Destino = { href: string; tipo: string };
const destinos = destinosBrutos as unknown as Record<string, Destino | string>;

/** Hoje em Brasília, AAAA-MM-DD: a data que decide o que é sazonal. */
const hoje = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

/**
 * Até quando um item sazonal fica na página, pelo chapéu do pin. Depois da
 * data ele sai sozinho no próximo build, sem ninguém editar a lista.
 */
const VALE_ATE: Record<string, string> = {
  "Sala de Natal": "2026-12-25",
  "Mesa de Natal": "2026-12-25",
  "Réveillon": "2026-12-31",
};

const GRUPOS = [
  { id: "mesa-posta", titulo: "Mesa posta de Natal e Ano-Novo", curto: "Mesa posta", pasta: "Mesa posta: Natal e Ano-Novo" },
  { id: "natal", titulo: "Decoração de Natal", curto: "Natal", pasta: "Decoração de Natal" },
  { id: "sala", titulo: "Sala", curto: "Sala", pasta: "Ideias de decoração: sala" },
  { id: "quarto", titulo: "Quarto", curto: "Quarto", pasta: "Ideias de decoração: quarto" },
  { id: "cozinha", titulo: "Cozinha", curto: "Cozinha", pasta: "Ideias de decoração: cozinha" },
  { id: "banheiro", titulo: "Banheiro", curto: "Banheiro", pasta: "Ideias de decoração: banheiro" },
  { id: "varanda", titulo: "Varanda", curto: "Varanda", pasta: "Ideias de decoração: varanda" },
  { id: "home-office", titulo: "Home office", curto: "Home office", pasta: "Ideias de decoração: home office" },
];

const ATALHOS = [
  { href: "/comparar/", rotulo: "Comparar fichas" },
  { href: "/guias/", rotulo: "Guias de compra" },
  { href: "/comparativos/", rotulo: "Comparativos" },
  { href: "/simulador/", rotulo: "Simulador" },
  { href: "/categorias/", rotulo: "Todas as categorias" },
  { href: "/transparencia/", rotulo: "Transparência" },
];

const temArquivo = (...partes: string[]) =>
  fs.existsSync(path.join(process.cwd(), "public", ...partes));

/**
 * O destino tem de existir. Um slug errado em `destinos.json` mandaria o
 * leitor do Instagram para um 404, e ninguém veria: o build para antes.
 */
function existe(href: string): boolean {
  const [, secao, slug] = href.split("/");
  if (!slug) return ["guias", "reviews", "comparativos", "simulador", "comparar"].includes(secao);
  if (secao === "reviews") return !!review(slug);
  if (secao === "comparativos") return !!comparativo(slug);
  if (secao === "guias") return !!guia(slug);
  if (secao === "produtos") return todosOsProdutos().some((p) => p.slug === slug);
  if (secao === "simulador") return !!focoDoSlug(slug);
  return false;
}

/** "Reel Moto g35, carregador na caixa" → "Moto g35, carregador na caixa". */
function tituloDoPost(titulo: string): string {
  const t = titulo.replace(/^(Reel|Carrossel)\s+/, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const CHAMADA: Record<string, string> = {
  "análise": "Abrir a análise",
  comparativo: "Abrir o comparativo",
  guia: "Abrir o guia",
  simulador: "Abrir o simulador",
  ficha: "Abrir a ficha",
  lista: "Ver a lista",
};

export default function Links() {
  const dia = hoje();

  const grupos = GRUPOS.map((g) => ({
    ...g,
    itens: PINS.filter(
      (p) => p.pasta === g.pasta && p.link && (!VALE_ATE[p.chapeu] || VALE_ATE[p.chapeu] >= dia),
    ),
  })).filter((g) => g.itens.length);
  const ancoras = new Set(grupos.map((g) => "#" + g.id));

  const posts = agenda.posts
    .filter((p) => p.estado === "publicado")
    .map((p) => ({ post: p, destino: destinos[p.pasta] }))
    .filter((x): x is { post: (typeof agenda.posts)[number]; destino: Destino } => {
      const d = x.destino;
      if (!d || typeof d === "string") return false;
      if (d.href.startsWith("#")) return ancoras.has(d.href);
      if (!existe(d.href)) {
        throw new Error(`ig/destinos.json: "${x.post.pasta}" aponta para ${d.href}, que não existe.`);
      }
      return true;
    })
    .sort((a, b) => (a.post.data + a.post.hora < b.post.data + b.post.hora ? 1 : -1));

  const recentes = posts.slice(0, 6);
  const anteriores = posts.slice(6);

  const linhaDoPost = ({ post, destino }: (typeof posts)[number]) => {
    const [, mes, d] = post.data.split("-");
    const conteudo = (
      <>
        {temArquivo("links", "ig", post.pasta + ".webp") && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/links/ig/${post.pasta}.webp`}
            alt=""
            width={56}
            height={56}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-md object-cover"
          />
        )}
        <span className="min-w-0 flex-1">
          <span className="dados block text-[0.72rem] text-tinta-suave">
            {d}/{mes} · {post.tipo === "carrossel" ? "carrossel" : "vídeo"}
          </span>
          <span className="block leading-snug font-medium">{tituloDoPost(post.titulo)}</span>
          <span className="mt-0.5 block text-[0.82rem] text-tinta-suave underline decoration-linha underline-offset-4 group-hover:decoration-acao">
            {CHAMADA[destino.tipo] ?? "Abrir a página"}
          </span>
        </span>
        <Icone nome="seta" className="h-4 w-4 shrink-0 text-tinta-suave" />
      </>
    );
    const classe = "group flex items-center gap-3 py-3";
    return (
      <li key={post.pasta} className="border-b border-linha last:border-b-0">
        {destino.href.startsWith("#") ? (
          <a href={destino.href} className={classe}>
            {conteudo}
          </a>
        ) : (
          <Link href={destino.href} className={classe}>
            {conteudo}
          </Link>
        )}
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-[var(--largura-prosa)] px-5 py-10">
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Links", url: "/links" },
        ])}
      />
      <h1 className="font-titulo text-3xl tracking-tight">Links do Instagram e do Pinterest</h1>
      <p className="mt-3 text-tinta-suave">
        Veio de um vídeo ou de uma imagem nossa? O que foi mostrado lá está aqui: a página de cada
        vídeo e o anúncio de cada item.
      </p>

      <nav aria-label="Nesta página" className="mt-5 flex flex-wrap gap-2">
        <a href="#instagram" className="pilula">
          Vídeos do Instagram
        </a>
        {grupos.map((g) => (
          <a key={g.id} href={"#" + g.id} className="pilula">
            {g.curto}
          </a>
        ))}
      </nav>

      <section id="instagram" className="mt-10 scroll-mt-24">
        <h2 className="font-titulo text-2xl tracking-tight">O link de cada vídeo do Instagram</h2>
        <p className="mt-2 text-[0.9rem] text-tinta-suave">
          Do mais recente para o mais antigo. Cada um abre a página do site de onde saíram os
          números do vídeo, com as fontes.
        </p>
        <ul className="mt-3">{recentes.map(linhaDoPost)}</ul>
        {anteriores.length > 0 && (
          <details className="mt-2">
            <summary className="cursor-pointer py-2 text-[0.9rem] font-medium">
              Vídeos anteriores ({anteriores.length})
            </summary>
            <ul>{anteriores.map(linhaDoPost)}</ul>
          </details>
        )}
      </section>

      {grupos.length > 0 && (
        <section id="itens" className="mt-12 scroll-mt-24">
          <h2 className="font-titulo text-2xl tracking-tight">Itens de decoração e mesa posta</h2>
          <div className="mt-3 border-l-[3px] border-linha pl-4 text-[0.88rem] text-tinta-suave">
            <p>
              <strong className="text-tinta">Links de afiliado do Mercado Livre</strong>: comprando
              por eles, você paga o mesmo preço e o {site.nome} recebe uma comissão. O preço é o do
              anúncio, na hora em que você abre.
            </p>
            <p className="mt-2">
              <strong className="text-tinta">Imagens geradas por IA, ilustrativas</strong>: o item
              da cena é parecido, não é o do anúncio. As medidas e os materiais são os que cada
              anúncio declara; não testamos nenhum destes itens.
            </p>
          </div>

          {grupos.map((g) => (
            <div key={g.id} id={g.id} className="mt-9 scroll-mt-24">
              <h3 className="font-titulo text-xl tracking-tight">{g.titulo}</h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
                {g.itens.map((p) => (
                  <li key={p.id} className="min-w-0">
                    <LinkDeLista href={p.link} loja="mercadolivre" item={p.id} className="group block">
                      {temArquivo("links", "pin", p.id + ".webp") && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`/links/pin/${p.id}.webp`}
                          alt={p.alt}
                          width={480}
                          height={480}
                          loading="lazy"
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                      )}
                      <span className="mt-2 block text-[0.72rem] tracking-wide text-tinta-suave uppercase">
                        {p.chapeu.replace(/^Ideia de decoração · /, "")}
                      </span>
                      <span className="mt-0.5 block text-[0.9rem] leading-snug">{p.item}</span>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[0.85rem] font-semibold text-acao-forte underline decoration-acao/40 underline-offset-4 group-hover:decoration-acao">
                        Comprar no Mercado Livre
                        <Icone nome="seta" className="h-3.5 w-3.5" />
                      </span>
                    </LinkDeLista>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <h2 className="titulo-ui mt-12 text-xs uppercase tracking-widest text-tinta-suave">
        O site inteiro
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {ATALHOS.map((atalho) => (
          <Link key={atalho.href} href={atalho.href} className="pilula">
            {atalho.rotulo}
          </Link>
        ))}
      </div>
    </div>
  );
}
