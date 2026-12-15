import { site, ogImagem } from "@/lib/site";
import { JsonLd, schemaBreadcrumb } from "@/lib/schema";
import Link from "next/link";
import type { Metadata } from "next";
import {
  todosOsReviews,
  dataLegivel,
  fotoDaBase,
  produtoDaBase,
} from "@/lib/conteudo";
import { Foto } from "@/components/foto";
import { SeloTransparencia } from "@/components/selo-transparencia";

export const metadata: Metadata = {
  title: "Análises",
  description:
    "Análises de tecnologia e acessórios feitas pela documentação oficial do fabricante, critério por critério, com o que a ficha não responde.",
  // A capa e a foto do produto da analise mais recente, a mesma do cartao.
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.nome,
    ...ogImagem(
      todosOsReviews()
        .map((r) => r.produto.imagem ?? fotoDaBase([r.produto.lojas], [r.produto.nome]))
        .find(Boolean),
    ),
  },
  alternates: { canonical: "/reviews" },
};

/**
 * A listagem de análises, em cartões.
 *
 * Duas coisas mudaram em 26/09/2026. A primeira é a foto, que não existia aqui
 * nem nas próprias análises, embora a ficha do mesmo produto tivesse uma.
 *
 * A segunda era a nota de 0 a 10, que virou o primeiro elemento do cartão.
 * Saiu em 15/12/2026 (decisão do Allan): o leitor a lia como nota do aparelho,
 * e ela media a documentação. No lugar fica o selo de transparência, que diz
 * o que mede ("da ficha publicada"), quando o produto está na base.
 */

export default function ListaReviews() {
  const reviews = todosOsReviews();
  return (
    <div className="mx-auto max-w-[var(--largura-ferramenta)] px-5 py-12">
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Análises", url: "/reviews" },
        ])}
      />
      <h1 className="font-titulo text-3xl tracking-tight">Análises</h1>
      <p className="mt-2 max-w-[62ch] text-tinta-suave">
        Cada produto passa pelos mesmos cinco critérios, avaliados pelo que a
        documentação oficial permite julgar. Sem nota: o site não testa
        produtos.{" "}
        <Link
          href="/metodologia"
          className="underline decoration-linha underline-offset-4 hover:decoration-acao"
        >
          Como avaliamos
        </Link>
        .
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => {
          const foto =
            r.produto.imagem ?? fotoDaBase([r.produto.lojas], [r.produto.nome]);
          const ficha = produtoDaBase([r.produto.lojas], [r.produto.nome]);
          return (
            <li key={r.slug} className="cartao group relative flex flex-col">
              {foto && (
                <div className="flex aspect-[4/3] items-center justify-center border-b border-linha bg-superficie p-4">
                  <Foto
                    src={foto.src}
                    alt={foto.alt}
                    tamanhos="(max-width: 640px) 88vw, 300px"
                    className="max-h-full w-auto object-contain"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2">
                  {ficha && <SeloTransparencia produto={ficha} />}
                  <span className="ml-auto font-dado text-[0.72rem] text-tinta-suave">
                    {dataLegivel(r.atualizadoEm)}
                  </span>
                </div>

                <h2 className="mt-2.5 titulo-ui text-[1.02rem] leading-snug">
                  <Link
                    href={`/reviews/${r.slug}`}
                    className="after:absolute after:inset-0 group-hover:text-acao-forte"
                  >
                    {r.titulo}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-3 text-[0.9rem] leading-snug text-tinta-suave">
                  {r.subtitulo}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
