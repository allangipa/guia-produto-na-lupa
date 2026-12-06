"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { site } from "@/lib/site";

/**
 * Faixa de consentimento do Google AdSense, e o carregador do script dele.
 *
 * Existe desde 02/10/2026, quando o Allan decidiu monetizar o site com AdSense,
 * igual aos outros sites dele (Vestígio Oculto, Arquitetura do Impossível,
 * Xadrez Bélico, viagemnalupa). Até ali a regra era "sem cookie, sem banner";
 * o histórico está no CLAUDE.md, seção "AdSense".
 *
 * Comportamento, o mesmo da referência do Arquitetura do Impossível:
 *
 * - O `adsbygoogle.js` NUNCA vai escrito no HTML: entra só por aqui, por JS.
 * - Sem escolha gravada, carrega de imediato (`BLOQUEIA = false`) e mostra a
 *   faixa. "Entendi" grava e mantém; "Recusar anúncios" grava, esconde e
 *   remove o script; nas próximas visitas ele não carrega.
 * - A escolha fica em localStorage (`gp-consentimento`), sempre em try/catch:
 *   navegação privada sem armazenamento só faz a faixa voltar na próxima vez.
 * - Europa/Reino Unido/Suíça: se a mensagem GDPR certificada do Google
 *   aparecer (`__tcfapi`) e disser que o GDPR se aplica, esta faixa sai da
 *   frente e quem pergunta é o Google.
 *
 * "Entendi" é sólido em tinta, não na cor de ação: o verde é só do botão de
 * loja, e a faixa aparece em toda página, inclusive nas que têm esse botão.
 *
 * A faixa não é pop-up no sentido que o site proíbe: não cobre o conteúdo,
 * não tem contagem, não volta depois de respondida e fecha com um toque.
 *
 * Compacta desde 17/10/2026: a versão anterior cobria um quinto da tela do
 * celular (cerca de 130 px) e escondia o segundo botão do herói da home. Uma
 * frase, texto menor, botões menores, e no celular os botões dividem a linha
 * com o texto quando cabem. Em 05/12/2026 ainda media 88 px em 375 de
 * largura (texto em três linhas, botões embaixo): no celular a frase e os
 * rótulos encurtaram para tudo caber numa faixa só; o desktop não mudou.
 *
 * Quando o script entra, desde 18/10/2026: no primeiro gesto do leitor
 * (rolagem, toque, tecla, mouse) ou ESPERA_MS depois do `load`, o que vier
 * antes. O adsbygoogle.js puxa um segundo arquivo de 165 KB e três iframes,
 * e num celular de entrada isso são centenas de milissegundos de thread
 * principal; carregado na hidratação ou logo no `load`, competia com a
 * página — o Lighthouse de 18/10 (Moto G, 4G lento) media 690 ms de
 * bloqueio, quase todo dele. Quem rola vê o anúncio como antes; quem sai sem
 * tocar na página não via de qualquer jeito.
 */

/** Teto para o anúncio entrar sem gesto nenhum, contado a partir do `load`. */
const ESPERA_MS = 4000;

const CHAVE = "gp-consentimento";
const BLOQUEIA = false;
const ID_SCRIPT = "ads-google";

type Escolha = "aceitar" | "recusar";

function ler(): string | null {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

function gravar(v: Escolha) {
  try {
    localStorage.setItem(CHAVE, v);
  } catch {
    // Sem armazenamento: vale para esta página, e a faixa volta na próxima.
  }
}

function carrega() {
  if (!site.adsense.pub || document.getElementById(ID_SCRIPT)) return;
  const s = document.createElement("script");
  s.id = ID_SCRIPT;
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${site.adsense.pub}`;
  document.head.appendChild(s);
}

function remove() {
  document.getElementById(ID_SCRIPT)?.remove();
}

type Tcf = (
  cmd: string,
  versao: number,
  cb: (tc: { gdprApplies?: boolean } | null, ok: boolean) => void,
) => void;

export function Consentimento() {
  const [visivel, setVisivel] = useState(false);
  const respondido = useRef(false);

  useEffect(() => {
    const escolha = ler();
    // Ver o docstring: primeiro gesto do leitor ou ESPERA_MS após o `load`.
    const gestos = ["scroll", "touchstart", "keydown", "pointerdown", "mousemove"] as const;
    let timer = 0;
    const quandoPuder = () => {
      window.clearTimeout(timer);
      gestos.forEach((g) => window.removeEventListener(g, quandoPuder));
      carrega();
    };
    const armar = () => {
      gestos.forEach((g) => window.addEventListener(g, quandoPuder, { once: true, passive: true }));
      timer = window.setTimeout(quandoPuder, ESPERA_MS);
    };
    if (escolha === "aceitar" || (escolha === null && !BLOQUEIA)) {
      if (document.readyState === "complete") armar();
      else window.addEventListener("load", armar, { once: true });
    }
    if (escolha !== null) return;

    setVisivel(true);

    // Mensagem GDPR do Google: polling de 250 ms por até 10 s.
    let n = 0;
    const t = window.setInterval(() => {
      const tcf = (window as unknown as { __tcfapi?: Tcf }).__tcfapi;
      if (typeof tcf === "function") {
        window.clearInterval(t);
        tcf("addEventListener", 2, (tc, ok) => {
          if (ok && tc?.gdprApplies && !respondido.current) setVisivel(false);
        });
      } else if (++n > 40) {
        window.clearInterval(t);
      }
    }, 250);
    return () => window.clearInterval(t);
  }, []);

  // Enquanto a faixa está à vista, o <html> leva `data-faixa-cookies`. A
  // barra de compra do celular (components/barra-compra.tsx) lê isso e fica
  // fora: as duas são presas ao pé da tela, e desde que a faixa encolheu
  // (05/12/2026) a barra, mais alta, aparecia pela metade por trás dela.
  useEffect(() => {
    const raiz = document.documentElement;
    if (visivel) raiz.setAttribute("data-faixa-cookies", "");
    else raiz.removeAttribute("data-faixa-cookies");
    return () => raiz.removeAttribute("data-faixa-cookies");
  }, [visivel]);

  function escolher(v: Escolha) {
    respondido.current = true;
    gravar(v);
    setVisivel(false);
    if (v === "aceitar") carrega();
    else remove();
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      hidden={!visivel}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-linha bg-papel/95 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-[var(--largura-ferramenta)] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2 sm:px-5">
        <p className="min-w-0 flex-1 text-[0.74rem] leading-snug text-tinta-suave sm:min-w-[14rem] sm:text-[0.78rem]">
          <span className="sm:hidden">Cookies de anúncios do Google.</span>
          <span className="hidden sm:inline">
            Cookies do Google AdSense para anúncios e medição de audiência, sem
            cadastro.
          </span>{" "}
          <Link href="/privacidade" className="text-tinta underline underline-offset-2">
            Privacidade
          </Link>
        </p>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={() => escolher("recusar")}
            aria-label="Recusar anúncios"
            className="botao botao-secundario !px-3 !py-1.5 text-[0.78rem]"
          >
            <span>Recusar<span className="hidden sm:inline"> anúncios</span></span>
          </button>
          <button
            type="button"
            onClick={() => escolher("aceitar")}
            className="botao bg-tinta !px-3.5 !py-1.5 text-[0.78rem] text-papel hover:opacity-90"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
