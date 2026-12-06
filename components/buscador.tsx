"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Campo, Produto } from "@/lib/specs";
import { transparencia, valorLegivel, destaquesDa } from "@/lib/specs";
import { CardProduto } from "@/components/card-produto";
import { DivulgacaoComissao, registrarClique } from "@/components/loja-cta";
import { lojasDe, linkDaLoja, rotuloCompra } from "@/lib/site";

/**
 * O buscador da categoria.
 *
 * Roda inteiro no navegador, sobre o JSON que o build embute na página: é o que
 * permite filtrar e ordenar num site estático, sem servidor e sem banco.
 *
 * Os controles não são escritos à mão por categoria — saem de `campos`. Um campo
 * com `filtro: "faixa"` vira um input de mínimo (ou de máximo, quando menor é
 * melhor); um campo com `melhor` entra na ordenação. Abrir a categoria de
 * monitores depois é só declarar os campos dela.
 *
 * Duas visões desde 05/12/2026: cartões (a de sempre) e tabela. A tabela veio
 * da comparação com o RTINGS ("Results Table"): uma linha por produto, o
 * leitor escolhe as colunas entre os campos da categoria e ordena tocando no
 * título da coluna. É a mesma lista filtrada — os filtros valem para as duas.
 * A tabela não tem botão de loja: é ferramenta de leitura, e o nome leva à
 * ficha, onde o botão está.
 */

const LIMITE_COMPARACAO = 4;
/** Coluna "quanto da ficha o fabricante publica", que não é um campo. */
const COLUNA_FICHA = "__ficha";
/** Quantas colunas a tabela abre mostrando, antes de o leitor escolher. */
const COLUNAS_INICIAIS = 5;

type Filtros = {
  marcas: string[];
  faixas: Record<string, number | null>;
  booleanos: Record<string, boolean>;
  soFichaCompleta: boolean;
};

