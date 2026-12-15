import type { Produto } from "@/lib/conteudo";
import { negrito } from "@/lib/texto";

type Props = {
  titulo?: string;
  produtos: Pick<Produto, "nome" | "marca">[];
  linhas: { criterio: string; valores: string[] }[];
  /** Índice do produto vencedor, se houver um vencedor geral. */
  destaque?: number;
};

/**
 * Quem leva a linha é declarado por quem escreve o comparativo: o valor
 * inteiro entre `**asteriscos**`. A tabela só lê a marca — não decide sozinha
 * que número maior é melhor (em peso e espessura, não é).
 *
 * Até 05/12/2026 a célula imprimia o texto cru, e 84 dos 136 comparativos
 * mostravam os asteriscos na tela.
 */
function vencedor(v: string): string | null {
  const m = /^\*\*([^*]+)\*\*$/.exec(v.trim());
  return m ? m[1] : null;
}

const semMarca = (v: string) => vencedor(v) ?? v.replace(/\*\*/g, "").trim();

/**
 * O número de uma célula, só quando a célula inteira é um número e uma
 * unidade: "800 nits", "8.850 mAh", "6,18 mm", "Até 144 Hz". Qualquer coisa
 * além disso ("2360 × 1640, 264 ppp", "Wi-Fi 6") não vira barra: comparar
 * pedaço de texto seria inventar medida.
 */
function medida(v: string): { n: number; unidade: string } | null {
  const m = /^(?:até\s+)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?\s*([^\d]+)$/i.exec(semMarca(v));
  if (!m) return null;
  const n = Number(`${m[1].replace(/\./g, "")}.${m[2] ?? "0"}`);
  const unidade = m[3].trim().toLowerCase();
  return n > 0 && unidade ? { n, unidade } : null;
}

/** Largura da barra de cada célula, em %, ou null quando a linha não compara. */
function barras(valores: string[]): number[] | null {
  const m = valores.map(medida);
  if (m.length < 2 || m.some((x) => !x)) return null;
  const ok = m as { n: number; unidade: string }[];
  if (ok.some((x) => x.unidade !== ok[0].unidade)) return null;
  const maior = Math.max(...ok.map((x) => x.n));
  // Tudo igual não tem diferença para mostrar.
  if (ok.every((x) => x.n === maior)) return null;
  return ok.map((x) => Math.max(4, Math.round((x.n / maior) * 100)));
}

/**
 * Com dois produtos (os 136 comparativos de hoje), abaixo de `sm` o critério
 * vira uma linha de título acima dos dois valores, e os dois cabem na tela
 * sem rolagem. Até 14/12/2026 a tabela tinha 544 px numa área de 333 (tela de
 * 375), com a coluna do critério presa em 160 px: só um produto aparecia.
 *
 * Com três produtos ou mais continua como era: a tabela rola na horizontal
 * com a coluna de critérios travada, e o aviso de arrastar fica embaixo.
 *
 * Desde 05/12/2026 (comparação com Versus e RTINGS): o valor que leva a linha
 * sai em realce e peso, com a palavra "melhor"; cada coluna diz em quantas
 * linhas está à frente; e a linha em que os dois valores são número e unidade
 * ganha uma barra de proporção. Nada disso usa a cor de ação, que é só do
 * botão de loja, e nada vira nota: é contagem do que a tabela já diz.
 */
