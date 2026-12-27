import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import {
  comparativo,
  todosOsComparativos,
  dataLegivel,
  fotoDaBase,
  produtoDaBase,
  conteudoDoProduto,
} from "@/lib/conteudo";
import { ancoraDe, limparMarkdown } from "@/lib/ancora";
import { negrito } from "@/lib/texto";
import { IndiceSecoes } from "@/components/indice-secoes";
import { ComparativosRelacionados } from "@/components/comparativos-relacionados";
import { JsonLd, schemaComparativo, schemaBreadcrumb, schemaPerguntas } from "@/lib/schema";
import { Perguntas } from "@/components/perguntas";
import { tituloSeo, ogImagem } from "@/lib/site";
import { componentesMdx, opcoesMdx } from "@/components/mdx";
import { Divulgacao } from "@/components/divulgacao";
import { Lacunas } from "@/components/pros-contras";
import { LojaCta, DivulgacaoComissao } from "@/components/loja-cta";
import { lojasDe } from "@/lib/site";
import { FrenteAFrente } from "@/components/frente-a-frente";
import { Fontes } from "@/components/fontes";
import { LevaAFicha } from "@/components/leva-a-ficha";
import { TabelaComparativa } from "@/components/tabela-comparativa";
import { Foto } from "@/components/foto";
import { BarraCompra } from "@/components/barra-compra";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return todosOsComparativos().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const c = comparativo(slug);
  if (!c) return {};
  return {
    title: tituloSeo(c.tituloCurto ?? c.titulo),
    description: c.descricao ?? c.subtitulo,
    alternates: { canonical: `/comparativos/${c.slug}` },
    // A arte de capa é sobretudo isto: o que aparece quando alguém cola o link
    // numa conversa. Sem ela, a rede escolhe sozinha um pedaço da página — por
    // isso, na falta da arte, entra a foto do primeiro produto comparado.
    openGraph: {
      title: c.titulo,
      description: c.descricao ?? c.subtitulo,
      type: "article",
      publishedTime: c.publicadoEm,
      modifiedTime: c.atualizadoEm,
      ...ogImagem(
        c.imagem ??
          fotoDaBase(
            c.concorrentes.map((x) => x.lojas),
            c.concorrentes.map((x) => x.nome),
          ),
      ),
    },
  };
}

