import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import {
  review,
  todosOsReviews,
  dataLegivel,
  fotoDaBase,
  produtoDaBase,
  conteudoDoProduto,
  todosOsComparativos,
} from "@/lib/conteudo";
import { ComparativosRelacionados } from "@/components/comparativos-relacionados";
import { tituloSeo, ogImagem, site } from "@/lib/site";
import { componentesMdx, opcoesMdx } from "@/components/mdx";
import { Divulgacao } from "@/components/divulgacao";
import { VereditoRapido, AvaliacaoPorCriterio } from "@/components/veredito";
import { ProsContras, Lacunas } from "@/components/pros-contras";
import { LojaCta } from "@/components/loja-cta";
import { LevaAFicha } from "@/components/leva-a-ficha";
import { Fontes } from "@/components/fontes";
import { JsonLd, schemaReview, schemaBreadcrumb, schemaPerguntas } from "@/lib/schema";
import { Perguntas } from "@/components/perguntas";
import { ancoraDe, limparMarkdown } from "@/lib/ancora";
import { IndiceSecoes } from "@/components/indice-secoes";
import { perguntasDaAnalise } from "@/lib/perguntas-analise";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return todosOsReviews().map((r) => ({ slug: r.slug }));
}

/**
 * O cartão de compartilhamento da análise, gerado por `npm run cartoes` em
 * `public/og/reviews/<slug>.png` (1200×630): título, três números da ficha e
 * a foto oficial sobre o fundo escuro do site. Quando o arquivo não existe —
 * análise nova antes de rodar o script — a página cai para a foto do produto,
 * que era o que já ia no og:image.
 */
