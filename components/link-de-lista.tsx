"use client";

import type { ReactNode } from "react";
import { registrarClique } from "@/components/loja-cta";

/**
 * O link de afiliado de um item da página /links.
 *
 * Existe à parte do `LojaCta` porque lá o link sai da base de produtos, e aqui
 * ele é o do pin: um item de decoração do Mercado Livre que não tem ficha no
 * site. O clique é medido do mesmo jeito, com a posição "links".
 */
export function LinkDeLista({
  href,
  loja,
  item,
  className,
  children,
}: {
  href: string;
  loja: string;
  item: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      rel="sponsored nofollow noopener"
      target="_blank"
      onClick={() => registrarClique(loja, item, "links")}
      className={className}
    >
      {children}
    </a>
  );
}
