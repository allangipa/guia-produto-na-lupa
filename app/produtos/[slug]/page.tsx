import type { Metadata } from "next";
import { descricaoProduto } from "@/lib/descricao-produto";
import Link from "next/link";
import { LevaAoSimulador } from "@/components/leva-ao-simulador";
import { notFound } from "next/navigation";
import { removidos, removido, destinoDe } from "@/lib/removidos";
import {
  produto as buscarProduto,
  todosOsProdutos,
  produtosDaCategoria,
  camposDa,
  transparencia,
  faixaTransparencia,
  destaquesDa,
  iconeDo,
  valorLegivel,
} from "@/lib/produtos";
import { aindaNaoSaiu } from "@/lib/specs";
import { ogImagem, tituloSeo } from "@/lib/site";
import { tituloProduto } from "@/lib/titulo-produto";
import { recortesDaCategoria } from "@/lib/recortes";
import { categoria as buscarCategoria } from "@/lib/categorias";
import {
  conteudoDoProduto,
  conteudoDaCategoria,
  dataLegivel,
} from "@/lib/conteudo";
import { FichaSpecs, NotaTransparencia } from "@/components/ficha-specs";
import { Divergencias } from "@/components/divergencias";
import { Relatos } from "@/components/relatos";
import { MidiaProduto } from "@/components/midia-produto";
import { GaleriaProduto } from "@/components/galeria-produto";
import { CardProduto } from "@/components/card-produto";
import { ComparadoCom } from "@/components/comparado-com";
import { Silhueta } from "@/components/silhueta";
import { Fontes } from "@/components/fontes";
import { LojaCta } from "@/components/loja-cta";
import { BarraCompra } from "@/components/barra-compra";
import { IndiceSecoes } from "@/components/indice-secoes";
import { Divulgacao } from "@/components/divulgacao";
import { Icone } from "@/components/icones";
import { PrecoAmazon } from "@/components/preco-amazon";
import { JsonLd, schemaBreadcrumb, schemaProduto, schemaPerguntas } from "@/lib/schema";
import { Perguntas } from "@/components/perguntas";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  // Os removidos entram junto: a rota precisa existir para servir o
  // redirecionamento no endereço antigo. Ver lib/removidos.ts.
  return [
    ...todosOsProdutos().map((p) => ({ slug: p.slug })),
    ...removidos.map((r) => ({ slug: r.slug })),
  ];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = buscarProduto(slug);
  if (!p) {
    const r = removido(slug);
    if (!r) return {};
    const destino = destinoDe(r);
    return {
      title: `${r.nome} saiu do Guia Produto na Lupa`,
      description: `Esta ficha saiu do ar. Veja ${destino.nome}.`,
      alternates: { canonical: destino.url },
      robots: { index: false, follow: true },
    };
  }
  return {
    // "Nome: ficha tecnica, <termos da categoria>", ate 60 caracteres; ver
    // lib/titulo-produto.ts. Nome comprido demais fica so o nome, que e o que
    // a pessoa digitou na busca.
    // `tituloBusca`/`descricaoBusca` escritos à mão vencem a regra (15/12/2026).
    title: tituloSeo(p.tituloBusca ?? tituloProduto(p.nome, p.categoria)),
    // Números da ficha na frente, depois a entrega (lib/descricao-produto.ts,
    // 18/10/2026). O resumo crítico continua no topo da página e no og.
    description: p.descricaoBusca ?? descricaoProduto(p),
    alternates: { canonical: `/produtos/${p.slug}` },
    openGraph: {
      title: tituloProduto(p.nome, p.categoria),
      description: p.resumo,
      ...ogImagem(p.imagem),
    },
  };
}

/**
 * Página de produto no formato de loja: mídia à esquerda, o essencial à
 * direita (marca, nome, badge de transparência, seis números com ícone, loja),
 * e só depois o aprofundamento — tamanho real, o que falta, ficha completa,
 * fontes. Quem chega decidido resolve acima da dobra; quem quer conferir
 * desce.
 */