export function TabelaComparativa({
  titulo,
  produtos,
  linhas,
  destaque,
}: Props) {
  const ganha = linhas.map((l) => {
    const marcados = l.valores.map((v) => vencedor(v) !== null);
    const quantos = marcados.filter(Boolean).length;
    // Todo mundo marcado é empate, não vitória.
    return quantos > 0 && quantos < l.valores.length ? marcados : l.valores.map(() => false);
  });
  const placar = produtos.map((_, i) => ganha.filter((g) => g[i]).length);
  const temPlacar = placar.some((n) => n > 0);
  const proporcao = linhas.map((l) => barras(l.valores));
  const temBarra = proporcao.some(Boolean);
  // Dois produtos cabem lado a lado no celular; três ou mais, não.
  const compacta = produtos.length <= 2;
  // Some no celular só na tabela compacta, onde o critério sobe para o título.
  const soDesktop = compacta ? "max-sm:hidden" : "";

  return (
    <section id="tabela" className="my-10 scroll-mt-24">
      {titulo && <h2 className="font-titulo text-xl">{titulo}</h2>}
      <div className="mt-4 overflow-x-auto rounded-lg border border-linha">
        <table
          className={`w-full border-collapse text-[0.93rem] ${
            compacta ? "max-sm:table-fixed sm:min-w-[34rem]" : "min-w-[34rem]"
          }`}
        >
          <caption className="sr-only">
            {titulo ?? "Comparativo entre os produtos analisados"}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className={`sticky left-0 z-10 w-40 border-b border-linha bg-superficie p-3 text-left align-bottom font-medium ${soDesktop}`}
              >
                Critério
              </th>
              {produtos.map((p, i) => (
                <th
                  scope="col"
                  key={p.nome}
                  className={`border-b border-linha p-3 text-left align-bottom font-medium ${
                    compacta ? "max-sm:[overflow-wrap:anywhere]" : ""
                  } ${i === destaque ? "bg-acao/8" : "bg-superficie"}`}
                >
                  <span className="block text-[0.78rem] font-normal text-tinta-suave">
                    {p.marca}
                  </span>
                  {p.nome}
                  {temPlacar && (
                    <span className="mt-1 block text-[0.75rem] font-normal text-tinta-suave">
                      {placar[i] === 0
                        ? "não leva nenhuma linha"
                        : `à frente em ${placar[i]} ${placar[i] === 1 ? "linha" : "linhas"}`}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          {/* Um <tbody> por critério: no celular o título da linha é o
              cabeçalho do grupo (scope="rowgroup"). A listra par sai do
              índice, porque a linha de título entraria na conta do `even:`. */}
          {linhas.map((linha, l) => (
            <tbody key={linha.criterio} className={l % 2 === 1 ? "bg-superficie/50" : ""}>
              {compacta && (
                <tr className="sm:hidden">
                  <th
                    scope="rowgroup"
                    colSpan={produtos.length}
                    className="px-3 pt-2.5 text-left text-[0.8rem] font-medium text-tinta-suave"
                  >
                    {linha.criterio}
                  </th>
                </tr>
              )}
              <tr>
                <th
                  scope="row"
                  className={`sticky left-0 z-10 border-b border-linha bg-papel p-3 text-left font-medium ${soDesktop}`}
                >
                  {linha.criterio}
                </th>
                {linha.valores.map((v, i) => {
                  const leva = ganha[l][i];
                  const ausente = /^não informa/i.test(semMarca(v));
                  return (
                    <td
                      key={`${linha.criterio}-${i}`}
                      className={`border-b border-linha p-3 align-top ${
                        compacta ? "max-sm:px-3 max-sm:pb-2.5 max-sm:pt-1 max-sm:[overflow-wrap:anywhere]" : ""
                      } ${
                        leva ? "bg-realce font-semibold" : i === destaque ? "bg-acao/5" : ""
                      } ${ausente ? "text-ausente" : ""}`}
                    >
                      {leva ? (
                        <>
                          {vencedor(v)}
                          <span className="ml-1.5 whitespace-nowrap text-[0.68rem] font-normal uppercase tracking-wide text-tinta-suave">
                            melhor
                          </span>
                        </>
                      ) : (
                        <span dangerouslySetInnerHTML={{ __html: negrito(v) }} />
                      )}
                      {proporcao[l] && (
                        <span aria-hidden className="mt-1.5 block h-1 max-w-[9rem] rounded-full bg-linha">
                          <span
                            className={`block h-1 rounded-full ${leva ? "bg-tinta" : "bg-tinta-suave"}`}
                            style={{ width: `${proporcao[l]![i]}%` }}
                          />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          ))}
        </table>
      </div>
      {(temPlacar || temBarra) && (
        <p className="mt-2 max-w-[62ch] text-[0.8rem] text-tinta-suave">
          {temPlacar && "Em realce, o valor que leva a linha pelas fichas dos fabricantes; linha sem realce não tem vencedor declarado. "}
          {temBarra && "A barra mostra só a proporção entre os dois números: em peso e espessura, por exemplo, quem leva é o menor."}
        </p>
      )}
      {!compacta && (
        <p className="mt-2 text-[0.8rem] text-tinta-suave sm:hidden">
          Arraste a tabela para o lado para ver todas as colunas.
        </p>
      )}
    </section>
  );
}
