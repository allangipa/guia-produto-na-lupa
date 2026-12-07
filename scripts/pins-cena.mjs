#!/usr/bin/env node
/**
 * Pins de cena para as ANÁLISES (1000×1500): uma cena gerada por IA que vende
 * o uso (o café na xícara, não a ficha) e, por cima, as informações úteis que
 * a análise traz. O link vai para a análise no site, como nos pins de ficha.
 *
 *   node scripts/pins-cena.mjs
 *
 * Entra: `social/pinterest/cena/cenas/<id>.png` (a imagem gerada).
 * Sai:   `social/pinterest/cena/<id>.png` e `pins-cena.csv`.
 *
 * Nasceu em 06/12/2026: o Allan achou que o pin pago da Oster, só com texto
 * técnico, "não vende" — "uma cafeteira se vende mostrando um bom café e
 * informando coisas úteis".
 *
 * As regras dos pins de ficha continuam: sem preço, sem foto de produto (nem
 * da Amazon nem do fabricante), nunca dizer que testamos. Cada número das
 * linhas tem de estar no MDX da análise — o script para se não estiver.
 * A cena é ilustrativa: a peça diz "Imagem gerada por IA", e na publicação se
 * marca "modificado por IA".
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import React from "react";
import { ImageResponse } from "next/og.js";

const RAIZ = process.cwd();
const DIR = path.join(RAIZ, "social", "pinterest", "cena");
const DIR_CENAS = path.join(DIR, "cenas");
const DIR_FONTES = path.join(RAIZ, "scripts", ".fontes");

const L = 1000;
const A = 1500;
const COR = { tinta: "#f4f1ec", suave: "#d9d2c7", marca: "#f5c84b" };

const DIVULGACAO =
  "Contém link de afiliado: comprando pela análise, você paga o mesmo preço e o Guia Produto na Lupa recebe uma comissão. Imagem gerada por IA, ilustrativa.";

const PINS = [
  {
    id: "oster-ocaf300-cafe",
    cena: "cafe-c", // escolhida pelo Allan em 06/12/2026 (a, b e c geradas)
    slug: "oster-ocaf300",
    chapeu: "Cafeteira Oster OCAF300",
    titulo: "19 xícaras? São de cafezinho.",
    linhas: [
      "Xícara de 40 ml, a Oster escreve. Em caneca de 200 ml, dá quase 4.",
      "Filtro permanente lavável incluso: sem comprar filtro de papel.",
      "14 cm de largura: cabe em bancada pequena.",
    ],
    numeros: ["19", "40 ml", "200", "14"],
    pasta: "Café em casa: cafeteiras",
    tituloPin: "Cafeteira Oster OCAF300: quanto café rendem as 19 xícaras",
    descricao:
      "A cafeteira Oster OCAF300 anuncia 19 xícaras, e a própria Oster escreve que são xícaras de 40 ml: em caneca de 200 ml, quase quatro. Vem com filtro permanente lavável e tem 14 cm de largura. Boa para quem mora sozinho ou em dois. A análise da ficha oficial mostra o que falta, como corta-pingos.",
    alt: "Café coado fresco numa cafeteira elétrica compacta de inox com jarra de vidro, ao lado de duas canecas de café e de um filtro permanente de inox, de manhã. Imagem gerada por IA.",
  },
];

/* ---------------------------------------------------------------- fontes */

const UA_SEM_WOFF2 =
  "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/28.0 Safari/537.36";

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
    if (!url) throw new Error(`Nao consegui baixar a fonte ${nome}`);
    fs.writeFileSync(destino, Buffer.from(await (await fetch(url)).arrayBuffer()));
  }
  return fs.readFileSync(destino);
}

/* ------------------------------------------------------------- elementos */

const el = (tipo, estilo, filhos) => React.createElement(tipo, { style: estilo }, filhos);
const caixa = (estilo, filhos) => el("div", { display: "flex", flexDirection: "column", ...estilo }, filhos);
const texto = (conteudo, estilo) => el("div", estilo, conteudo);
const imagem = (src, estilo) => React.createElement("img", { src, style: estilo });