function cartaoOg(slug: string) {
  const relativo = `/og/reviews/${slug}.png`;
  return fs.existsSync(path.join(process.cwd(), "public", relativo))
    ? relativo
    : undefined;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const r = review(slug);
  if (!r) return {};
  const foto = r.produto.imagem ?? fotoDaBase([r.produto.lojas], [r.produto.nome]);
  const cartao = cartaoOg(r.slug);
  return {
    title: tituloSeo(r.tituloCurto ?? r.titulo),
    description: r.descricao ?? r.subtitulo,
    alternates: { canonical: `/reviews/${r.slug}` },
    openGraph: {
      title: r.titulo,
      description: r.descricao ?? r.subtitulo,
      type: "article",
      publishedTime: r.publicadoEm,
      modifiedTime: r.atualizadoEm,
      ...(cartao
        ? {
            images: [
              { url: cartao, width: 1200, height: 630, alt: r.tituloCurto ?? r.titulo },
            ],
          }
        : ogImagem(foto)),
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function PaginaReview({ params }: Params) {
  const { slug } = await params;
  const r = review(slug);
  if (!r) notFound();

  // A mesma ficha alimenta o selo do topo e o link do fim da página.
  const ficha = produtoDaBase([r.produto.lojas], [r.produto.nome]);

  const { content } = await compileMDX({
    source: r.corpo,
    components: componentesMdx,
    options: opcoesMdx,
  });

  return (
    <article className="mx-auto max-w-[var(--largura-prosa)] px-5 py-12">
      <JsonLd
        data={schemaReview(r, [
          cartaoOg(r.slug),
          fotoDaBase([r.produto.lojas], [r.produto.nome])?.src,
        ])}
      />
      {perguntasDaAnalise(r).length ? <JsonLd data={schemaPerguntas(perguntasDaAnalise(r))} /> : null}
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Análises", url: "/reviews" },
          { nome: r.produto.nome, url: `/reviews/${r.slug}` },
        ])}
      />

      <header>
        <Divulgacao atualizadoEm={dataLegivel(r.atualizadoEm)} />
        {/* Menor no celular, de propósito: com o título em 3xl e o subtítulo em
            lg, o card do veredito começava a 757 px numa tela de 812 (medido
            em 17/10/2026) — o veredito ficava abaixo da dobra justamente onde
            a maioria lê. No desktop os tamanhos não mudam. */}
        <h1 className="mt-3 font-titulo text-[1.65rem] leading-[1.15] tracking-tight sm:text-4xl sm:leading-[1.12]">
          {r.titulo}
        </h1>
      </header>

      {/* No celular o subtítulo desce para depois do card: título, veredito,
          subtítulo. No desktop a ordem é a de sempre (subtítulo, card). */}
      <div className="flex flex-col">
        <p className="order-2 mt-6 max-w-[62ch] text-base text-tinta-suave sm:order-1 sm:mt-4 sm:text-lg">
          {r.subtitulo}
        </p>

      {/* O veredito na primeira tela, desde 17/10/2026: veredito, selo,
          "compre se", "não compre se" e a foto ao lado, num card só. Até então
          a foto ocupava a largura inteira e o veredito ficava abaixo da dobra.
          Sem nota de 0 a 10 desde 15/12/2026. A foto vem
          da base quando o frontmatter não traz — o mesmo casamento que alimenta
          o cartão de compartilhamento. */}
      <VereditoRapido
        veredito={r.veredito}
        para={r.para}
        naoPara={r.naoPara}
        foto={r.produto.imagem ?? fotoDaBase([r.produto.lojas], [r.produto.nome])}
        ficha={ficha ?? undefined}
        cta={
          <LojaCta
            lojas={r.produto.lojas}
            produto={r.produto.nome}
            posicao="veredito"
          />
        }
      />
      </div>

      <IndiceSecoes
        rotulo="Nesta análise"
        secoes={[
          ...r.corpo
            .split("\n")
            .filter((l) => /^##\s+\S/.test(l))
            .map((l) => l.replace(/^##\s+/, "").trim())
            .map((t) => ({ id: ancoraDe(t), titulo: limparMarkdown(t) })),
          { id: "criterio-por-criterio", titulo: "Critério por critério" },
          { id: "contras-e-pros", titulo: "O que pesa contra e a favor" },
          ...(r.lacunas?.length ? [{ id: "lacunas", titulo: "O que o fabricante não informa" }] : []),
          ...(perguntasDaAnalise(r).length ? [{ id: "perguntas", titulo: `Perguntas sobre ${r.produto.nome}` }] : []),
          { id: "fontes", titulo: "De onde vieram os dados" },
        ]}
      />

      <div className="prosa">{content}</div>

      <section id="criterio-por-criterio" className="my-12 scroll-mt-24">
        <h2 className="font-titulo text-xl">Critério por critério</h2>
        <AvaliacaoPorCriterio criterios={r.criterios} />
      </section>

      <ProsContras pros={r.pros} contras={r.contras} />

      <LojaCta
        lojas={r.produto.lojas}
        produto={r.produto.nome}
        posicao="prosContras"
      />

      <Lacunas itens={r.lacunas} />

      <Perguntas
        itens={perguntasDaAnalise(r)}
        titulo={`Perguntas sobre ${r.produto.nome}`}
        intro="As dúvidas mais comuns antes da compra, respondidas com o que a documentação oficial declara. O site não testa produtos, e quando a ficha não informa, a resposta diz."
      />

      {(() => {
        // Primeiro os comparativos que têm este produto; sem nenhum, os da
        // categoria, com o título dizendo que são da categoria.
        const comEle = conteudoDoProduto(r.produto.lojas, r.produto.nome).comparativos;
        const daCategoria = todosOsComparativos().filter((c) => c.categoria === r.categoria);
        return comEle.length ? (
          <ComparativosRelacionados itens={comEle} titulo={`${r.produto.nome} frente a frente`} />
        ) : (
          <ComparativosRelacionados itens={daCategoria} titulo="Comparativos da mesma categoria" limite={5} />
        );
      })()}

      <LevaAFicha produtos={ficha ? [ficha] : []} />

      <Fontes itens={r.fontes} />

      <footer className="mt-14 border-t border-linha pt-8 text-[0.95rem] text-tinta-suave">
        <p className="max-w-[62ch]">
          Publicada em {dataLegivel(r.publicadoEm)} e revisada em{" "}
          {dataLegivel(r.atualizadoEm)}. Ficha técnica muda sem aviso: se algo
          aqui não bate mais com a página oficial, ou se você usa esse produto e
          a sua experiência foi outra, escreva para{" "}
          <a
            href={`mailto:${site.editor.contato}`}
            className="underline decoration-linha underline-offset-4 hover:decoration-acao"
          >
            {site.editor.contato}
          </a>
          . A correção entra com crédito.
        </p>
      </footer>
    </article>
  );
}
