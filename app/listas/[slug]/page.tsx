import { negrito } from "@/lib/texto";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { recortes, recorte as buscar, produtosDoRecorte } from "@/lib/recortes";
import { produtosDaCategoria } from "@/lib/produtos";
import { destaquesDa, valorLegivel, type Campo } from "@/lib/specs";
import { conteudoDoProduto, type Comparativo } from "@/lib/conteudo";
import { Perguntas } from "@/components/perguntas";
import { schemaPerguntas } from "@/lib/schema";
import { categoria as buscarCategoria } from "@/lib/categorias";
import { camposDa } from "@/lib/produtos";
import { dataLegivel } from "@/lib/conteudo";
import { CardProduto } from "@/components/card-produto";
import { Icone } from "@/components/icones";
import { JsonLd, schemaBreadcrumb } from "@/lib/schema";
import { tituloSeo, ogImagem, site } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return recortes.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const r = buscar(slug);
  if (!r) return {};
  return {
    title: tituloSeo(r.tituloBusca ?? r.titulo),
    description: r.descricaoBusca ?? r.subtitulo,
    alternates: { canonical: `/listas/${r.slug}` },
    openGraph: {
      title: r.titulo,
      description: r.subtitulo,
      ...ogImagem(produtosDoRecorte(r).find((p) => p.imagem)?.imagem),
    },
  };
}

