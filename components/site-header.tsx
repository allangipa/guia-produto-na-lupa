import Link from "next/link";
import { site } from "@/lib/site";
import { navegacao } from "@/lib/navegacao";
import { AlternadorTema } from "@/components/tema";
import { Busca } from "@/components/busca";
import { Icone } from "@/components/icones";
import { MenuDepartamentos } from "@/components/menu-departamentos";
import { Marca } from "@/components/marca";
import { IrParaBusca } from "@/components/ir-para-busca";

/**
 * Cabeçalho em duas linhas, no padrão das lojas grandes.
 *
 * Linha 1: marca em tamanho de marca (a horizontal, não o símbolo miúdo),
 * busca grande no centro, ações à direita. Linha 2: o botão que abre o mapa de
 * departamentos, depois o editorial. Fixo no topo porque tabela comparativa é
 * página longa.
 *
 * Aqui havia uma pílula por categoria. Sete cabiam; doze já rolavam de lado e
 * a barra era o único lugar onde o catálogo aparecia inteiro — quer dizer que
 * não aparecia. Um botão só não cresce com a base.
 *
 * No celular, desde 05/12/2026, só a linha de navegação fica presa ao topo.
 * As três linhas presas somavam 183 px numa tela de 812 (medido naquele dia):
 * quase um quarto da tela ocupado enquanto a pessoa lê, e as âncoras
 * (`scroll-mt-24`, 96 px) caíam embaixo do cabeçalho. Marca e busca rolam
 * com a página; a navegação, de 58 px, fica. Nada se esconde ou reaparece
 * conforme a rolagem — isso seria movimento automático. O truque é o
 * `contents`: abaixo de `md` o <header> não gera caixa, e a <nav> gruda
 * sozinha; de `md` para cima o <header> volta a ser o bloco preso inteiro.
 */
export function SiteHeader() {
  const grupos = navegacao();

  return (
    <header className="contents md:sticky md:top-0 md:z-40 md:block md:border-b md:border-linha md:bg-papel/95 md:backdrop-blur">
      <div className="bg-papel md:bg-transparent">
      <div className="mx-auto flex max-w-[var(--largura-ferramenta)] items-center gap-4 px-5 py-3.5 md:gap-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label={site.nome}>
          {/* A marca inteira em todo tamanho, desde 17/10/2026 — antes o
              celular mostrava só o símbolo, e o lugar mais nobre da tela
              ficava com "Tema: sistema". Emblema renderizado + nome em texto
              (components/marca.tsx); o texto troca de cor com o tema sozinho. */}
          <Marca />
        </Link>

        <div className="mx-auto hidden w-full max-w-[40rem] md:block">
          <Busca />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* Vai para a escolha de categoria, não para uma categoria fixa.
              Antes apontava para comProdutos[0], que é sempre áudio: quem
              queria comparar monitor caía num comparador de fone sem saber
              que havia outros. */}
          {/* O wrapper esconde por largura: `.botao` define `display` e anula o
              `hidden` do Tailwind no próprio link (mesma armadilha de
              .so-claro/.so-escuro). Medido em 17/10/2026: com o botão à vista
              no celular, a página passava de 375 para 459 px de largura. */}
          <span className="hidden sm:block">
            <Link href="/comparar" className="botao botao-secundario !py-2.5 text-[0.85rem]">
              <Icone nome="comparar" className="h-4 w-4" />
              Comparar
            </Link>
          </span>
          <AlternadorTema />
        </div>
      </div>

      </div>

      <div id="busca-celular" className="relative z-50 bg-papel px-5 pb-3 md:hidden">
        <Busca />
      </div>

      {/* O botão de departamentos fica FORA da lista que rola: o painel dele é
          posicionado em absoluto, e um ancestral com `overflow-x-auto` cortaria
          o painel na altura da barra. */}
      <nav
        aria-label="Principal"
        className="sticky top-0 z-40 border-y border-linha bg-papel/95 backdrop-blur md:static md:border-b-0 md:bg-transparent md:backdrop-blur-none"
      >
        <div className="mx-auto flex max-w-[var(--largura-ferramenta)] items-center gap-2 px-5 py-2.5">
          <MenuDepartamentos grupos={grupos} />
          {/* Só no celular: a busca rola com a página, e esta lupa leva a ela. */}
          <IrParaBusca />
          <span aria-hidden className="mx-1 shrink-0 text-linha">|</span>
          <ul className="rolo flex gap-2 overflow-x-auto">
            <li className="shrink-0"><Link href="/simulador" className="pilula">Simulador</Link></li>
            <li className="shrink-0"><Link href="/guias" className="pilula">Guias de compra</Link></li>
            <li className="shrink-0"><Link href="/comparativos" className="pilula">Comparativos</Link></li>
            <li className="shrink-0"><Link href="/reviews" className="pilula">Análises</Link></li>
            <li className="shrink-0"><Link href="/cursos" className="pilula">Cursos</Link></li>
            <li className="shrink-0"><Link href="/transparencia" className="pilula">Transparência</Link></li>
            <li className="shrink-0"><Link href="/metodologia" className="pilula">Como avaliamos</Link></li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