export default async function PaginaProduto({ params }: Params) {
  const { slug } = await params;
  const p = buscarProduto(slug);
  if (!p) {
    const r = removido(slug);
    if (!r) notFound();
    const destino = destinoDe(r);
    return (
      <div className="mx-auto max-w-[var(--largura-prosa)] px-5 py-16">
        {/* Redirecionamento em site estático: sem servidor para responder 301,
            o que sobra é o meta refresh de zero segundo com o canonical
            apontando para o destino. O Google trata como redirecionamento. */}
        <meta httpEquiv="refresh" content={`0; url=${destino.url}`} />
        <h1 className="font-titulo text-2xl leading-snug">
          A ficha do {r.nome} saiu do ar
        </h1>
        <p className="mt-4 max-w-[62ch] text-tinta-suave">
          Este produto deixou de ser vendido nas lojas que o site acompanha, e a
          ficha dele saiu da base em 26 de setembro de 2026. Em vez de manter uma
          página que manda o leitor para lugar nenhum, o endereço passou a levar
          para onde a pergunta continua respondida.
        </p>
        <p className="mt-6">
          <Link
            href={destino.url}
            className="botao botao-primario"
          >
            Ir para {destino.nome}
          </Link>
        </p>
      </div>
    );
  }

  const campos = camposDa(p.categoria);
  const cat = buscarCategoria(p.categoria);
  const t = transparencia(p, campos);
  const faixa = faixaTransparencia(t.nota);

  // Seis números para o topo: os destaques da categoria primeiro, depois os
  // campos que o fabricante publicou, na ordem da ficha.
  const destaques = destaquesDa(p.categoria);
  // O filtro de naoSeAplica vale para a lista inteira, destaques incluídos.
  // Antes ele só alcançava a segunda metade, e um campo que não cabe no
  // produto subia para a faixa do topo se por acaso fosse destaque da
  // categoria — a cafeteira de dose única anunciava "material da jarra: não
  // informa" entre os seis números principais, sem ter jarra.
  const essenciais = [
    ...destaques,
    ...campos
      .filter(
        (c) =>
          !destaques.includes(c.chave) &&
          c.contaTransparencia &&
          p.specs[c.chave] !== null &&
          p.specs[c.chave] !== undefined,
      )
      .map((c) => c.chave),
  ]
    .filter((chave) => !p.naoSeAplica?.includes(chave))
    .slice(0, 6)
    .map((chave) => campos.find((c) => c.chave === chave))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  // Relacionados = a mesma categoria, que é a única vizinhança em que a
  // comparação deste site funciona: mesmos campos, mesma régua. A marca do
  // produto aberto vem primeiro, porque "outro modelo da mesma marca" é a
  // dúvida mais frequente de quem está numa ficha; o resto entra na ordem do
  // arquivo. Cinco cabem numa fileira sem virar vitrine.
  const daCategoria = produtosDaCategoria(p.categoria).filter(
    (o) => o.slug !== p.slug,
  );
  // A ficha era um beco sem saida: nem o leitor nem o buscador descobriam,
  // daqui, que existe um comparativo deste mesmo produto.
  const citam = conteudoDoProduto(p.lojas, p.nome);
  const nCitam = citam.reviews.length + citam.comparativos.length + citam.guias.length;

  // As peças da MESMA CATEGORIA que não citam este produto.
  //
  // `conteudoDoProduto` só acha o que cita a ficha — escolha de guia,
  // concorrente de comparativo, sujeito de análise. Medido em 26/09/2026: dois
  // em cada três produtos não são escolha de ninguém, e a ficha deles não
  // levava a peça editorial nenhuma. Só 34% linkavam para o guia da categoria
  // e 4% para uma análise.
  //
  // O rótulo do bloco diz a verdade: estas páginas são sobre a mesma
  // categoria, e não sobre este produto. Prometer o contrário seria o tipo de
  // link que o leitor clica uma vez e não clica de novo.
  const jaCitadas = new Set([
    ...citam.guias.map((g) => `g:${g.slug}`),
    ...citam.comparativos.map((c) => `c:${c.slug}`),
    ...citam.reviews.map((r) => `r:${r.slug}`),
  ]);
  const pecasDaCategoria = conteudoDaCategoria(p.categoria);
  const deLeitura = [
    // O guia primeiro: é a página que responde "qual eu compro", que é a
    // pergunta de quem chegou numa ficha pelo nome do modelo.
    ...pecasDaCategoria.guias
      .filter((g) => !jaCitadas.has(`g:${g.slug}`))
      .map((g) => ({ tipo: "Guia", href: `/guias/${g.slug}`, titulo: g.titulo, sub: g.subtitulo })),
    ...pecasDaCategoria.comparativos
      .filter((c) => !jaCitadas.has(`c:${c.slug}`))
      .map((c) => ({ tipo: "Comparativo", href: `/comparativos/${c.slug}`, titulo: c.titulo, sub: c.subtitulo })),
    ...pecasDaCategoria.reviews
      .filter((r) => !jaCitadas.has(`r:${r.slug}`))
      .map((r) => ({ tipo: "Análise", href: `/reviews/${r.slug}`, titulo: r.titulo, sub: r.subtitulo })),
  ].slice(0, 4);

  const relacionados = [
    ...daCategoria.filter((o) => o.marca === p.marca),
    ...daCategoria.filter((o) => o.marca !== p.marca),
  ].slice(0, 5);

  // "Parecido" aqui tem definição, e ela fica escrita na tela: o campo que
  // encabeça a categoria — tela no celular, capacidade útil na airfryer — e os
  // três vizinhos mais próximos nele. Sem preço na base, ordenar por preço não
  // é opção; e ordenar por marca ou por ordem de arquivo não torna nada
  // parecido. Quem não publica o campo fica de fora da vizinhança, porque não
  // há como medir a distância.
  // Percorre os destaques até achar um que este produto publique: a Philco não
  // diz a capacidade útil da airfryer — que é justamente a lacuna da categoria
  // — e nem por isso ela deve cair na vizinhança genérica.
  const campoEixo = destaquesDa(p.categoria)
    .map((chave) => campos.find((c) => c.chave === chave && c.tipo === "numero"))
    .find((c) => c && typeof p.specs[c.chave] === "number");
  const meu = campoEixo ? p.specs[campoEixo.chave] : null;

  let concorrentes: typeof daCategoria;
  let criterio: string;
  if (campoEixo && typeof meu === "number") {
    concorrentes = daCategoria
      .filter((o) => typeof o.specs[campoEixo.chave] === "number")
      .sort(
        (a, b) =>
          Math.abs((a.specs[campoEixo.chave] as number) - meu) -
          Math.abs((b.specs[campoEixo.chave] as number) - meu),
      )
      .slice(0, 3);
    criterio = `Os três da categoria mais próximos em ${campoEixo.rotulo.toLowerCase()}.`;
  } else {
    concorrentes = relacionados.filter((o) => o.marca !== p.marca).slice(0, 3);
    criterio = "Três da mesma categoria, de outras marcas.";
  }

  // As linhas são os destaques da categoria mais os campos que contam para a
  // transparência, na ordem do esquema. Oito cabem sem virar ficha técnica —
  // a ficha inteira já está logo abaixo.
  const linhasComparativo = [
    ...destaquesDa(p.categoria),
    ...campos.filter((c) => c.contaTransparencia).map((c) => c.chave),
  ]
    .filter((chave, i, todas) => todas.indexOf(chave) === i)
    .map((chave) => campos.find((c) => c.chave === chave))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .filter((c) => !p.naoSeAplica?.includes(c.chave))
    .slice(0, 8);

  return (
    <article className="mx-auto max-w-[var(--largura-ferramenta)] px-5 py-6">
      <JsonLd data={schemaProduto(p)} />
      {p.perguntas?.length ? <JsonLd data={schemaPerguntas(p.perguntas)} /> : null}
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          ...(cat ? [{ nome: cat.nome, url: `/categorias/${cat.slug}` }] : []),
          { nome: p.nome, url: `/produtos/${p.slug}` },
        ])}
      />

      <nav aria-label="Você está em" className="text-[0.8rem] text-tinta-suave">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-tinta">Início</Link></li>
          {cat && (
            <>
              <li aria-hidden>›</li>
              <li><Link href={`/categorias/${cat.slug}`} className="hover:text-tinta">{cat.nome}</Link></li>
            </>
          )}
          <li aria-hidden>›</li>
          <li className="text-tinta">{p.nome}</li>
        </ol>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start">
        <div className="painel overflow-hidden">
          {/* Galeria só quando existe mais de uma foto oficial. Sem isso, o
              MidiaProduto continua respondendo por foto única, imagem
              licenciada da Amazon e silhueta — os três casos que ele já trata. */}
          {p.imagem && p.galeria?.length ? (
            <GaleriaProduto fotos={[p.imagem, ...p.galeria]} nome={p.nome} />
          ) : (
            <MidiaProduto produto={p} prioridade razao="aspect-[4/3]" tamanhos="(max-width: 640px) 89vw, 333px" />
          )}
          {/* A legenda só pode prometer silhueta quando existe silhueta.
              Sem `dimensoesMm` o MidiaProduto desenha o ícone da categoria
              e escreve "dimensões não publicadas" — e a legenda antiga
              vinha logo abaixo dizendo "silhueta em escala real, desenhada
              a partir das dimensões oficiais". As duas frases se
              contradiziam na mesma moldura.
              Aparecia em toda ficha sem foto, e em áudio aparecia sempre,
              porque o esquema da categoria nem tem campo de dimensão. */}
          {!p.imagem && !p.amazon?.imagens?.grande && (
            <p className="border-t border-linha px-4 py-2.5 text-[0.78rem] text-tinta-suave">
              {p.specs.dimensoesMm
                ? "Silhueta em escala real, desenhada a partir das dimensões oficiais. Sem foto licenciada até a API da loja liberar."
                : p.divergencias?.some((d) => d.campo === "dimensoesMm")
                  ? // Campo vazio porque as fontes não fecham, não porque
                    // ninguém publicou. Dizer "não publica as dimensões" aqui
                    // contradiria a seção logo abaixo, que mostra a medida
                    // publicada e explica por que ela não foi adotada.
                    "Sem foto licenciada até a API da loja liberar, e sem silhueta: a medida publicada não fecha, e a ficha prefere o campo vazio a um número errado. O caso está logo abaixo."
                  : "Sem foto licenciada até a API da loja liberar, e sem silhueta: o fabricante não publica as dimensões."}
            </p>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="pastilha">{p.marca}</span>
            <span className="dados text-[0.78rem] text-tinta-suave">modelo {p.modelo}</span>
          </div>
          <h1 className="mt-3 titulo-ui text-[1.7rem] leading-[1.15] sm:text-[2.1rem]">
            {p.nome}
          </h1>
          <div className="mt-2">
            <Divulgacao atualizadoEm={dataLegivel(p.atualizadoEm)} />
          </div>
          <p className="mt-4 max-w-[58ch] text-[1rem] text-tinta-suave">{p.resumo}</p>

          {/* O aviso fica aqui, e não só no bloco de loja, porque produto que
              ainda não saiu às vezes nem tem link de loja — o iPhone Duo não
              tem. Sem isto, a página inteira leria como a de um produto à
              venda e a data de lançamento só apareceria no meio do resumo. */}
          {aindaNaoSaiu(p) && (
            <p className="mt-5 max-w-[58ch] border-l-[3px] border-acao bg-realce px-4 py-3 text-[0.9rem]">
              Ainda não chegou às lojas. O fabricante marca{" "}
              <strong className="dados">{dataLegivel(p.nasLojasEm!)}</strong>. A
              ficha abaixo é a que a {p.marca} publicou no anúncio — nada aqui
              vem de uso, e o que a marca não declarou continua contando como
              omissão.
            </p>
          )}

          <a
            href="#transparencia"
            className={`${faixa.classe} mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.85rem] font-semibold`}
          >
            <span className="dados">{t.nota}%</span> da ficha publicada
            <span className="font-normal opacity-80">· {faixa.rotulo}</span>
          </a>

          {/* `auto-rows-fr` iguala a altura de todas as fileiras. Sem ele, um
              valor comprido — "1920 × 1080 (Full HD)" quebra em três linhas num
              card estreito — esticava só a fileira dele, e os seis quadros
              apareciam em dois tamanhos. Igualar é melhor do que cortar o
              valor: o número inteiro é o que a ficha existe para mostrar. */}
          <ul className="mt-5 grid auto-rows-fr grid-cols-2 gap-2.5 sm:grid-cols-3">
            {essenciais.map((campo) => {
              const valor = p.specs[campo.chave];
              const ausente = valor === null || valor === undefined;
              return (
                <li key={campo.chave} className="rounded-xl border border-linha bg-papel p-3">
                  <div className="flex items-center gap-1.5 text-[0.72rem] text-tinta-suave">
                    <Icone nome={iconeDo(campo.chave)} className={`h-3.5 w-3.5 ${ausente ? "text-ausente" : "text-acao"}`} />
                    <span className="truncate">{campo.rotulo}</span>
                  </div>
                  <div className={`dados mt-1 text-[0.98rem] ${ausente ? "text-ausente" : "font-semibold"}`}>
                    {valorLegivel(valor, campo)}
                  </div>
                </li>
              );
            })}
          </ul>

          <PrecoAmazon dados={p.amazon} />

          {/* Sem `nasLojasEm` aqui: o aviso já está acima, no topo da ficha.
              A prop existe para guias e comparativos, onde o botão aparece
              longe de qualquer cabeçalho de produto. */}
          <LojaCta lojas={p.lojas} produto={p.nome} posicao="veredito" />

          {cat && (
            <div className="mt-2 flex flex-wrap gap-2">
              <Link href={`/comparar/${cat.slug}?p=${p.slug}`} className="pilula">
                <Icone nome="comparar" className="h-3.5 w-3.5" />
                Comparar com outro
              </Link>
              <Link href={`/categorias/${cat.slug}`} className="pilula">
                Todos de {cat.nome.toLowerCase()}
                <Icone nome="seta" className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Índice da ficha, desde 05/12/2026: a ficha é a página mais numerosa
          do site e era a única peça longa sem índice. Cada linha só entra
          quando a seção existe nesta ficha. */}
      <IndiceSecoes
        rotulo="Nesta ficha"
        secoes={[
          { id: "transparencia", titulo: "Quanto da ficha o fabricante publica" },
          ...(p.divergencias?.length ? [{ id: "divergencias", titulo: "Onde as fontes não batem" }] : []),
          ...(concorrentes.length && linhasComparativo.length
            ? [{ id: "comparado", titulo: "Comparado com parecidos" }]
            : []),
          { id: "ficha", titulo: "Ficha técnica completa" },
          ...(p.relatos?.length ? [{ id: "relatos", titulo: "O que os compradores relatam" }] : []),
          ...(p.perguntas?.length ? [{ id: "perguntas", titulo: "Dúvidas de quem vai comprar" }] : []),
          { id: "fontes", titulo: "De onde vieram os dados" },
          ...(nCitam > 0 ? [{ id: "onde-aparece", titulo: "Onde este produto aparece" }] : []),
          ...(relacionados.length > 0 && cat ? [{ id: "mais-fichas", titulo: `Mais fichas em ${cat.nome}` }] : []),
        ]}
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {!p.imagem && p.specs.dimensoesMm ? (
          <section className="painel p-6">
            <h2 className="titulo-ui text-lg">Tamanho real</h2>
            <p className="mt-1 max-w-[46ch] text-[0.88rem] text-tinta-suave">
              Na escala das dimensões oficiais, contra o contorno de um cartão de
              crédito.
            </p>
            <div className="mt-5">
              <Silhueta dimensoes={p.specs.dimensoesMm as string} className="max-w-[20rem]" />
            </div>
          </section>
        ) : null}
        <section id="transparencia" className="painel scroll-mt-24 p-6">
          <NotaTransparencia produto={p} campos={campos} />
        </section>
      </div>

      <LevaAoSimulador categoria={p.categoria} />

      {p.divergencias?.length ? (
        <Divergencias itens={p.divergencias} campos={campos} fontes={p.fontes} specs={p.specs} />
      ) : null}

      <ComparadoCom
        produto={p}
        concorrentes={concorrentes}
        campos={campos}
        linhas={linhasComparativo}
        criterio={criterio}
      />

      <section id="ficha" className="painel mt-8 scroll-mt-24 p-6">
        <h2 className="titulo-ui text-xl">Ficha técnica completa</h2>
        <p className="mt-1 text-[0.88rem] text-tinta-suave">
          Tudo que a fonte publica, e em cinza tudo que ela não publica.
        </p>
        <FichaSpecs produto={p} campos={campos} />
      </section>

      {p.relatos?.length ? (
        <section className="painel mt-8 p-6">
          <Relatos itens={p.relatos} />
        </section>
      ) : null}

      {p.perguntas?.length ? (
        <div className="painel mt-8 px-6 [&>section]:!my-6">
          <Perguntas
            itens={p.perguntas}
            titulo={`Dúvidas de quem vai comprar ${p.nome}`}
            intro={
              p.perguntasDaBusca
                ? "São as perguntas que mais trazem gente do Google a esta ficha. As respostas saem só do que o fabricante declara, com a fonte listada abaixo."
                : p.perguntasDaFicha
                ? "São as dúvidas básicas de quem compara este produto. As respostas saem só do que o fabricante declara, com a fonte listada abaixo."
                : "São as dúvidas que mais se repetem entre compradores nas lojas. As respostas saem só do que o fabricante declara, com a fonte listada abaixo."
            }
          />
        </div>
      ) : null}

      <section className="painel mt-8 p-6">
        <Fontes itens={p.fontes} />
      </section>

      {/* As listas em que esta ficha entra, desde 05/12/2026: até aqui as 20
          listas só recebiam link da página de categoria e do índice. */}
      {(() => {
        const listas = recortesDaCategoria(p.categoria).filter((r) => r.filtro(p));
        return listas.length ? (
          <nav aria-label="Listas com esta ficha" className="mt-8 flex flex-wrap items-center gap-2 text-[0.88rem]">
            <span className="text-tinta-suave">Esta ficha está nas listas:</span>
            {listas.map((r) => (
              <Link key={r.slug} href={`/listas/${r.slug}`} className="pilula max-w-full !whitespace-normal !rounded-2xl leading-snug">
                {r.titulo}
              </Link>
            ))}
          </nav>
        ) : null;
      })()}

      {nCitam > 0 && (
        <section id="onde-aparece" className="mt-12 scroll-mt-24">
          <h2 className="titulo-ui text-xl">Onde este produto aparece</h2>
          <p className="mt-1 max-w-[62ch] text-[0.9rem] text-tinta-suave">
            As páginas em que esta ficha foi usada para comparar, analisar ou
            recomendar — com o critério escrito e as fontes listadas.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ...citam.comparativos.map((c) => ({
                tipo: "Comparativo",
                href: `/comparativos/${c.slug}`,
                titulo: c.titulo,
                sub: c.subtitulo,
              })),
              ...citam.reviews.map((r) => ({
                tipo: "Análise",
                href: `/reviews/${r.slug}`,
                titulo: r.titulo,
                sub: r.subtitulo,
              })),
              ...citam.guias.map((g) => ({
                tipo: "Guia",
                href: `/guias/${g.slug}`,
                titulo: g.titulo,
                sub: g.subtitulo,
              })),
            ].map((i) => (
              <li key={i.href}>
                <Link
                  href={i.href}
                  className="painel block h-full p-5 transition hover:border-acao"
                >
                  <span className="pastilha">{i.tipo}</span>
                  <span className="mt-2.5 block font-titulo text-[1.05rem] leading-snug">
                    {i.titulo}
                  </span>
                  <span className="mt-1.5 block text-[0.85rem] leading-relaxed text-tinta-suave">
                    {i.sub}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {deLeitura.length > 0 && cat && (
        <section className="mt-12">
          <h2 className="titulo-ui text-xl">Para escolher {cat.nome.toLowerCase()}</h2>
          <p className="mt-1 max-w-[62ch] text-[0.9rem] text-tinta-suave">
            Estas páginas não são sobre este modelo — são sobre a categoria
            dele, com o critério escrito e as fontes listadas.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {deLeitura.map((i) => (
              <li key={i.href}>
                <Link
                  href={i.href}
                  className="painel block h-full p-5 transition hover:border-acao"
                >
                  <span className="pastilha">{i.tipo}</span>
                  <span className="mt-2.5 block font-titulo text-[1.05rem] leading-snug">
                    {i.titulo}
                  </span>
                  <span className="mt-1.5 block text-[0.85rem] leading-relaxed text-tinta-suave">
                    {i.sub}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {relacionados.length > 0 && cat && (
        <section id="mais-fichas" className="mt-12 scroll-mt-24">
          {/* "Outros áudio com ficha aberta" não existe em português. O nome da
              categoria entra como nome próprio, depois de uma preposição, e aí
              serve para as oito sem concordância a resolver. */}
          <h2 className="titulo-ui text-xl">Mais fichas em {cat.nome}</h2>
          <p className="mt-1 max-w-[62ch] text-[0.9rem] text-tinta-suave">
            Mesma categoria, mesmos campos, mesma régua de transparência — é
            isso que torna a comparação possível. A porcentagem mede quanto o
            fabricante publica, não quanto o produto é bom.
          </p>
          <ul className="rolo mt-5 grid auto-cols-[14.5rem] grid-flow-col gap-3.5 overflow-x-auto pb-3 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 lg:grid-cols-5">
            {relacionados.map((r) => (
              <li key={r.slug}>
                <CardProduto produto={r} campos={camposDa(r.categoria)} />
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/comparar/${cat.slug}?p=${p.slug}`} className="pilula">
              <Icone nome="comparar" className="h-3.5 w-3.5" />
              Comparar com um destes
            </Link>
            <Link href={`/categorias/${cat.slug}`} className="pilula">
              Ver a categoria inteira
            </Link>
          </div>
        </section>
      )}

      <BarraCompra itens={[{ nome: p.nome, lojas: p.lojas }]} />
    </article>
  );
}
