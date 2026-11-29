import { JsonLd, schemaBreadcrumb } from "@/lib/schema";
import Link from "next/link";
import type { Metadata } from "next";
import { todosOsGuias, fotoDaBase } from "@/lib/conteudo";
import { site, ogImagem } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guias de compra",
  description:
    "Guias de compra por categoria: as escolhas separadas por perfil de uso, com os números da ficha oficial e o que cada fabricante deixa de publicar.",
  // A capa e a foto da primeira escolha do guia mais recente.
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.nome,
    ...ogImagem(
      todosOsGuias()
        .flatMap((g) => g.escolhas)
        .map((e) => fotoDaBase([e.lojas], [e.produto]))
        .find(Boolean),
    ),
  },
  alternates: { canonical: "/guias" },
};

export default function ListaGuias() {
  const itens = todosOsGuias();
  return (
    <div className="mx-auto max-w-[var(--largura-prosa)] px-5 py-12">
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Guias de compra", url: "/guias" },
        ])}
      />
      <h1 className="font-titulo text-3xl tracking-tight">Guias de compra</h1>
      <ul className="mt-8 divide-y divide-linha border-t border-linha">
        {itens.map((g) => (
          <li key={g.slug}>
            <Link href={`/guias/${g.slug}`} className="group block py-6">
              <span className="block font-titulo text-xl leading-snug group-hover:text-acao-forte">
                {g.titulo}
              </span>
              <span className="mt-1 block max-w-[62ch] text-tinta-suave">{g.subtitulo}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
