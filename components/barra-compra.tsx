"use client";

import { useEffect, useRef, useState } from "react";
import { LOJAS, lojasDe, linkDaLoja, rotuloCompra } from "@/lib/site";
import type { Loja } from "@/lib/conteudo";
import { registrarClique } from "@/components/loja-cta";

/**
 * Barra de compra presa ao rodapé, só no celular. Decisão do Allan em
 * 05/12/2026, depois de comparar o site com o Versus: lá o botão da loja está
 * sempre à mão; aqui o primeiro ficava a 2.700 px num comparativo de 7.900.
 *
 * Como ela convive com a regra "sem pop-up, sem movimento automático":
 *
 * - Não aparece por tempo nem com animação. Ela está na página desde o início
 *   e SOME enquanto um botão de loja da própria página está na tela — nunca
 *   há dois botões do mesmo produto visíveis ao mesmo tempo.
 * - Não cobre conteúdo: o componente deixa um espaçador do tamanho dela no fim
 *   do artigo, para o rodapé não ficar por baixo.
 * - Fecha no X e não volta naquela visita à página.
 * - Não divide o pé da tela com a faixa de consentimento: enquanto a faixa
 *   não foi respondida, o <html> leva `data-faixa-cookies` e a barra não
 *   aparece (além do z-40 contra z-50).
 *
 * Conta como um bloco de CTA no teto de três. Leva a linha de divulgação, em
 * versão curta: tela com botão não fica sem ela.
 *
 * Um botão por produto no comparativo (a primeira loja, na ordem de LOJAS):
 * quatro botões em 375 px não cabem. Na ficha entram todas as lojas.
 */
type Item = { nome: string; lojas: Loja };

export function BarraCompra({ itens }: { itens: Item[] }) {
  const comLoja = itens.filter((p) => lojasDe(p.lojas).length > 0);
  const [botaoNaTela, setBotaoNaTela] = useState(false);
  const [fechada, setFechada] = useState(false);
  const barra = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const visiveis = new Set<Element>();
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) visiveis.add(e.target);
        else visiveis.delete(e.target);
      }
      setBotaoNaTela(visiveis.size > 0);
    });
    document.querySelectorAll('a[rel~="sponsored"]').forEach((a) => {
      if (!barra.current?.contains(a)) obs.observe(a);
    });
    return () => obs.disconnect();
  }, []);

  if (!comLoja.length) return null;
  const varios = comLoja.length > 1;
  const escondida = fechada || botaoNaTela;

  return (
    <>
      <div aria-hidden className="h-24 sm:hidden" />
      <div
        ref={barra}
        hidden={escondida}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-linha bg-papel px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] sm:hidden [html[data-faixa-cookies]_&]:hidden"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.66rem] leading-tight text-tinta-suave">
            {varios || lojasDe(comLoja[0].lojas).length > 1 ? "Links de afiliado" : "Link de afiliado"}:
            comissão para o site, mesmo preço para você.
          </p>
          <button
            type="button"
            onClick={() => setFechada(true)}
            aria-label="Fechar a barra de compra"
            className="-mr-1 shrink-0 px-2 py-1 text-[0.95rem] leading-none text-tinta-suave"
          >
            ×
          </button>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {varios
            ? comLoja.slice(0, 2).map((p) => {
                const { chave, url } = lojasDe(p.lojas)[0];
                return (
                  <div key={p.nome} className="min-w-0">
                    <p className="truncate text-[0.7rem] font-medium">{p.nome}</p>
                    <a
                      href={linkDaLoja(chave, url)}
                      rel="sponsored nofollow noopener"
                      target="_blank"
                      onClick={() => registrarClique(chave, p.nome, "barraFixa")}
                      className="botao botao-primario mt-0.5 w-full whitespace-nowrap !px-2 !py-2.5 !text-[0.8rem]"
                    >
                      {rotuloCompra(chave)}
                    </a>
                  </div>
                );
              })
            : lojasDe(comLoja[0].lojas)
                .slice(0, 2)
                .map(({ chave, url }, i, todas) => (
                  <a
                    key={chave}
                    href={linkDaLoja(chave, url)}
                    rel="sponsored nofollow noopener"
                    target="_blank"
                    onClick={() => registrarClique(chave, comLoja[0].nome, "barraFixa")}
                    className={`botao ${i === 0 ? "botao-primario" : (LOJAS[chave]?.classe ?? "botao-secundario")} ${todas.length === 1 ? "col-span-2" : ""} w-full whitespace-nowrap !px-1.5 !py-2.5 !text-[0.76rem]`}
                  >
                    {rotuloCompra(chave)}
                  </a>
                ))}
        </div>
      </div>
    </>
  );
}
