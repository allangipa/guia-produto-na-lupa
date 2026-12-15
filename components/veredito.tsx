import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Criterio, Imagem } from "@/lib/conteudo";
import { CRITERIOS } from "@/lib/conteudo";
import type { Produto } from "@/lib/specs";
import { SeloTransparencia } from "@/components/selo-transparencia";

/**
 * Os cinco critérios da análise, em texto: o nome e o que a ficha declara.
 *
 * Até 15/12/2026 cada critério tinha barra, nota de 0 a 10 e peso. Saíram com
 * a nota final (decisão do Allan, mesmo motivo do Vortyn): um número passa a
 * impressão de um teste que o site não faz. O comentário sempre foi a parte
 * que explicava; agora é a parte inteira. A ordem é a da /metodologia, não a
 * do arquivo, para o leitor achar o mesmo critério no mesmo lugar.
 */
export function AvaliacaoPorCriterio({ criterios }: { criterios: Criterio[] }) {
  const ordenados = [...criterios].sort(
    (a, b) => CRITERIOS.indexOf(a.nome) - CRITERIOS.indexOf(b.nome),
  );
  return (
    <dl className="mt-6 space-y-5">
      {ordenados.map((c) => (
        <div key={c.nome} className="grid gap-1 border-l-2 border-linha pl-4 sm:grid-cols-[11rem_1fr] sm:gap-4 sm:border-l-0 sm:pl-0">
          <dt className="text-[0.95rem] font-medium">{c.nome}</dt>
          <dd className="max-w-[60ch] text-[0.95rem] text-tinta-suave">{c.comentario}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * O veredito na primeira tela, desde 17/10/2026.
 *
 * Até então a análise abria com título, subtítulo e uma foto em largura
 * inteira; o "compre se" e o "não compre se" só apareciam depois de rolar.
 * Os sites que ranqueiam em "X é bom?" (TudoCelular, TechTudo) abrem com a
 * resposta — ver docs/concorrentes-2026-10-17.md. Aqui o card reúne o
 * veredito, o selo de transparência, as duas listas e a foto, menor, ao lado;
 * a linha de rodapé diz em uma frase o que o corpo do texto explica depois.
 *
 * Sem nota desde 15/12/2026. Até ali o card mostrava "Nota da ficha 5,8/10"
 * ao lado do selo; o leitor lia como nota do aparelho. O único número do card
 * agora é o selo, que diz o que mede ("da ficha publicada").
 *
 * `foto` e `ficha` são opcionais para o card servir também a uma análise sem
 * foto licenciada ou sem produto na base; o layout fecha nos dois casos.
 */
export function VereditoRapido({
  veredito,
  para,
  naoPara,
  foto,
  ficha,
  cta,
}: {
  /** Ver `Review.veredito`: com ele, o card abre pela frase. */
  veredito?: string;
  para: string[];
  naoPara: string[];
  foto?: Imagem;
  ficha?: Produto;
  /**
   * O botão de loja, dentro do card e abaixo das listas, desde 17/10/2026.
   * Decisão do Allan: "pode ser mudado se achar que melhora a possibilidade de
   * clique". Continua depois da entrega de valor (veredito e listas) e continua
   * sendo o único bloco de CTA do veredito; no celular passa a ficar junto do
   * veredito em vez de depois da foto, a mais de 1.500 px do topo.
   */
  cta?: ReactNode;
}) {
  return (
    <section aria-label="Veredito em 30 segundos" className="painel order-1 mt-6 overflow-hidden sm:order-2 sm:mt-8">
      <div className={`grid gap-6 p-5 sm:p-6 ${foto ? "sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : ""}`}>
        {/* No celular a foto vem depois do veredito e das listas: ele é o
            que a pessoa veio ver, e 256 px de foto antes dele o empurravam
            para fora da primeira tela. */}
        {foto && (
          <figure className="order-2 min-w-0 sm:order-1">
            <div className="overflow-hidden rounded-lg border border-linha bg-superficie">
              <Image
                src={foto.src}
                alt={foto.alt}
                width={900}
                height={600}
                priority
                className="h-auto max-h-64 w-full object-contain sm:max-h-none"
              />
            </div>
            <figcaption className="mt-1.5 text-[0.72rem] leading-snug text-tinta-suave">
              {foto.credito}
            </figcaption>
          </figure>
        )}

        <div className="order-1 min-w-0 sm:order-2">
          {veredito && (
            <p className="font-titulo text-[1.3rem] leading-snug sm:text-[1.45rem]">{veredito}</p>
          )}
          {ficha && (
            <div className={veredito ? "mt-3" : ""}>
              <SeloTransparencia produto={ficha} />
            </div>
          )}

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div>
              <h2 className="titulo-ui text-[1rem]">Compre se você</h2>
              <ul className="mt-2 space-y-1.5 text-[0.93rem] leading-snug">
                {para.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span aria-hidden className="text-acao">✓</span>
                    <span className="max-w-[40ch]">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="titulo-ui text-[1rem]">Não compre se você</h2>
              <ul className="mt-2 space-y-1.5 text-[0.93rem] leading-snug">
                {naoPara.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span aria-hidden className="text-atencao">✕</span>
                    <span className="max-w-[40ch]">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {cta && <div className="-mb-2 mt-1">{cta}</div>}
        </div>
      </div>

      {/* A ressalva que o corpo do texto detalha, em uma linha e antes de
          qualquer botão: é o que separa esta avaliação da de quem testou. */}
      <p className="border-t border-linha bg-superficie/60 px-5 py-2.5 text-[0.8rem] text-tinta-suave sm:px-6">
        {veredito
          ? "Avaliação pela ficha oficial do fabricante, campo por campo, comparada com as outras fichas da categoria. "
          : "Avaliação pela documentação oficial do fabricante — ninguém aqui usou o produto. "}
        <Link href="/metodologia" className="underline underline-offset-4">
          Como avaliamos
        </Link>
      </p>
    </section>
  );
}
