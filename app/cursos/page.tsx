import Link from "next/link";
import type { Metadata } from "next";
import { todosOsCursos } from "@/lib/cursos";
import { categoria as buscarCategoria } from "@/lib/categorias";
import { JsonLd, schemaBreadcrumb } from "@/lib/schema";
import { tituloSeo } from "@/lib/site";

/**
 * A SEÇÃO DE CURSOS E E-BOOKS, desde 29/11/2026.
 *
 * Até aqui o curso só aparecia como bloco dentro de um guia ou do simulador
 * (decisão de 23/10/2026). O Allan pediu uma parte do site para infoproduto;
 * esta página é o índice, e cada curso ganha a sua ficha em /cursos/[slug].
 *
 * Só entra curso com afiliação ativa e hotlink em lib/cursos.ts: sem
 * afiliação não há comissão, e a página não lista produto que o site não
 * apurou. O critério de entrada continua o de docs/hotmart.md. Curso não tem
 * nota, e nada aqui diz ou sugere que alguém leu ou fez o curso.
 */
export const metadata: Metadata = {
  title: tituloSeo("Cursos e e-books: o que a página de venda publica e omite"),
  description:
    "Cursos e e-books para quem vai instalar ou configurar sozinho, lidos como uma ficha: o que a página de venda publica, com a data, e o que ela não informa.",
  alternates: { canonical: "/cursos" },
};

const CRITERIOS = [
  "Produtor identificável pelo nome, com histórico que dá para conferir fora da página de venda.",
  "Conteúdo publicado: módulos, capítulos ou aulas listados. Promessa de resultado não conta.",
  "Prazo de garantia escrito na página.",
  "Norma técnica citada quando o assunto pede, como a NBR 5410 em elétrica.",
  "Nenhuma promessa de renda ou alegação de mercado é repetida aqui.",
];

export default function ListaDeCursos() {
  const cursos = todosOsCursos();
  return (
    <div className="mx-auto max-w-[var(--largura-prosa)] px-5 py-12">
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Cursos e e-books", url: "/cursos" },
        ])}
      />
      <h1 className="font-titulo text-3xl tracking-tight">Cursos e e-books</h1>
      <p className="mt-4 max-w-[62ch] text-lg text-tinta-suave">
        Para quem comprou o aparelho e vai instalar ou configurar sozinho. Cada
        curso é lido como uma ficha: o que a página de venda publica, com a data
        da consulta, e o que ela deixa de fora.
      </p>
      <p className="mt-3 max-w-[62ch] text-[0.85rem] text-tinta-suave">
        Contém links de afiliado da Hotmart: o site recebe comissão e você paga
        o mesmo preço. Curso não recebe nota.{" "}
        <Link href="/metodologia" className="underline underline-offset-4">
          Como avaliamos
        </Link>
        .
      </p>

      <ul className="mt-8 divide-y divide-linha border-t border-linha">
        {cursos.map((c) => {
          const cat = buscarCategoria(c.categoria);
          return (
            <li key={c.id}>
              <Link href={`/cursos/${c.id}`} className="group block py-6">
                <span className="block font-titulo text-xl leading-snug group-hover:text-acao-forte">
                  {c.nome}
                </span>
                <span className="mt-1 block max-w-[62ch] text-tinta-suave">{c.resumo}</span>
                <span className="dados mt-2 block text-[0.8rem] text-tinta-suave">
                  {c.formato} · de {c.produtor}
                  {cat ? ` · ${cat.nome}` : ""}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="painel mt-10 max-w-[62ch] p-5">
        <h2 className="titulo-ui text-[1.05rem]">O que um curso precisa ter para entrar</h2>
        <ul className="mt-3 space-y-2 text-[0.92rem] text-tinta-suave">
          {CRITERIOS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-4 text-[0.85rem] text-tinta-suave">
          A lista é curta de propósito: a maioria dos cursos consultados não
          publica o conteúdo, o prazo de garantia ou quem é o produtor.
        </p>
      </section>
    </div>
  );
}
