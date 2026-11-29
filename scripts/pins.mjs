#!/usr/bin/env node
/**
 * Gera os pins do Pinterest (1000×1500, proporção 2:3) a partir das análises.
 *
 *   npm run pins                 # todos os da lista PINS
 *   npm run pins -- oster        # só os slugs que começam com "oster"
 *
 * Sai em `social/pinterest/`: um PNG por pin e `pins.csv` (separado por ";",
 * para abrir direto no Excel) com título, descrição, link e pasta de cada um.
 * A pasta `social/` é gerada e fica fora do Git, como a do carrossel.
 *
 * O pin aponta para a ANÁLISE no site, nunca direto para a Amazon. Três
 * motivos: a divulgação de afiliado e a fonte de cada número estão na página;
 * o domínio verificado no Pinterest só ganha atribuição pelo próprio link; e
 * a análise é onde o leitor chega decidido, que é o fluxo do site inteiro.
 *
 * Sem foto de produto, de propósito. A da Amazon não pode sair do Site (a
 * licença do Programa de Associados é só para o Site), e das marcas nenhuma
 * publica licença que cubra rede social (`docs/imagens-marcas.md`). O pin é
 * tipográfico, como os Reels: o número da ficha é a imagem.
 *
 * O que vem de cada PIN abaixo é edição (gancho, rótulo, pasta, texto do
 * Pinterest). O nome do produto e a lacuna saem do MDX. E todo número escrito
 * à mão no gancho ou nas pastilhas é conferido contra o texto da análise: se
 * não estiver lá, o script para. Número de fonte se copia, não se digita.
 */

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import sharp from "sharp";
import React from "react";
import { ImageResponse } from "next/og.js";

const RAIZ = process.cwd();
const DIR_SAIDA = path.join(RAIZ, "social", "pinterest");
const DIR_FONTES = path.join(RAIZ, "scripts", ".fontes");
const SITE = "https://guiaprodutonalupa.com.br";
const CAMPANHA = "pins-teste-1";

const L = 1000;
const A = 1500;

// Paleta de app/globals.css, a mesma repetida no carrossel. O verde claro e o
// amarelo são os dos Reels.
const COR = {
  faixa: "#101418",
  faixaTinta: "#eef3f2",
  faixaSuave: "#9fb2b1",
  acaoClara: "#6fc3b8",
  marca: "#f5c84b",
  cartao: "rgba(255,255,255,0.06)",
  borda: "rgba(255,255,255,0.14)",
};

const DIVULGACAO =
  "A página tem link de afiliado da Amazon: comprando por ele, você paga o mesmo preço e o site recebe uma comissão.";

/* --------------------------------------------------------------- os pins */

