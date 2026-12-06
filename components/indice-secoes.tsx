/**
 * Índice das seções de uma página longa, desde 05/12/2026.
 *
 * O guia já tinha o "Neste guia" (17/10/2026); comparativo e análise, que
 * passam de 7.000 px, não tinham nada — e RTINGS e TudoCelular deixam o
 * leitor pular direto para a parte que interessa. Lista de âncoras simples,
 * no fluxo da página: não gruda, não acompanha a rolagem, não se move.
 *
 * Fechado de saída (`<details>`), e quem abre é o leitor: um comparativo tem
 * 14 seções, e a lista aberta empurrava a tabela 330 px para baixo no
 * celular — a tabela é o que a pessoa veio ler.
 *
 * Os `id` têm de existir na página. Os dos `## ` do texto saem de
 * `ancoraDe` (`lib/ancora.ts`), a mesma função que o `h2` do MDX usa.
 */
export function IndiceSecoes({
  rotulo,
  secoes,
}: {
  rotulo: string;
  secoes: { id: string; titulo: string }[];
}) {
  if (secoes.length < 3) return null;
  return (
    <nav aria-label={rotulo} className="my-8 border-l-[3px] border-linha pl-4 text-[0.9rem]">
      <details>
        <summary className="cursor-pointer titulo-ui text-[0.95rem]">
          {rotulo}{" "}
          <span className="font-normal text-tinta-suave">
            (<span className="dados">{secoes.length}</span> seções)
          </span>
        </summary>
        <ol className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {secoes.map((s, i) => (
            <li key={s.id} className="flex gap-2 leading-snug">
              <span className="dados w-5 shrink-0 text-right text-tinta-suave">{i + 1}.</span>
              <a href={`#${s.id}`} className="underline decoration-linha underline-offset-4 hover:decoration-acao">
                {s.titulo}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  );
}
