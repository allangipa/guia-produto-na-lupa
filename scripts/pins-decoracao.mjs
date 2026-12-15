#!/usr/bin/env node
/**
 * Pins de decoração do Pinterest (1000×1500): uma cena gerada por IA e um
 * produto real do Mercado Livre no link do pin.
 *
 *   node scripts/pins-decoracao.mjs
 *
 * Entra: `social/pinterest/decoracao/cenas/<id>.png` (a imagem gerada).
 * Sai:   `social/pinterest/decoracao/<id>.png` e `pins-decoracao.csv`.
 *
 * É outra coisa que os pins de ficha (`scripts/pins.mjs`), e as regras são
 * outras por isso:
 *
 * - A cena é INSPIRAÇÃO, não foto do produto. A IA não desenha o item do
 *   anúncio; desenha um parecido, descrito pelo que o anúncio declara (cor,
 *   formato, medida). Por isso a peça leva "Imagem gerada por IA, ilustrativa"
 *   no topo, o texto fala em "item parecido", e na publicação se marca
 *   "modificado por IA".
 * - O link do pin vai direto ao Mercado Livre, com o link de afiliado gerado
 *   na barra de Afiliados, intacto (o programa não aceita link alterado).
 *   Sem link, o pin não sai: o campo fica vazio na planilha e o script avisa.
 * - Nada de preço nem de nota de comprador na peça: os dois mudam, e a nota
 *   é de terceiro.
 * - Descrição do produto pelo que o anúncio declara. "Linho" no nome de uma
 *   estampa não é linho no material; quando o anúncio diz poliéster, o pin
 *   não diz linho.
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import React from "react";
import { ImageResponse } from "next/og.js";
import { PINS } from "./pins-decoracao-dados.mjs";

const RAIZ = process.cwd();
const DIR = path.join(RAIZ, "social", "pinterest", "decoracao");
const DIR_CENAS = path.join(DIR, "cenas");
const DIR_FONTES = path.join(RAIZ, "scripts", ".fontes");

const L = 1000;
const A = 1500;

const COR = {
  tinta: "#f4f1ec",
  suave: "#d9d2c7",
  faixa: "rgba(16,20,24,0.0)",
  marca: "#f5c84b",
};

const DIVULGACAO =
  "Contém link de afiliado do Mercado Livre: comprando por ele, você paga o mesmo preço e o Guia Produto na Lupa recebe uma comissão. Imagem gerada por IA, ilustrativa: o item da foto é parecido, não é o do anúncio.";

/* --------------------------------------------------------------- os pins */

// Os dados moram em `pins-decoracao-dados.mjs`, que a página /links também lê.

/* ---------------------------------------------------------------- fontes */

const UA_SEM_WOFF2 =
  "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/28.0 Safari/537.36";

/** Igual à do carrossel e à dos pins de ficha. */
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

    // A tarja fica no topo e é a primeira coisa lida: a cena não é foto do produto.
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

    // Faixa de baixo em degradê: o texto precisa ler sobre qualquer cena.
    caixa(
      {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        padding: "160px 56px 48px",
        backgroundImage:
          "linear-gradient(180deg, rgba(16,20,24,0) 0%, rgba(16,20,24,0.78) 32%, rgba(16,20,24,0.94) 100%)",
        color: COR.tinta,
      },
      [
        texto(p.chapeu.toUpperCase(), {
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: 3,
          color: COR.marca,
        }),
        texto(p.titulo, { fontFamily: "Fraunces", fontSize: 64, lineHeight: 1.08, marginTop: 14 }),
        texto(`Item parecido: ${p.item}`, {
          fontFamily: "Archivo",
          fontSize: 27,
          lineHeight: 1.35,
          color: COR.suave,
          marginTop: 20,
        }),
        texto("guiaprodutonalupa.com.br · contém link de afiliado", {
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 22,
          color: COR.suave,
          marginTop: 26,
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

  const linhas = [
    ["arquivo", "titulo", "descricao", "link", "pasta", "texto alternativo", "anuncio"].map(csv).join(";"),
  ];
  const semLink = [];

  for (const p of PINS) {
    const origem = path.join(DIR_CENAS, p.id + ".png");
    if (!fs.existsSync(origem)) {
      console.log(`${p.id}: falta a cena em ${path.relative(RAIZ, origem)}`);
      continue;
    }
    // A cena entra recortada em 2:3 e em JPEG embutido: o satori não lê disco.
    const jpg = await sharp(origem).resize(L, A, { fit: "cover" }).jpeg({ quality: 90 }).toBuffer();
    const cena = "data:image/jpeg;base64," + jpg.toString("base64");

    const desc = `${p.descricao} ${DIVULGACAO}`;
    if (p.tituloPin.length > 100) throw new Error(`${p.id}: título com ${p.tituloPin.length} car.`);
    if (desc.length > 500) throw new Error(`${p.id}: descrição com ${desc.length} car.`);
    if (!p.link) semLink.push(p.id);

    const img = new ImageResponse(pin(p, cena), { width: L, height: A, fonts: fontes });
    fs.writeFileSync(path.join(DIR, p.id + ".png"), Buffer.from(await img.arrayBuffer()));
    linhas.push([p.id + ".png", p.tituloPin, desc, p.link, p.pasta, p.alt, p.anuncio].map(csv).join(";"));
    console.log(`${p.id}.png  título ${p.tituloPin.length} car., descrição ${desc.length} car.`);
  }

  fs.writeFileSync(path.join(DIR, "pins-decoracao.csv"), "﻿" + linhas.join("\r\n") + "\r\n", "utf8");
  if (semLink.length) console.log(`\nSem link de afiliado ainda (não publicar): ${semLink.join(", ")}`);
}

await main();