const PINS = [
  {
    slug: "philco-pfr2200p",
    rotulo: "Air fryer",
    gancho: "12 litros na caixa. Quantos cabem no cesto?",
    pastilhas: ["1800 W", "80 a 200 °C", "nove funções"],
    lacuna: 0,
    pasta: "Cozinha: air fryer e forno elétrico",
    titulo: "Air fryer Philco PFR2200P 12 litros: o que a ficha técnica diz e o que falta",
    descricao:
      "A air fryer forno Philco PFR2200P declara 12 litros, 1800 W e temperatura de 80 a 200 °C, com nove funções no painel digital. Não declara quantos litros cabem no cesto, até quanto vai o timer nem se a porta tem visor. Antes de comprar sua air fryer, veja a análise da ficha oficial, com fonte de cada número.",
    palavras: ["air fryer", "air fryer forno", "fritadeira sem óleo", "Philco", "air fryer 12 litros", "cozinha prática"],
  },
  {
    slug: "oster-ocaf300",
    rotulo: "Cafeteira",
    gancho: "19 xícaras que são 0,75 litro.",
    pastilhas: ["0,75 L", "600 W", "xícara de 40 ml"],
    lacuna: 0,
    pasta: "Café em casa: cafeteiras",
    titulo: "Cafeteira Oster OCAF300: 19 xícaras de 40 ml, ou menos de quatro canecas",
    descricao:
      "A cafeteira Oster OCAF300 tem jarra de 0,75 litro, 600 W e filtro permanente lavável. As 19 xícaras do anúncio são de 40 ml, e a Oster é das poucas que escrevem essa conta. Não declara se tem corta-pingos nem a temperatura da água. Veja a ficha técnica oficial comentada antes de escolher sua cafeteira elétrica.",
    palavras: ["cafeteira elétrica", "cafeteira Oster", "café coado", "cantinho do café", "cafeteira pequena"],
  },
  {
    slug: "kitchenaid-artisan-empire-red",
    rotulo: "Batedeira planetária",
    gancho: "Aguenta 1,1 kg de farinha. Quanto ela pesa, a ficha não diz.",
    pastilhas: ["4,83 L em inox", "10 velocidades", "275 W em 110 V"],
    lacuna: 0,
    pasta: "Confeitaria e pães: batedeiras",
    titulo: "Batedeira KitchenAid Artisan Empire Red: 1,1 kg de farinha e a ficha técnica",
    descricao:
      "A batedeira planetária KitchenAid Artisan declara tigela de 4,83 L em inox, dez velocidades e 1,1 kg de farinha, um dado que quase nenhuma marca publica. Não declara o peso nem as dimensões, num aparelho que mora na bancada. Para quem faz pão e bolo em casa: a análise da ficha oficial, com fontes.",
    palavras: ["batedeira planetária", "KitchenAid", "KitchenAid Artisan", "batedeira vermelha", "pão caseiro", "confeitaria"],
  },
  {
    slug: "motorola-moto-g35",
    rotulo: "Celular",
    gancho: "4K no destaque, Full HD na tabela.",
    pastilhas: ["5.000 mAh", "20 W na caixa", "120 Hz"],
    lacuna: 5,
    pasta: "Celulares: ficha técnica",
    titulo: "Moto g35 5G: ficha técnica, bateria de 5.000 mAh e carregador de 20 W na caixa",
    descricao:
      "O Moto g35 5G declara tela de 6,7\" a 120 Hz, bateria de 5.000 mAh, 256 GB e carregador de 20 W na caixa. A mesma página da Motorola promete vídeo em 4K no texto e declara Full HD na tabela, e avisa só no rodapé que ele não é resistente a água. Veja a análise da ficha antes de comprar seu celular.",
    palavras: ["Moto g35", "Motorola", "celular 5G", "celular custo-benefício", "ficha técnica celular"],
  },
  {
    slug: "electrolux-ll10x",
    rotulo: "Lava-louças",
    gancho: "9,5 litros de água por ciclo. E nenhum kWh.",
    pastilhas: ["10 serviços", "7 programas", "água a 70 °C"],
    lacuna: 0,
    pasta: "Casa e lavanderia: lava-louças",
    titulo: "Lava-louças Electrolux LL10X 10 serviços: água por ciclo e o consumo que falta",
    descricao:
      "A lava-louças de bancada Electrolux LL10X declara 10 serviços, 9,5 litros de água por ciclo, sete programas e água a 70 °C. Não declara o consumo de energia em kWh nem a classificação energética, a parte cara da conta. Antes de comprar sua lava-louças, veja o que a ficha oficial diz e o que deixa de fora.",
    palavras: ["lava-louças", "lava louças de bancada", "Electrolux", "cozinha organizada", "casa prática"],
  },
];

/* ---------------------------------------------------------------- fontes */

const UA_SEM_WOFF2 =
  "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/28.0 Safari/537.36";

/** Igual à do carrossel: WOFF do Google, guardado em `scripts/.fontes`. */
async function fonte(nome, consulta) {
  fs.mkdirSync(DIR_FONTES, { recursive: true });
  const destino = path.join(DIR_FONTES, nome + ".woff");
  if (!fs.existsSync(destino)) {
    const css = await (
      await fetch("https://fonts.googleapis.com/css2?family=" + consulta, {
        headers: { "User-Agent": UA_SEM_WOFF2 },
      })
    ).text();
    const url = (css.match(/url\((https:[^)]+\.(?:woff|ttf|otf))\)/) || [])[1];
    if (!url) throw new Error(`Nao consegui baixar a fonte ${nome}:\n${css.slice(0, 200)}`);
    fs.writeFileSync(destino, Buffer.from(await (await fetch(url)).arrayBuffer()));
    console.log(`  fonte baixada: ${nome}`);
  }
  return fs.readFileSync(destino);
}

/* ------------------------------------------------------------- conferência */

/**
 * Todo número do gancho e das pastilhas precisa existir no MDX da análise.
 * "1800", "0,75", "5.000" e "70" são procurados como estão; um número que
 * não aparece lá foi digitado de memória e o pin não sai.
 */
