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

// Até 29/11/2026 isto era critério de entrada. Nessa data o Allan incluiu dois
// cursos que não cumprem todos os itens; a lista passou a ser o que a ficha
// confere, e o que falta fica escrito na ficha de cada curso.
const CRITERIOS = [
  "Quem é o produtor, pelo nome, e se há histórico dele fora da página de venda.",
  "Se o conteúdo está publicado: módulos, capítulos ou aulas listados. Promessa de resultado não conta.",
  "O prazo de garantia escrito na página.",
  "A norma técnica citada, quando o assunto pede, como a NBR 5410 em elétrica.",
  "Promessa de renda e alegação de mercado não são repetidas aqui.",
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
        Para quem vai instalar, configurar ou aprender uma ferramenta sozinho. Cada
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
          const cat = c.categoria ? buscarCategoria(c.categoria) : undefined;
          return (
            <li key={c.id}>
              <Link href={`/cursos/${c.id}`} className="group flex items-start gap-4 py-6 sm:gap-6">
                {/* <img> puro: o site é estático e não otimiza imagem. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.capa.src}
                  alt=""
                  width={c.capa.largura}
                  height={c.capa.altura}
                  loading="lazy"
                  className="h-20 w-20 shrink-0 rounded border border-linha object-cover sm:h-28 sm:w-28"
                />
                <span className="block min-w-0">
                  <span className="block font-titulo text-xl leading-snug group-hover:text-acao-forte">
                    {c.nome}
                  </span>
                  <span className="mt-1 block max-w-[62ch] text-tinta-suave">{c.resumo}</span>
                  <span className="dados mt-2 block text-[0.8rem] text-tinta-suave">
                    {c.formato} · de {c.produtor}
                    {cat ? ` · ${cat.nome}` : ""}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="painel mt-10 max-w-[62ch] p-5">
        <h2 className="titulo-ui text-[1.05rem]">O que a ficha confere em cada curso</h2>
        <ul className="mt-3 space-y-2 text-[0.92rem] text-tinta-suave">
          {CRITERIOS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-4 text-[0.85rem] text-tinta-suave">
          Nem todo curso daqui entrega os cinco. Quando a página de venda não
          diz quem é o produtor ou não lista o conteúdo, a ficha escreve isso
          na lista do que a página não informa.
        </p>
      </section>
    </div>
  );
}