function pin(p, cena) {
  return caixa({ width: L, height: A, position: "relative", background: "#101418" }, [
    imagem(cena, { position: "absolute", top: 0, left: 0, width: L, height: A, objectFit: "cover" }),
    texto("IMAGEM GERADA POR IA · ILUSTRATIVA", {
      position: "absolute",
      top: 40,
      left: 40,
      fontFamily: "Mono",
      fontSize: 22,
      letterSpacing: 1,
      color: "#ffffff",
      background: "rgba(16,20,24,0.72)",
      padding: "10px 18px",
      borderRadius: 8,
    }),
    caixa(
      {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        padding: "200px 56px 48px",
        backgroundImage:
          "linear-gradient(180deg, rgba(16,20,24,0) 0%, rgba(16,20,24,0.80) 30%, rgba(16,20,24,0.95) 100%)",
        color: COR.tinta,
      },
      [
        texto(p.chapeu.toUpperCase(), {
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 24,
          letterSpacing: 3,
          color: COR.marca,
        }),
        texto(p.titulo, { fontFamily: "Fraunces", fontSize: 72, lineHeight: 1.05, marginTop: 14 }),
        caixa(
          { marginTop: 26 },
          p.linhas.map((l) =>
            el("div", { display: "flex", marginTop: 12 }, [
              texto("•", { fontFamily: "Archivo", fontSize: 30, color: COR.marca, width: 30 }),
              texto(l, { fontFamily: "Archivo", fontSize: 30, lineHeight: 1.3, flex: 1 }),
            ]),
          ),
        ),
        texto("Análise completa em guiaprodutonalupa.com.br · contém link de afiliado", {
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 22,
          color: COR.suave,
          marginTop: 30,
        }),
      ],
    ),
  ]);
}

/* --------------------------------------------------------------- execucao */

const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

async function main() {
  const fontes = [
    { name: "Archivo", data: await fonte("archivo-400", "Archivo:wght@400"), weight: 400, style: "normal" },
    { name: "Archivo", data: await fonte("archivo-600", "Archivo:wght@600"), weight: 600, style: "normal" },
    { name: "Fraunces", data: await fonte("fraunces-600", "Fraunces:opsz,wght@144,600"), weight: 600, style: "normal" },
    { name: "Mono", data: await fonte("mono-500", "IBM+Plex+Mono:wght@500"), weight: 500, style: "normal" },
  ];
  const so = process.argv[2];
  const linhas = [["arquivo", "titulo", "descricao", "link", "pasta", "texto alternativo"].map(csv).join(";")];

  for (const p of PINS) {
    const mdx = fs.readFileSync(path.join(RAIZ, "content", "reviews", p.slug + ".mdx"), "utf8");
    for (const n of p.numeros) {
      if (!mdx.includes(n)) throw new Error(`${p.id}: "${n}" não está na análise ${p.slug}`);
    }
    const desc = `${p.descricao} ${DIVULGACAO}`;
    if (p.tituloPin.length > 100) throw new Error(`${p.id}: título com ${p.tituloPin.length} car.`);
    if (desc.length > 500) throw new Error(`${p.id}: descrição com ${desc.length} car.`);
    const link = `https://guiaprodutonalupa.com.br/reviews/${p.slug}/?utm_source=pinterest&utm_medium=social&utm_campaign=${p.id}`;

    const cenas = so ? [so] : [p.cena];
    for (const c of cenas) {
      const origem = path.join(DIR_CENAS, c + ".png");
      if (!fs.existsSync(origem)) {
        console.log(`${p.id}: falta a cena ${path.relative(RAIZ, origem)}`);
        continue;
      }
      const jpg = await sharp(origem).resize(L, A, { fit: "cover" }).jpeg({ quality: 90 }).toBuffer();
      const img = new ImageResponse(pin(p, "data:image/jpeg;base64," + jpg.toString("base64")), {
        width: L,
        height: A,
        fonts: fontes,
      });
      const nome = so ? `${p.id}--${c}.png` : `${p.id}.png`;
      fs.writeFileSync(path.join(DIR, nome), Buffer.from(await img.arrayBuffer()));
      console.log(`${nome}  título ${p.tituloPin.length} car., descrição ${desc.length} car.`);
    }
    linhas.push([p.id + ".png", p.tituloPin, desc, link, p.pasta, p.alt].map(csv).join(";"));
  }
  fs.writeFileSync(path.join(DIR, "pins-cena.csv"), "﻿" + linhas.join("\r\n") + "\r\n", "utf8");
}

await main();
