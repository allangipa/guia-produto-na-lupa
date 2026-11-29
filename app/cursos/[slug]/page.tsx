import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { curso as buscar, todosOsCursos } from "@/lib/cursos";
import { categoria as buscarCategoria } from "@/lib/categorias";
import { CursoHotmart } from "@/components/curso-hotmart";
import { JsonLd, schemaBreadcrumb } from "@/lib/schema";
import { tituloSeo } from "@/lib/site";

/**
 * A FICHA DE UM CURSO, desde 29/11/2026. Ver app/cursos/page.tsx.
 *
 * O miolo é o mesmo bloco que aparece no guia e no simulador
 * (components/curso-hotmart.tsx), para o texto não divergir entre os três
 * lugares. É o único bloco de CTA da página. Sem schema de Product nem de
 * Course: não há nota, e o preço é o da página do produtor.
 */
type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return todosOsCursos().map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const c = buscar(slug);
  if (!c) return {};
  return {
    title: tituloSeo(c.tituloBusca),
    description: c.descricao,
    alternates: { canonical: `/cursos/${c.id}` },
    openGraph: {
      title: c.nome,
      description: c.descricao,
      images: [{ url: c.capa.src, width: c.capa.largura, height: c.capa.altura }],
    },
  };
}

export default async function PaginaCurso({ params }: Params) {
  const { slug } = await params;
  const c = buscar(slug);
  if (!c) notFound();
  const cat = c.categoria ? buscarCategoria(c.categoria) : undefined;

  return (
    <div className="mx-auto max-w-[var(--largura-prosa)] px-5 py-12">
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Cursos e e-books", url: "/cursos" },
          { nome: c.nome, url: `/cursos/${c.id}` },
        ])}
      />

      <header className="max-w-[62ch]">
        {cat && (
          <Link href={`/categorias/${cat.slug}`} className="pastilha">
            {cat.nome}
          </Link>
        )}
        <h1 className="mt-3 font-titulo text-3xl leading-[1.12] tracking-tight sm:text-4xl">
          {c.nome}
        </h1>
        <p className="mt-4 text-lg text-tinta-suave">{c.resumo}</p>
        <p className="mt-4 text-[0.85rem] text-tinta-suave">
          <Link
            href="/metodologia"
            className="underline decoration-linha underline-offset-4 hover:decoration-acao"
          >
            Dados da página de venda
          </Link>{" "}
          · Contém link de afiliado · Curso não recebe nota
        </p>
      </header>

      <figure className="mt-8 max-w-[26rem]">
        {/* <img> puro: o site é estático e não otimiza imagem. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={c.capa.src}
          alt={`Capa de ${c.nome}`}
          width={c.capa.largura}
          height={c.capa.altura}
          className="h-auto w-full rounded border border-linha"
        />
        <figcaption className="mt-2 text-[0.78rem] text-tinta-suave">
          Capa do produto, como o produtor a publica na Hotmart.
        </figcaption>
      </figure>

      <CursoHotmart curso={c} posicao="curso" titulo="O que a página de venda publica" />

      {c.aparece.length > 0 && (
        <section className="mt-12 max-w-[62ch]">
          <h2 className="titulo-ui text-[1.15rem]">Onde ele entra no site</h2>
          <ul className="mt-3 space-y-2 text-[0.95rem]">
            {c.aparece.map((a) => (
              <li key={a.href}>
                <Link href={a.href} className="underline underline-offset-4">
                  {a.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10">
        <Link href="/cursos" className="pilula">
          Todos os cursos e e-books
        </Link>
      </p>
    </div>
  );
}
