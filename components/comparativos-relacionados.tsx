import Link from "next/link";
import type { Comparativo } from "@/lib/conteudo";

/**
 * Lista de comparativos ligados à página, desde 05/12/2026.
 *
 * Medido no build de 05/12/2026: dos 136 comparativos, 134 não recebiam link
 * de guia nenhum e 134 não recebiam link de análise nenhuma — só da ficha e
 * da página de categoria. O funil desenhado é guia, comparativo, análise, e
 * o comparativo é a peça que mais rende clique na busca (cerca de seis vezes
 * a ficha). Este bloco fecha o caminho nos dois sentidos.
 *
 * O texto do link é o `tituloCurto`, que já é a frase de busca ("X ou Y:
 * qual a diferença").
 */
export function ComparativosRelacionados({
  itens,
  titulo,
  intro,
  limite = 12,
}: {
  itens: Comparativo[];
  titulo: string;
  intro?: string;
  limite?: number;
}) {
  if (!itens.length) return null;
  return (
    <section className="my-10">
      <h2 className="font-titulo text-xl">{titulo}</h2>
      {intro && <p className="mt-2 max-w-[62ch] text-[0.95rem] text-tinta-suave">{intro}</p>}
      <ul className="mt-4 max-w-[62ch] space-y-2 text-[0.95rem]">
        {itens.slice(0, limite).map((c) => (
          <li key={c.slug}>
            <Link href={`/comparativos/${c.slug}`} className="underline decoration-linha underline-offset-4 hover:decoration-acao">
              {c.tituloCurto ?? c.titulo}
            </Link>
          </li>
        ))}
      </ul>
      {itens.length > limite && (
        <p className="mt-3 text-[0.9rem]">
          <Link href="/comparativos" className="underline decoration-linha underline-offset-4">
            Ver todos os comparativos
          </Link>
        </p>
      )}
    </section>
  );
}
