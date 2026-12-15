import Link from "next/link";
import { site } from "@/lib/site";
import { navegacao } from "@/lib/navegacao";
import { Marca } from "@/components/marca";

/**
 * Rodapé sólido na cor de ação, como as lojas fazem — é o único bloco grande
 * de cor do site, e fica no fim de propósito: fecha a página sem competir com
 * o botão de compra lá em cima.
 */
export function SiteFooter() {
  const grupos = navegacao();
  const link = "text-white/80 hover:text-white";
  // white/75, não /60: sobre acao-forte o /60 dava 4,34:1, abaixo dos 4,5
  // que texto pequeno pede (Lighthouse, 18/10/2026).
  const titulo = "text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-white/75";

  return (
    <footer className="mt-20 bg-acao-forte text-white">
      <div className="mx-auto grid max-w-[var(--largura-ferramenta)] gap-x-10 gap-y-8 px-5 py-12 text-[0.9rem] md:grid-cols-[1.4fr_1.2fr_.85fr_1.1fr]">
        <div>
          <Marca tom="escuro" nome={site.nome} />
          <p className="mt-4 max-w-[40ch] text-white/80">
            Compare fichas técnicas oficiais lado a lado, na mesma unidade, com
            a fonte de cada número declarada e uma nota de transparência por
            produto.
          </p>
          {/* A primeira frase é a declaração que as Políticas do Programa de
              Associados da Amazon BR exigem (Requisitos, cl. 3(b)), na voz do
              site: mantém "Programa de Associados da Amazon" e "compras
              qualificadas". Desde 15/12/2026 é um texto só, sem `{site.nome}`
              no meio: a interpolação partia a frase com comentários no HTML, e
              quem procurava a declaração no código da página não achava. */}
          <p className="mt-4 max-w-[44ch] text-[0.82rem] text-white/75">
            {`Como participante do Programa de Associados da Amazon e do programa de afiliados do Mercado Livre, o ${site.nome} é remunerado pelas compras qualificadas. Também participa do programa de afiliados da Hotmart. Comprando por um link daqui, você paga o mesmo preço, e a comissão não muda o que escrevemos.`}
          </p>
        </div>

        {/* Agrupado por departamento, como o topo. Era uma lista corrida de
            duas colunas: com sete categorias dava para ler, com trinta vira
            parede. Havia antes um segundo bloco com "Comparar <categoria>"
            repetindo cada uma — o comparador está no topo de toda página de
            categoria e no fim de toda ficha, não precisa de entrada aqui. */}
        <nav aria-label="Categorias">
          <p className={titulo}>Produtos</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-5 gap-y-5">
            {grupos.map((g) => (
              <li key={g.slug}>
                <Link href={`/categorias#${g.slug}`} className="font-semibold text-white/95 hover:text-white">
                  {g.nome}
                </Link>
                <ul className="mt-1.5 space-y-1">
                  {g.itens.map((i) => (
                    <li key={i.slug}>
                      <Link href={`/categorias/${i.slug}`} className={link}>{i.nome}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-5">
            <Link href="/categorias" className="text-white underline">Ver todas as categorias</Link>
          </p>
        </nav>

        <nav aria-label="Conteúdo">
          <p className={titulo}>Conteúdo</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/guias" className={link}>Guias de compra</Link></li>
            <li><Link href="/comparativos" className={link}>Comparativos</Link></li>
            <li><Link href="/reviews" className={link}>Análises</Link></li>
            <li><Link href="/simulador" className={link}>Simulador</Link></li>
            <li><Link href="/cursos" className={link}>Cursos e e-books</Link></li>
          </ul>
        </nav>

        <nav aria-label="Institucional">
          <p className={titulo}>O site</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/transparencia" className={link}>Ranking de transparência</Link></li>
            <li><Link href="/metodologia" className={link}>Como avaliamos</Link></li>
            <li><Link href="/sobre" className={link}>O que este site é</Link></li>
            <li><Link href="/contato" className={link}>Contato</Link></li>
            <li><Link href="/privacidade" className={link}>Privacidade</Link></li>
            <li><a href={`mailto:${site.editor.contato}`} className={link}>{site.editor.contato}</a></li>
            {/* `rel="me"` diz que o perfil é da própria publicação. */}
            <li><a href={site.redes.instagram} rel="me noopener" target="_blank" className={link}>Instagram</a></li>
            <li><a href={site.redes.youtube} rel="me noopener" target="_blank" className={link}>YouTube</a></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-[var(--largura-ferramenta)] px-5 py-4 text-[0.8rem] text-white/75">
          © {new Date().getFullYear()} {site.nome} · Fichas oficiais dos fabricantes, sem teste próprio. Fotos: material oficial das marcas, removidas a pedido.
        </p>
      </div>
    </footer>
  );
}
