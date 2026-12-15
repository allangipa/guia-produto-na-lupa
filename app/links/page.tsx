import { JsonLd, schemaBreadcrumb } from "@/lib/schema";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Links dos posts",
  description:
    "As fichas, comparativos e guias citados nos posts do Instagram, do mais recente para o mais antigo.",
  alternates: { canonical: "/links" },
  robots: { index: false, follow: true },
};

/**
 * Página de destino do link da bio do Instagram.
 *
 * Cada reel termina em "o comparativo está no link da bio", e a bio só aceita
 * um endereço: esta página é a ponte entre os dois. A ordem é a dos posts, do
 * mais recente para o mais antigo, porque é nessa ordem que o visitante chega.
 *
 * `noindex` de propósito: é uma página de navegação para quem veio do
 * Instagram, não conteúdo para a busca. Indexada, competiria com os próprios
 * comparativos que ela lista.
 *
 * Posts sobre o mesmo assunto compartilham um item — power bank rendeu dois
 * reels (12 e 13/12) e um comparativo só.
 */
type ItemDaBio = {
  data: string;
  titulo: string;
  resumo: string;
  href: string;
};

const ITENS: ItemDaBio[] = [
  {
    data: "13 e 12 de dezembro",
    titulo: "Power bank: i2GO PRO ou Basike, os dois de 20.000 mAh",
    resumo:
      "Quantas cargas chegam ao celular, e qual dos dois publica o watt-hora que a ANAC usa na bagagem de mão.",
    href: "/comparativos/i2go-pro-20000-vs-basike-20000/",
  },
  {
    data: "11 e 9 de dezembro",
    titulo: "Fone: JBL Tune 530BT ou Philips TAH2209",
    resumo:
      "76 horas de bateria contra 25, e nenhuma das duas marcas diz em que volume mediu.",
    href: "/comparativos/jbl-tune-530bt-vs-philips-tah2209/",
  },
  {
    data: "6 de dezembro",
    titulo: "Smartwatch: Amazfit Active Max ou Balance 2",
    resumo:
      "3.000 nits contra 2.000 — e o que a letra miúda diz sobre o brilho abaixo de 30% de bateria.",
    href: "/comparativos/amazfit-active-max-vs-balance-2/",
  },
  {
    data: "5 de dezembro",
    titulo: "Guia de smartwatches: 6 ou 26 dias de bateria",
    resumo:
      "O mesmo relógio, nove regimes de autonomia na ficha do fabricante — e o anúncio escolhe o maior.",
    href: "/guias/smartwatches/",
  },
  {
    data: "4 de dezembro",
    titulo: "DVR: Intelbras MHDX 1304 ou Hikvision DS-7204HGHI-K1",
    resumo:
      "Um grava a câmera Full HD inteira, e o próprio datasheet avisa que esse modo desliga a detecção de pessoas.",
    href: "/comparativos/intelbras-mhdx-1304-vs-hikvision-ds-7204hghi-k1/",
  },
  {
    data: "2 de dezembro",
    titulo: "DVR: Intelbras MHDX 1308 ou MHDX 1008-C",
    resumo:
      "1080p cheio contra 1080p Lite: a câmera manda 1.920 pixels de largura e o gravador guarda 960.",
    href: "/comparativos/intelbras-mhdx-1308-vs-mhdx-1008-c/",
  },
  {
    data: "29 e 28 de novembro",
    titulo: "Geladeira: Brastemp BRM46MK ou Consul CRM44MB",
    resumo:
      "Oito centímetros a mais de altura para caber oito litros a menos, e o freezer que a ficha e a descrição contam diferente.",
    href: "/comparativos/brastemp-brm46mk-vs-consul-crm44mb/",
  },
];

const ATALHOS = [
  { href: "/comparar/", rotulo: "Comparar fichas" },
  { href: "/guias/", rotulo: "Guias de compra" },
  { href: "/comparativos/", rotulo: "Comparativos" },
  { href: "/simulador/", rotulo: "Simulador" },
  { href: "/categorias/", rotulo: "Todas as categorias" },
  { href: "/transparencia/", rotulo: "Transparência" },
];

export default function Links() {
  return (
    <div className="mx-auto max-w-[var(--largura-prosa)] px-5 py-12">
      <JsonLd
        data={schemaBreadcrumb([
          { nome: "Início", url: "/" },
          { nome: "Links dos posts", url: "/links" },
        ])}
      />

      <h1 className="font-titulo text-3xl tracking-tight">Links dos posts</h1>
      <p className="mt-4 text-tinta-suave">
        A ficha de cada produto que apareceu no Instagram, do post mais recente
        para o mais antigo. Cada link leva ao comparativo ou ao guia com os
        números oficiais do fabricante, campo a campo, e a fonte de cada um.
      </p>

      <ul className="mt-10 space-y-3">
        {ITENS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="cartao block p-5">
              <span className="titulo-ui text-xs uppercase tracking-wide text-tinta-suave">
                {item.data}
              </span>
              <h2 className="titulo-ui mt-1 text-base font-semibold">
                {item.titulo}
              </h2>
              <p className="mt-1 text-sm text-tinta-suave">{item.resumo}</p>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="titulo-ui mt-12 text-xs uppercase tracking-widest text-tinta-suave">
        O site inteiro
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {ATALHOS.map((atalho) => (
          <Link key={atalho.href} href={atalho.href} className="pilula">
            {atalho.rotulo}
          </Link>
        ))}
      </div>
    </div>
  );
}