export default async function PaginaRecorte({ params }: Params) {
  const { slug } = await params;
  const r = buscar(slug);
  if (!r) notFound();

  const produtos = produtosDoRecorte(r);
  const cat = buscarCategoria(r.categoria);
  const campos = camposDa(r.categoria);

  // Tabela lado a lado: os campos pedidos pelo recorte ou os destaques da
  // categoria, só os que existem na categoria.
  const colunas = (r.colunas ?? destaquesDa(r.categoria))
    .map((k) => campos.find((c) => c.chave === k))
    .filter((c): c is Campo => Boolean(c));
  // Valor comprido perde o comentário entre parênteses: a célula é de relance,
  // e o texto inteiro está na ficha.
  const celula = (v: string) => (v.length > 30 ? v.replace(/\s*\(.*$/, "") : v);

  // Comparativos que põem frente a frente algum produto desta lista.
  const comparativos: Comparativo[] = [];
  for (const p of produtos) {
    for (const c of conteudoDoProduto(p.lojas, p.nome).comparativos) {
      if (!comparativos.some((x) => x.slug === c.slug)) comparativos.push(c);
    }
  }
  const perguntas = r.perguntas?.(produtos, produtosDaCategoria(r.categoria)) ?? [];

  return (
    <div className="mx-auto max-w-[var(--largura-ferramenta)] px-5 py-12">
      {/* ItemList, não Product: a página é sobre um conjunto, e nenhum dos itens
          é o assunto dela. Sem aggregateRating, pela mesma razão do resto do
          site — agregado exige avaliação real de terceiro coletada aqui.

          E sem Product aninhado dentro do ListItem: até 26/09/2026 havia um, e
          o Search Console recusou com "Especifique offers, review ou
          aggregateRating". Todo Product declarado é validado como produto à
          venda. O ListItem leva nome e URL, e o Product mora na ficha. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: r.titulo,
          description: r.subtitulo,
          numberOfItems: produtos.length,
          itemListElement: produtos.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.nome,
            url: `${site.url}/produtos/${p.slug}/`,
          })),
        }}
      />
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Listas", url: "/listas" },
          { nome: r.titulo, url: `/listas/${r.slug}` },
        ])}
      />

      <header className="max-w-[62ch]">
        {cat && (
          <Link href={`/categorias/${cat.slug}`} className="pastilha">
            {cat.nome}
          </Link>
        )}
        <h1 className="mt-3 font-titulo text-3xl leading-[1.12] tracking-tight sm:text-4xl">
          {r.titulo}
        </h1>
        <p className="mt-4 text-lg text-tinta-suave">{r.subtitulo}</p>
      </header>

      {/* O critério fica visível. Uma lista filtrada sem dizer o filtro é uma
          caixa-preta, e o leitor não tem como saber por que um produto entrou
          e outro não. */}
      <section className="painel mt-8 max-w-[62ch] p-5">
        <p className="titulo-ui text-[0.95rem]">
          {produtos.length} {produtos.length === 1 ? "ficha" : "fichas"}, pelo
          critério abaixo
        </p>
        <p className="mt-2 text-[0.9rem] leading-relaxed text-tinta-suave">
          {r.criterio} Quem não declara o campo fica de fora — ausência de
          menção não é “não tem”, é “não informa”, e este guia não preenche
          lacuna com estimativa.
        </p>
        <p className="mt-3 text-[0.8rem] leading-relaxed text-tinta-suave">
          Esta lista existe porque <strong>{r.buscaQueOrigina}</strong> é{" "}
          {r.posicaoNaSugestao},{" "}
          {r.fonteSugestao === "google"
            ? "no autocomplete do Google"
            : "nas sugestões da busca da Amazon Brasil"}{" "}
          consultado em {dataLegivel(r.consultadaEm ?? "2026-09-19")}. Nem o
          Google nem a Amazon publicam o volume por trás dessas sugestões: é
          sinal de demanda, não medida de busca ou de venda.
        </p>
      </section>

      <div className="prosa mt-10 max-w-[62ch]">
        {r.texto.map((p, i) => (
          <p key={i} dangerouslySetInnerHTML={{ __html: negrito(p) }} />
        ))}
      </div>

      {colunas.length > 0 && (
        <section className="mt-12">
          <h2 className="titulo-ui text-xl">Lado a lado</h2>
          <p className="mt-1 max-w-[62ch] text-[0.9rem] text-tinta-suave">
            O que cada fabricante declara, na mesma tela. Campo vazio na ficha
            aparece como “não informa”.
          </p>
          <div className="mt-4 overflow-x-auto rounded-lg border border-linha">
            <table className="w-full min-w-[40rem] border-collapse text-[0.9rem]">
              <caption className="sr-only">{r.titulo}: comparação pelas fichas</caption>
              <thead>
                <tr>
                  <th scope="col" className="border-b border-linha bg-superficie p-3 text-left font-medium">
                    Modelo
                  </th>
                  {colunas.map((c) => (
                    <th key={c.chave} scope="col" className="border-b border-linha bg-superficie p-3 text-left font-medium">
                      {c.rotulo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {produtos.map((p) => (
                  <tr key={p.slug} className="border-b border-linha last:border-b-0">
                    <th scope="row" className="p-3 text-left font-medium">
                      <Link href={`/produtos/${p.slug}`} className="underline decoration-linha underline-offset-4">
                        {p.nome}
                      </Link>
                    </th>
                    {colunas.map((c) => (
                      <td key={c.chave} className="p-3 align-top text-tinta-suave">
                        {celula(valorLegivel(p.specs[c.chave] ?? null, c))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {comparativos.length > 0 && (
        <section className="mt-12 max-w-[62ch]">
          <h2 className="titulo-ui text-xl">Comparativos com fichas desta lista</h2>
          <ul className="mt-4 space-y-2 text-[0.95rem]">
            {comparativos.slice(0, 8).map((c) => (
              <li key={c.slug}>
                <Link href={`/comparativos/${c.slug}`} className="underline decoration-linha underline-offset-4">
                  {c.tituloCurto ?? c.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {perguntas.length > 0 && (
        <>
          <JsonLd data={schemaPerguntas(perguntas)} />
          <Perguntas
            itens={perguntas}
            titulo="Perguntas que as fichas respondem"
            intro="São as perguntas que chegam pela busca. As respostas saem das fichas oficiais desta base, com os números, e são refeitas quando a lista muda."
          />
        </>
      )}

      <section className="mt-12">
        <h2 className="titulo-ui text-xl">As fichas</h2>
        <p className="mt-1 max-w-[62ch] text-[0.9rem] text-tinta-suave">
          A porcentagem mede quanto o fabricante publica, não quanto o produto é
          bom.
        </p>
        <ul className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {produtos.map((p) => (
            <li key={p.slug}>
              <CardProduto produto={p} campos={campos} />
            </li>
          ))}
        </ul>
        {cat && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href={`/comparar/${cat.slug}`} className="pilula">
              <Icone nome="comparar" className="h-3.5 w-3.5" />
              Comparar lado a lado
            </Link>
            <Link href={`/categorias/${cat.slug}`} className="pilula">
              Ver {cat.nome} por inteiro
            </Link>
            <Link href="/listas" className="pilula">
              Outras listas
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