function conferirNumeros(pin, bruto) {
  const textos = [pin.gancho, ...pin.pastilhas, pin.titulo, pin.descricao];
  const faltam = [];
  for (const t of textos) {
    for (const n of t.match(/\d+(?:[.,]\d+)*/g) || []) {
      if (!bruto.includes(n)) faltam.push(n);
    }
  }
  if (faltam.length) {
    throw new Error(`${pin.slug}: número fora da análise: ${[...new Set(faltam)].join(", ")}`);
  }
  if (pin.titulo.length > 100) throw new Error(`${pin.slug}: título com ${pin.titulo.length} car. (máx. 100)`);
  const desc = descricaoCompleta(pin);
  if (desc.length > 500) throw new Error(`${pin.slug}: descrição com ${desc.length} car. (máx. 500)`);
}

/** A descrição que vai no Pinterest: o texto do pin mais a divulgação. */
function descricaoCompleta(pin) {
  return `${pin.descricao} ${DIVULGACAO}`;
}

function linkDe(pin) {
  return `${SITE}/reviews/${pin.slug}/?utm_source=pinterest&utm_medium=social&utm_campaign=${CAMPANHA}`;
}

/** Primeira frase da lacuna, sem a marcação do MDX: o pin tem espaço para uma. */
function primeiraFrase(t) {
  const limpo = String(t).replace(/[*][*](.+?)[*][*]/g, "$1");
  const corte = limpo.indexOf(". ");
  return corte > 0 ? limpo.slice(0, corte + 1) : limpo;
}

/* ------------------------------------------------------------- elementos */

const el = (tipo, estilo, filhos) => React.createElement(tipo, { style: estilo }, filhos);
const caixa = (estilo, filhos) => el("div", { display: "flex", flexDirection: "column", ...estilo }, filhos);
const linha = (estilo, filhos) => el("div", { display: "flex", flexDirection: "row", ...estilo }, filhos);
const texto = (conteudo, estilo) => el("div", estilo, conteudo);
const imagem = (src, estilo) => React.createElement("img", { src, style: estilo });

function pin(p, dados, emblema) {
  const marca = dados.produto.marca;
  const lacuna = primeiraFrase(dados.lacunas[p.lacuna]);

  return caixa(
    {
      width: L,
      height: A,
      padding: 72,
      paddingTop: 64,
      color: COR.faixaTinta,
      backgroundImage: "linear-gradient(160deg, #15302b 0%, #101418 55%, #0c0f11 100%)",
    },
    [
      // A marca no topo: no Pinterest a peça circula salva por outros, e o
      // nome do site precisa viajar dentro dela.
      linha({ alignItems: "center" }, [
        imagem(emblema, { width: 76, height: 76, borderRadius: 38 }),
        caixa({ marginLeft: 18 }, [
          texto("GUIA", { fontFamily: "Archivo", fontWeight: 600, fontSize: 18, letterSpacing: 4, color: COR.acaoClara }),
          texto("Produto na Lupa", { fontFamily: "Fraunces", fontSize: 36, lineHeight: 1.05 }),
        ]),
      ]),

      caixa({ flexGrow: 1, justifyContent: "center", paddingBottom: 24 }, [
      linha({}, [
        texto(`ANÁLISE DA FICHA · ${p.rotulo.toUpperCase()}`, {
          fontFamily: "Mono",
          fontSize: 24,
          letterSpacing: 1,
          color: COR.faixaSuave,
          background: COR.cartao,
          padding: "10px 20px",
          borderRadius: 8,
        }),
      ]),

      texto(p.gancho, {
        fontFamily: "Fraunces",
        fontSize: p.gancho.length > 44 ? 74 : 86,
        lineHeight: 1.06,
        marginTop: 36,
      }),
      texto(dados.produto.nome, {
        fontFamily: "Archivo",
        fontWeight: 600,
        fontSize: 34,
        color: COR.acaoClara,
        marginTop: 26,
      }),

      // As pastilhas: o que a ficha declara, em número.
      texto(`O que a ${marca} declara`, {
        fontFamily: "Archivo",
        fontWeight: 600,
        fontSize: 22,
        letterSpacing: 3,
        textTransform: "uppercase",
        color: COR.faixaSuave,
        marginTop: 56,
      }),
      linha({ marginTop: 18, flexWrap: "wrap" }, p.pastilhas.map((t) =>
        texto(t, {
          fontFamily: "Mono",
          fontSize: 36,
          padding: "16px 24px",
          marginRight: 16,
          marginBottom: 16,
          borderRadius: 14,
          background: COR.cartao,
          border: `2px solid ${COR.borda}`,
        }),
      )),

      // A lacuna é o produto editorial do site; no pin ela é o motivo do clique.
      caixa(
        {
          marginTop: 30,
          padding: "26px 30px",
          borderRadius: 18,
          borderLeft: `8px solid ${COR.marca}`,
          background: "rgba(245,200,75,0.08)",
        },
        [
          texto(`O que a ${marca} não informa`, {
            fontFamily: "Archivo",
            fontWeight: 600,
            fontSize: 22,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: COR.marca,
          }),
          texto(lacuna, { fontFamily: "Archivo", fontSize: 32, lineHeight: 1.35, marginTop: 10 }),
        ],
      ),
      ]),

      // Rodapé preso embaixo, com a divulgação: o pin leva para uma página
      // com link de afiliado, e isso fica dito na própria peça.
      caixa({}, [
        texto("Análise completa, com fonte de cada número:", {
          fontFamily: "Archivo",
          fontSize: 26,
          color: COR.faixaSuave,
        }),
        texto("guiaprodutonalupa.com.br", {
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 40,
          marginTop: 4,
        }),
        texto("Contém link de afiliado. Tudo sai da documentação oficial do fabricante.", {
          fontFamily: "Archivo",
          fontSize: 20,
          color: COR.faixaSuave,
          marginTop: 18,
        }),
      ]),
    ],
  );
}

