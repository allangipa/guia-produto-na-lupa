"use client";

import { Icone } from "@/components/icones";

/**
 * Lupa na linha de navegação presa do celular, desde 05/12/2026.
 *
 * Naquele dia o cabeçalho do celular encolheu: só a navegação fica presa, e a
 * busca rola com a página. Quem estava no meio de um comparativo precisava
 * rolar tudo de volta para buscar. Este botão leva ao campo de busca do topo
 * e já põe o cursor nele.
 *
 * Não abre camada nem campo novo: é atalho para o campo que já existe, e só
 * anda quando o leitor toca. Salto direto, sem rolagem animada — o teclado
 * sobe na hora e uma animação por baixo dele só atrapalha.
 */
export function IrParaBusca() {
  return (
    <button
      type="button"
      aria-label="Ir para a busca"
      onClick={() => {
        const campo = document.querySelector<HTMLInputElement>("#busca-celular input");
        window.scrollTo({ top: 0, behavior: "instant" });
        campo?.focus({ preventScroll: true });
      }}
      className="pilula shrink-0 !px-2.5 md:hidden"
    >
      <Icone nome="lupa" className="h-4 w-4" />
    </button>
  );
}