export default async function PaginaComparativo({ params }: Params) {
  const { slug } = await params;
  const c = comparativo(slug);
  if (!c) notFound();

  // O corpo abre com "## Resposta rápida" (os 56, desde 18/11/2026). Ele é
  // partido no segundo título para o botão de loja entrar logo depois da
  // resposta — ver o comentário junto do bloco, mais abaixo. Corpo que não
  // abrir assim fica inteiro, e a página só tem o bloco do fechamento.
  const abreComResposta = /^\s*## Resposta rápida/.test(c.corpo);
  const corte = abreComResposta ? c.corpo.indexOf("\n## ", c.corpo.indexOf("## ") + 3) : -1;
  const mdx = (source: string) =>
    compileMDX({ source, components: componentesMdx, options: opcoesMdx });
  const resposta = corte > 0 ? (await mdx(c.corpo.slice(0, corte))).content : null;
  const { content } = await mdx(corte > 0 ? c.corpo.slice(corte) : c.corpo);
  const comLoja = c.concorrentes.filter((p) => lojasDe(p.lojas).length > 0);
  const fichas = c.concorrentes
    .map((p) => produtoDaBase([p.lojas], [p.nome]))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // "Outras comparações", desde 05/12/2026: os comparativos que têm um dos
  // dois modelos e, na falta, os da categoria. Versus e TudoCelular oferecem
  // o próximo par na própria página; aqui o comparativo era beco sem saída —
  // quem descartava um dos dois voltava para a busca.
  const comOsMesmos = [
    ...new Map(
      c.concorrentes
        .flatMap((p) => conteudoDoProduto(p.lojas, p.nome).comparativos)
        .filter((x) => x.slug !== c.slug)
        .map((x) => [x.slug, x] as const),
    ).values(),
  ];
  const daCategoria = todosOsComparativos().filter(
    (x) => x.categoria === c.categoria && x.slug !== c.slug,
  );
  const outras = comOsMesmos.length ? comOsMesmos : daCategoria;
  // O comparador da categoria com os dois já marcados: o leitor acrescenta
  // um terceiro sem montar a seleção do zero.
  const noComparador =
    fichas.length >= 2 && fichas.every((f) => f.categoria === fichas[0].categoria)
      ? `/comparar/${fichas[0].categoria}?p=${fichas.map((f) => f.slug).join(",")}`
      : null;

  // O índice da página: as seções fixas e os `## ` do texto, com os mesmos
  // ids que o `h2` do MDX grava (ver components/indice-secoes.tsx).
  const secoes = [
    { id: "quem-ganha", titulo: "Quem ganha, e para quem" },
    { id: "tabela", titulo: "A tabela, linha por linha" },
    ...c.corpo
      .split("\n")
      .filter((l) => /^##\s+\S/.test(l))
      .map((l) => l.replace(/^##\s+/, "").trim())
      .map((t) => ({ id: ancoraDe(t), titulo: limparMarkdown(t) })),
    ...(c.lacunas?.length ? [{ id: "lacunas", titulo: "O que o fabricante não informa" }] : []),
    ...(c.perguntas?.length ? [{ id: "perguntas", titulo: "Perguntas de quem compara os dois" }] : []),
    ...(outras.length || noComparador ? [{ id: "outras-comparacoes", titulo: "Outras comparações" }] : []),
    ...(comLoja.length ? [{ id: "onde-comprar", titulo: "Onde comprar cada um" }] : []),
    { id: "fontes", titulo: "De onde vieram os dados" },
  ];

  return (
    <article className="mx-auto max-w-[var(--largura-prosa)] px-5 py-12">
      <JsonLd
        data={schemaComparativo(c, [
          c.imagem?.src,
          ...c.concorrentes.map((p) => (p.imagem ?? fotoDaBase([p.lojas], [p.nome]))?.src),
        ])}
      />
      {c.perguntas?.length ? <JsonLd data={schemaPerguntas(c.perguntas)} /> : null}
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Comparativos", url: "/comparativos" },
          { nome: c.titulo, url: `/comparativos/${c.slug}` },
        ])}
      />
      <header>
        <Divulgacao atualizadoEm={dataLegivel(c.atualizadoEm)} />
        <h1 className="mt-3 font-titulo text-3xl leading-[1.12] tracking-tight sm:text-4xl">
          {c.titulo}
        </h1>
        <p className="mt-4 max-w-[62ch] text-lg text-tinta-suave">
          {c.subtitulo}
        </p>

        {/* Os dois produtos antes do texto: é o que faz a página se ler como
            comparação. A foto vem da base — nenhum comparativo declara imagem
            por concorrente —, pelo mesmo casamento que a imagem de
            compartilhamento já usava aqui. */}
        <FrenteAFrente
          concorrentes={c.concorrentes}
          fotos={c.concorrentes.map(
            (p) => p.imagem ?? fotoDaBase([p.lojas], [p.nome]),
          )}
          fichas={c.concorrentes.map((p) => produtoDaBase([p.lojas], [p.nome]))}
        />

      </header>

      <section id="quem-ganha" className="mb-8 mt-8 scroll-mt-24 border-y border-linha py-6">
        <h2 className="font-titulo text-xl">Quem ganha, e para quem</h2>
        <dl className="mt-4 space-y-4">
          {c.vencedores.map((v) => (
            <div key={v.perfil}>
              <dt className="font-medium">
                {v.perfil}: {v.produto}
              </dt>
              {/* O `porque` traz **negrito** em 82 dos 136 comparativos, e até
                  05/12/2026 saía com os asteriscos na tela. */}
              <dd
                className="max-w-[62ch] text-tinta-suave"
                dangerouslySetInnerHTML={{ __html: negrito(v.porque) }}
              />
            </div>
          ))}
        </dl>
      </section>

      {/*
        Botão de loja logo abaixo do veredito, desde 05/12/2026.

        Histórico: até 23/11/2026 o único bloco de compra ficava no fechamento;
        naquele dia entrou um depois da "Resposta rápida" (o painel da Amazon
        tinha zerado de 19 a 23/11). Em 05/12, comparando com o Versus, a
        medida mostrou esse bloco a 2.700 px do topo, três telas abaixo, com o
        veredito a 900. Subiu para cá: "Quem ganha, e para quem" é a entrega de
        valor, e o botão vem logo depois dela.

        Blocos de CTA da página: este, a barra fixa do celular e o fechamento.
        Três, no teto.
      */}
      {comLoja.length > 0 && (
        <aside className="my-8 rounded-xl border border-linha bg-realce px-5 py-4">
          <p className="text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-tinta-suave">
            Já decidiu? Onde comprar
          </p>
          <div className="mt-1 grid gap-x-5 sm:grid-cols-2">
            {comLoja.map((p) => (
              <div key={p.nome} className="[&>div]:!my-3 [&>div>div]:!flex-col">
                <p className="mt-3 font-medium leading-snug">{p.nome}</p>
                <LojaCta lojas={p.lojas} produto={p.nome} posicao="topo" divulgacao={false} />
              </div>
            ))}
          </div>
          <DivulgacaoComissao plural={comLoja.length > 1} />
        </aside>
      )}

      {/* Largura limitada de propósito: a arte é retrato 4:5, feita para
          rede social, e em tamanho cheio empurraria a tabela para fora da
          primeira tela — que é o que o leitor veio ler. */}
      {c.imagem && (
        <figure className="my-8">
          <Foto
            src={c.imagem.src}
            alt={c.imagem.alt}
            tamanhos="(max-width: 400px) 92vw, 352px"
            className="mx-auto w-full max-w-[22rem] rounded-xl border border-linha"
          />
          <figcaption className="mt-2 text-center text-[0.75rem] text-tinta-suave">
            {c.imagem.credito}
          </figcaption>
        </figure>
      )}

      <IndiceSecoes rotulo="Neste comparativo" secoes={secoes} />

      <TabelaComparativa produtos={c.concorrentes} linhas={c.linhas} />

      {resposta && <div className="prosa">{resposta}</div>}

      <div className="prosa">{content}</div>

      <Lacunas itens={c.lacunas} />

      <Perguntas
        itens={c.perguntas}
        titulo="Perguntas de quem compara os dois"
        intro="As dúvidas mais comuns de quem está entre os dois modelos, respondidas com os números das fichas oficiais. Quando a ficha não informa, a resposta diz."
      />

      <LevaAFicha produtos={fichas} />

      {(outras.length > 0 || noComparador) && (
        <div id="outras-comparacoes" className="scroll-mt-24">
          <ComparativosRelacionados
            itens={outras}
            titulo={comOsMesmos.length ? "Outras comparações com estes modelos" : "Outros comparativos da categoria"}
            intro={
              comOsMesmos.length
                ? "Se um dos dois saiu da sua lista, o outro já foi posto frente a frente com estes."
                : undefined
            }
            limite={comOsMesmos.length ? 8 : 5}
          />
          {noComparador && (
            <p className="-mt-4 mb-10 max-w-[62ch] text-[0.95rem]">
              Quer pôr um terceiro modelo na mesa?{" "}
              <Link href={noComparador} className="underline decoration-linha underline-offset-4 hover:decoration-acao">
                Abrir o comparador com estes dois já marcados
              </Link>{" "}
              e acrescentar até mais dois da categoria.
            </p>
          )}
        </div>
      )}

      {c.concorrentes.map((p, i) => (
        <div key={p.nome} id={i === 0 ? "onde-comprar" : undefined} className="scroll-mt-24">
          <h2 className="mt-10 font-titulo text-xl">{p.nome}</h2>
          <p className="mt-1 max-w-[62ch] text-tinta-suave">{p.linhaResumo}</p>
          <LojaCta lojas={p.lojas} produto={p.nome} posicao="fechamento" />
        </div>
      ))}

      <Fontes itens={c.fontes} />

      <BarraCompra itens={c.concorrentes.map((p) => ({ nome: p.nome, lojas: p.lojas }))} />
    </article>
  );
}