/* --------------------------------------------------------------- execucao */

const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

async function main() {
  const alvo = process.argv[2];
  const lista = PINS.filter((p) => !alvo || p.slug.startsWith(alvo));
  if (!lista.length) {
    console.error(`Nenhum pin para "${alvo}".`);
    process.exitCode = 1;
    return;
  }

  console.log("fontes:");
  const fontes = [
    { name: "Archivo", data: await fonte("archivo-400", "Archivo:wght@400"), weight: 400, style: "normal" },
    { name: "Archivo", data: await fonte("archivo-600", "Archivo:wght@600"), weight: 600, style: "normal" },
    { name: "Fraunces", data: await fonte("fraunces-600", "Fraunces:opsz,wght@144,600"), weight: 600, style: "normal" },
    { name: "Mono", data: await fonte("mono-500", "IBM+Plex+Mono:wght@500"), weight: 500, style: "normal" },
  ];

  // O satori não lê WebP: o emblema vai convertido e embutido.
  const emblemaPng = await sharp(path.join(RAIZ, "public", "marca", "emblema-256.webp"))
    .resize(152, 152)
    .png()
    .toBuffer();
  const emblema = "data:image/png;base64," + emblemaPng.toString("base64");

  fs.mkdirSync(DIR_SAIDA, { recursive: true });
  const linhas = [
    ["arquivo", "titulo", "descricao", "link", "pasta", "palavras-chave", "texto alternativo"].map(csv).join(";"),
  ];

  for (const [i, p] of lista.entries()) {
    const bruto = fs.readFileSync(path.join(RAIZ, "content", "reviews", p.slug + ".mdx"), "utf8");
    const { data } = matter(bruto);
    conferirNumeros(p, bruto);

    const nome = `${String(PINS.indexOf(p) + 1).padStart(2, "0")}-${p.slug}.png`;
    const img = new ImageResponse(pin(p, data, emblema), { width: L, height: A, fonts: fontes });
    fs.writeFileSync(path.join(DIR_SAIDA, nome), Buffer.from(await img.arrayBuffer()));

    const alt = `Pin do Guia Produto na Lupa sobre ${data.produto.nome}: ${p.gancho} Números da ficha: ${p.pastilhas.join(", ")}.`;
    linhas.push(
      [nome, p.titulo, descricaoCompleta(p), linkDe(p), p.pasta, p.palavras.join(", "), alt].map(csv).join(";"),
    );
    console.log(`${nome}  título ${p.titulo.length} car., descrição ${descricaoCompleta(p).length} car.`);
  }

  // BOM para o Excel reconhecer UTF-8 e não estragar os acentos.
  fs.writeFileSync(path.join(DIR_SAIDA, "pins.csv"), "﻿" + linhas.join("\r\n") + "\r\n", "utf8");
  console.log(`\nPronto em social/pinterest/: ${lista.length} pins + pins.csv`);
}

await main();
