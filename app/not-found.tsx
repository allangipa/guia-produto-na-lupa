import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página não encontrada",
  description: "Este endereço não existe no Guia Produto na Lupa.",
};

/**
 * A 404 do site. Ate 29/11/2026 quem caia num endereco quebrado via a pagina
 * padrao do Next, em ingles e sem saida. Aqui ela diz o que houve e aponta
 * para os quatro lugares por onde quase toda visita continua.
 */
export default function NaoEncontrada() {
  const saidas = [
    { href: "/categorias", nome: "Categorias", texto: "Todas as fichas, por departamento." },
    { href: "/guias", nome: "Guias de compra", texto: "As escolhas de cada categoria, por perfil." },
    { href: "/comparativos", nome: "Comparativos", texto: "Dois produtos lado a lado, campo a campo." },
    { href: "/reviews", nome: "Análises", texto: "Um produto por vez, com nota por critério." },
  ];
  return (
    <div className="mx-auto max-w-[var(--largura-prosa)] px-5 py-12">
      <h1 className="font-titulo text-3xl tracking-tight">Página não encontrada</h1>
      <p className="mt-3 max-w-[62ch] text-lg text-tinta-suave">
        Este endereço não existe, ou a página mudou de lugar. O que você
        procurava provavelmente está em um destes caminhos.
      </p>
      <ul className="mt-8 divide-y divide-linha border-t border-linha">
        {saidas.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="group block py-5">
              <span className="block font-titulo text-xl leading-snug group-hover:text-acao-forte">
                {s.nome}
              </span>
              <span className="mt-1 block text-tinta-suave">{s.texto}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <Link
          href="/"
          className="underline decoration-linha underline-offset-4 hover:decoration-acao"
        >
          Voltar para a página inicial
        </Link>
      </p>
    </div>
  );
}