export function Buscador({
  produtos,
  campos,
  categoria,
}: {
  produtos: Produto[];
  campos: Campo[];
  categoria: string;
}) {
  const marcas = useMemo(
    () => [...new Set(produtos.map((p) => p.marca))].sort(),
    [produtos],
  );
  const camposFaixa = useMemo(
    () => campos.filter((c) => c.filtro === "faixa"),
    [campos],
  );
  const camposBooleanos = useMemo(
    () => campos.filter((c) => c.filtro === "booleano"),
    [campos],
  );
  const camposOrdenaveis = useMemo(
    () => campos.filter((c) => c.melhor),
    [campos],
  );

  const [filtros, setFiltros] = useState<Filtros>({
    marcas: [],
    faixas: {},
    booleanos: {},
    soFichaCompleta: false,
  });
  const [ordem, setOrdem] = useState<string>("");
  const [selecionados, setSelecionados] = useState<string[]>([]);
  // Abaixo de `lg` o painel de filtros abre fechado: empilhado e aberto, ele
  // punha o primeiro produto a 1.144 px do topo (medido em 17/11/2026), e os
  // concorrentes mostram produto na primeira tela. No desktop o trilho lateral
  // continua sempre aberto.
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const [visao, setVisao] = useState<"cartoes" | "tabela">("cartoes");
  // Colunas de saída: os destaques da categoria (os mesmos três do card) e,
  // para completar, os primeiros campos que têm "melhor" declarado.
  const [colunas, setColunas] = useState<string[]>(() => {
    const destaques = destaquesDa(categoria).filter((ch) => campos.some((c) => c.chave === ch));
    const resto = campos.filter((c) => c.melhor && !destaques.includes(c.chave)).map((c) => c.chave);
    return [...destaques, ...resto].slice(0, COLUNAS_INICIAIS);
  });
  const [ordemTabela, setOrdemTabela] = useState<{ chave: string; dir: 1 | -1 } | null>(null);

  const resultado = useMemo(() => {
    let lista = produtos.filter((p) => {
      if (filtros.marcas.length && !filtros.marcas.includes(p.marca))
        return false;

      for (const campo of camposFaixa) {
        const limite = filtros.faixas[campo.chave];
        if (limite === null || limite === undefined) continue;
        const valor = p.specs[campo.chave];
        // Produto que não informa o dado sai do resultado quando esse dado
        // vira critério: não dá para afirmar que ele atende o filtro.
        if (typeof valor !== "number") return false;
        if (campo.melhor === "menor" ? valor > limite : valor < limite)
          return false;
      }

      for (const campo of camposBooleanos) {
        if (!filtros.booleanos[campo.chave]) continue;
        if (p.specs[campo.chave] !== true) return false;
      }

      if (filtros.soFichaCompleta) {
        const t = transparencia(p, campos);
        if (t.ausentes.length) return false;
      }

      return true;
    });

    if (ordem) {
      const campo = campos.find((c) => c.chave === ordem);
      if (campo) {
        lista = [...lista].sort((a, b) => {
          const va = a.specs[campo.chave];
          const vb = b.specs[campo.chave];
          // Quem não informa vai para o fim da lista, sempre.
          if (typeof va !== "number") return 1;
          if (typeof vb !== "number") return -1;
          return campo.melhor === "menor" ? va - vb : vb - va;
        });
      }
    }

    return lista;
  }, [produtos, filtros, ordem, campos, camposFaixa, camposBooleanos]);

  // A tabela ordena pela coluna tocada; sem coluna tocada, segue a ordem dos
  // cartões. Quem não informa o dado vai para o fim nos dois sentidos.
  const linhasTabela = useMemo(() => {
    if (!ordemTabela) return resultado;
    const { chave, dir } = ordemTabela;
    const valorDe = (p: Produto) =>
      chave === COLUNA_FICHA ? transparencia(p, campos).nota : p.specs[chave];
    return [...resultado].sort((a, b) => {
      const va = valorDe(a);
      const vb = valorDe(b);
      const semA = va === null || va === undefined;
      const semB = vb === null || vb === undefined;
      if (semA || semB) return semA === semB ? 0 : semA ? 1 : -1;
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
      return String(va).localeCompare(String(vb), "pt-BR", { numeric: true }) * dir;
    });
  }, [resultado, ordemTabela, campos]);

  function ordenarPor(chave: string) {
    setOrdemTabela((o) => {
      if (o?.chave === chave) return { chave, dir: o.dir === 1 ? -1 : 1 };
      // Primeiro toque traz o melhor para cima, quando o campo diz o que é
      // melhor; nos demais, ordem crescente.
      const campo = campos.find((c) => c.chave === chave);
      const melhorMaior = chave === COLUNA_FICHA || campo?.melhor === "maior";
      return { chave, dir: melhorMaior ? -1 : 1 };
    });
  }

  function alternarColuna(chave: string) {
    setColunas((c) => (c.includes(chave) ? c.filter((x) => x !== chave) : [...c, chave]));
  }

  const camposDaTabela = campos.filter((c) => colunas.includes(c.chave));
  const gruposDeCampos = useMemo(() => {
    const mapa = new Map<string, Campo[]>();
    for (const c of campos) mapa.set(c.grupo, [...(mapa.get(c.grupo) ?? []), c]);
    return [...mapa.entries()];
  }, [campos]);

  const botaoVisao = (ativo: boolean) =>
    `px-3 py-1.5 text-[0.82rem] transition-colors ${
      ativo ? "bg-tinta text-papel" : "text-tinta-suave hover:text-tinta"
    }`;

  const cabecalho = (chave: string, rotulo: string, unidade?: string) => {
    const ativa = ordemTabela?.chave === chave;
    return (
      <th
        key={chave}
        scope="col"
        aria-sort={ativa ? (ordemTabela!.dir === 1 ? "ascending" : "descending") : "none"}
        className="border-b border-linha bg-superficie p-0 text-left align-bottom font-medium"
      >
        <button
          type="button"
          onClick={() => ordenarPor(chave)}
          className="flex w-full items-end gap-1.5 px-3 py-2.5 text-left leading-tight hover:text-acao-escura"
        >
          <span>
            {rotulo}
            {unidade ? <span className="font-normal text-tinta-suave"> ({unidade})</span> : null}
          </span>
          <span aria-hidden className={ativa ? "text-tinta" : "text-tinta-suave/60"}>
            {ativa ? (ordemTabela!.dir === 1 ? "▲" : "▼") : "▲▼"}
          </span>
        </button>
      </th>
    );
  };

  function alternarMarca(marca: string) {
    setFiltros((f) => ({
      ...f,
      marcas: f.marcas.includes(marca)
        ? f.marcas.filter((m) => m !== marca)
        : [...f.marcas, marca],
    }));
  }

  function alternarSelecao(slug: string) {
    setSelecionados((s) =>
      s.includes(slug)
        ? s.filter((x) => x !== slug)
        : s.length >= LIMITE_COMPARACAO
          ? s
          : [...s, slug],
    );
  }

  const limpar = () =>
    setFiltros({
      marcas: [],
      faixas: {},
      booleanos: {},
      soFichaCompleta: false,
    });

  const temFiltro =
    filtros.marcas.length > 0 ||
    filtros.soFichaCompleta ||
    Object.values(filtros.faixas).some((v) => v !== null && v !== undefined) ||
    Object.values(filtros.booleanos).some(Boolean);

  const filtrosAtivos =
    filtros.marcas.length +
    (filtros.soFichaCompleta ? 1 : 0) +
    Object.values(filtros.faixas).filter((v) => v !== null && v !== undefined).length +
    Object.values(filtros.booleanos).filter(Boolean).length;

  const chip = (ativo: boolean) =>
    `rounded-full border px-3 py-1 text-[0.85rem] transition-colors ${
      ativo
        ? "border-acao bg-acao text-white"
        : "border-linha text-tinta-suave hover:border-acao hover:text-tinta"
    }`;

  return (
    /* Trilho de filtro à esquerda, resultados à direita — o arranjo de qualquer
       ferramenta de busca séria. Empilhado, o filtro empurrava os produtos para
       baixo da dobra, que é onde eles menos servem. */
    <div className="mt-10 grid gap-8 lg:grid-cols-[15.5rem_1fr] lg:items-start">
      <aside className="painel p-4 lg:sticky lg:top-32 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:items-baseline">
          <h2 className="titulo-ui hidden text-lg lg:block">Filtrar</h2>
          <button
            type="button"
            aria-expanded={filtrosAbertos}
            aria-controls="filtros-da-categoria"
            onClick={() => setFiltrosAbertos((a) => !a)}
            className="titulo-ui flex items-center gap-2 text-[1rem] lg:hidden"
          >
            Filtrar
            {filtrosAtivos > 0 && (
              <span className="dados rounded-full bg-acao px-2 py-0.5 text-[0.72rem] text-white">
                {filtrosAtivos}
              </span>
            )}
            <span aria-hidden className="text-tinta-suave">{filtrosAbertos ? "−" : "+"}</span>
          </button>
          {temFiltro && (
            <button
              type="button"
              onClick={limpar}
              className="text-[0.8rem] text-tinta-suave underline decoration-linha underline-offset-4 hover:text-tinta"
            >
              Limpar
            </button>
          )}
        </div>

        <div id="filtros-da-categoria" className={filtrosAbertos ? "" : "hidden lg:block"}>
        <fieldset className="mt-5 border-t border-linha pt-5">
          <legend className="float-left w-full pb-2 text-[0.72rem] uppercase tracking-[0.08em] text-tinta-suave">
            Marca
          </legend>
          <div className="clear-both flex flex-wrap gap-2">
            {marcas.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={filtros.marcas.includes(m)}
                onClick={() => alternarMarca(m)}
                className={chip(filtros.marcas.includes(m))}
              >
                {m}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-6 border-t border-linha pt-5">
          <legend className="float-left w-full pb-3 text-[0.72rem] uppercase tracking-[0.08em] text-tinta-suave">
            Limites
          </legend>
          {/* `clear-both` nos três blocos: a legenda é flutuante para
              ocupar a linha inteira, e um contêiner flex/grid não desce
              sozinho para baixo de um float — ele se espreme ao lado, com
              largura zero, e o conteúdo vaza por cima dos cards. */}
          <div className="clear-both grid gap-3">
            {camposFaixa.map((campo) => (
              <label key={campo.chave} className="grid gap-1">
                <span className="text-[0.82rem] leading-tight text-tinta-suave">
                  {campo.melhor === "menor" ? "Máx." : "Mín."}{" "}
                  {campo.rotulo.toLowerCase()}
                  {campo.unidade ? (
                    <span className="text-tinta-suave"> ({campo.unidade})</span>
                  ) : null}
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="—"
                  value={filtros.faixas[campo.chave] ?? ""}
                  onChange={(e) =>
                    setFiltros((f) => ({
                      ...f,
                      faixas: {
                        ...f.faixas,
                        [campo.chave]:
                          e.target.value === "" ? null : Number(e.target.value),
                      },
                    }))
                  }
                  className="dados w-full rounded-lg border border-linha bg-papel px-2.5 py-1.5 text-[0.85rem]"
                />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-6 border-t border-linha pt-5">
          <legend className="float-left w-full pb-2 text-[0.72rem] uppercase tracking-[0.08em] text-tinta-suave">
            Só com
          </legend>
          <div className="clear-both flex flex-wrap gap-2">
            {camposBooleanos.map((campo) => (
              <button
                key={campo.chave}
                type="button"
                aria-pressed={filtros.booleanos[campo.chave] ?? false}
                onClick={() =>
                  setFiltros((f) => ({
                    ...f,
                    booleanos: {
                      ...f.booleanos,
                      [campo.chave]: !f.booleanos[campo.chave],
                    },
                  }))
                }
                className={chip(filtros.booleanos[campo.chave] ?? false)}
              >
                {campo.rotulo}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={filtros.soFichaCompleta}
              onClick={() =>
                setFiltros((f) => ({
                  ...f,
                  soFichaCompleta: !f.soFichaCompleta,
                }))
              }
              className={chip(filtros.soFichaCompleta)}
            >
              Ficha completa
            </button>
          </div>
        </fieldset>
        </div>
      </aside>

      <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linha pb-4">
        <p className="text-[0.9rem] text-tinta-suave">
          <span className="dados text-tinta">{resultado.length}</span> de{" "}
          <span className="dados">{produtos.length}</span>{" "}
          {produtos.length === 1 ? "produto" : "produtos"}
        </p>
        <div
          role="group"
          aria-label="Como ver os produtos"
          className="flex overflow-hidden rounded-lg border border-linha"
        >
          <button
            type="button"
            aria-pressed={visao === "cartoes"}
            onClick={() => setVisao("cartoes")}
            className={botaoVisao(visao === "cartoes")}
          >
            Cartões
          </button>
          <button
            type="button"
            aria-pressed={visao === "tabela"}
            onClick={() => setVisao("tabela")}
            className={`border-l border-linha ${botaoVisao(visao === "tabela")}`}
          >
            Tabela
          </button>
        </div>
        <label className={`items-center gap-2 text-[0.85rem] text-tinta-suave ${visao === "tabela" ? "hidden" : "flex"}`}>
          Ordenar por
          <select
            value={ordem}
            onChange={(e) => setOrdem(e.target.value)}
            className="rounded-lg border border-linha bg-papel px-2.5 py-1.5 text-tinta"
          >
            <option value="">Padrão</option>
            {camposOrdenaveis.map((c) => (
              <option key={c.chave} value={c.chave}>
                {c.rotulo} ({c.melhor === "menor" ? "menor" : "maior"} primeiro)
              </option>
            ))}
          </select>
        </label>
      </div>

      {visao === "tabela" && (
        <>
          <details className="mt-4 rounded-lg border border-linha bg-papel px-4 py-3 text-[0.88rem]">
            <summary className="cursor-pointer titulo-ui">
              Colunas <span className="dados font-normal text-tinta-suave">({camposDaTabela.length} de {campos.length})</span>
            </summary>
            <div className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {gruposDeCampos.map(([grupo, lista]) => (
                <fieldset key={grupo}>
                  <legend className="pb-1 text-[0.72rem] uppercase tracking-[0.08em] text-tinta-suave">
                    {grupo}
                  </legend>
                  {lista.map((c) => (
                    <label key={c.chave} className="flex items-start gap-2 py-0.5">
                      <input
                        type="checkbox"
                        checked={colunas.includes(c.chave)}
                        onChange={() => alternarColuna(c.chave)}
                        className="mt-1 accent-acao"
                      />
                      <span>{c.rotulo}</span>
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
          </details>

          <div className="painel mt-4 overflow-x-auto !p-0">
            <table className="w-full border-collapse text-[0.88rem]">
              <caption className="sr-only">
                Produtos da categoria, uma linha por produto, com as colunas escolhidas
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 min-w-[9.5rem] border-b border-linha bg-superficie px-3 py-2.5 text-left align-bottom font-medium sm:min-w-[14rem]"
                  >
                    Produto
                  </th>
                  {cabecalho(COLUNA_FICHA, "Ficha publicada", "%")}
                  {camposDaTabela.map((c) => cabecalho(c.chave, c.rotulo, c.unidade))}
                  <th scope="col" className="border-b border-linha bg-superficie px-3 py-2.5 text-left align-bottom font-medium">
                    Comparar
                  </th>
                </tr>
              </thead>
              <tbody>
                {linhasTabela.map((p) => (
                  <tr key={p.slug} className="even:bg-superficie/50">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 border-b border-linha bg-papel px-3 py-2.5 text-left font-medium"
                    >
                      <Link href={`/produtos/${p.slug}`} className="leading-snug hover:text-acao-escura">
                        {p.nome}
                      </Link>
                    </th>
                    <td className="dados border-b border-linha px-3 py-2.5 align-top">
                      {transparencia(p, campos).nota}
                    </td>
                    {camposDaTabela.map((c) => {
                      const valor = p.specs[c.chave];
                      const ausente = valor === null || valor === undefined;
                      return (
                        <td
                          key={c.chave}
                          className={`border-b border-linha px-3 py-2.5 align-top ${
                            typeof valor === "number" ? "dados whitespace-nowrap" : "min-w-[8rem]"
                          } ${ausente ? "text-ausente" : ""}`}
                        >
                          {typeof valor === "number"
                            ? valor.toLocaleString("pt-BR")
                            : ausente
                              ? "não informa"
                              : valorLegivel(valor, c)}
                        </td>
                      );
                    })}
                    <td className="border-b border-linha px-3 py-2.5 align-top">
                      <input
                        type="checkbox"
                        aria-label={`Comparar ${p.nome}`}
                        checked={selecionados.includes(p.slug)}
                        onChange={() => alternarSelecao(p.slug)}
                        disabled={
                          !selecionados.includes(p.slug) &&
                          selecionados.length >= LIMITE_COMPARACAO
                        }
                        className="accent-acao"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 max-w-[62ch] text-[0.8rem] text-tinta-suave">
            Toque no título de uma coluna para ordenar por ela; toque de novo
            para inverter. Quem não informa o dado vai para o fim. O nome leva
            à ficha completa, com as fontes e os links de loja.
          </p>
        </>
      )}

      {/* Uma divulgação para a grade toda, antes do primeiro botão de loja. */}
      {visao === "cartoes" && <DivulgacaoComissao plural />}

      <ul className={`mt-4 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${visao === "cartoes" ? "grid" : "hidden"}`}>
        {resultado.map((p) => (
          <li key={p.slug} className="flex flex-col gap-2">
            <CardProduto produto={p} campos={campos} />
            {/* Botão de loja na própria grade, desde 17/11/2026: quem chega à
                categoria já sabendo o modelo precisava abrir a ficha para
                comprar. Fora do card pelo mesmo motivo da caixa abaixo. */}
            {lojasDe(p.lojas ?? {})
              .slice(0, 1)
              .map(({ chave, url }) => (
                <a
                  key={chave}
                  href={linkDaLoja(chave, url)}
                  rel="sponsored nofollow noopener"
                  target="_blank"
                  onClick={() => registrarClique(chave, p.nome, "categoria")}
                  className="botao botao-primario !py-2 text-[0.85rem]"
                >
                  {rotuloCompra(chave)}
                </a>
              ))}
            {/* Fora do card de propósito: o card inteiro é um link para a
                ficha, e uma caixa de seleção por baixo dele não receberia
                clique. */}
            <label className="flex items-center gap-2 pl-1 text-[0.85rem] text-tinta-suave">
              <input
                type="checkbox"
                checked={selecionados.includes(p.slug)}
                onChange={() => alternarSelecao(p.slug)}
                disabled={
                  !selecionados.includes(p.slug) &&
                  selecionados.length >= LIMITE_COMPARACAO
                }
                className="accent-acao"
              />
              Comparar
            </label>
          </li>
        ))}
      </ul>

      {resultado.length === 0 && (
        <p className="mt-6 text-tinta-suave">
          Nenhum produto atende a esses filtros. Vale lembrar que quem não informa
          um dado sai do resultado quando esse dado vira critério — não dá para
          afirmar que ele atende.
        </p>
      )}

      {selecionados.length > 0 && (
        <div className="painel sticky bottom-4 z-30 mt-8 flex flex-wrap items-center justify-between gap-3 px-5 py-4 !shadow-[var(--sombra-3)]">
          <p className="text-[0.9rem] text-tinta-suave">
            <span className="dados text-tinta">{selecionados.length}</span>{" "}
            {selecionados.length === 1
              ? "produto selecionado"
              : "produtos selecionados"}
            {selecionados.length >= LIMITE_COMPARACAO && " (máximo)"}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSelecionados([])}
              className="text-[0.85rem] text-tinta-suave underline decoration-linha underline-offset-4 hover:text-tinta"
            >
              Limpar
            </button>
            <Link
              href={`/comparar/${categoria}?p=${selecionados.join(",")}`}
              className="botao botao-primario"
            >
              Comparar {selecionados.length === 1 ? "" : "os "}
              {selecionados.length}
            </Link>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
