#!/usr/bin/env node
/**
 * Reels de mesa posta (1080×1920, 9:16) a partir das cenas dos pins de
 * decoração. Pedido do Allan em 07/12/2026: taças, talheres e pratos para as
 * festas de fim de ano, em Reels para o Instagram e pins para o Pinterest.
 *
 *   node scripts/reels-mesa.mjs
 *
 * Entra: `social/pinterest/decoracao/cenas/mesa-*.png`.
 * Sai:   `social/reels/<id>/` com os quadros PNG, o `<id>.mp4` e a
 *        `legenda.txt`.
 *
 * Mesmas regras dos pins de decoração: a cena é gerada por IA e diz isso na
 * tela o tempo todo; o produto é descrito pelo que o anúncio declara; nada
 * de preço. Sem música: o áudio se escolhe no próprio Instagram, que tem as
 * músicas licenciadas para Reels.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import React from "react";
import { ImageResponse } from "next/og.js";

const RAIZ = process.cwd();
const DIR_CENAS = path.join(RAIZ, "social", "pinterest", "decoracao", "cenas");
const DIR_SAIDA = path.join(RAIZ, "social", "reels");
const DIR_FONTES = path.join(RAIZ, "scripts", ".fontes");
const L = 1080;
const A = 1920;
const COR = { tinta: "#f4f1ec", suave: "#d9d2c7", marca: "#f5c84b" };
const SEG = 3.2; // segundos por quadro

const REELS = [
  {
    id: "reel-mesa-natal",
    capa: {
      cena: "mesa-01-tacas-diamond",
      chapeu: "Mesa de Natal",
      titulo: "Taça, talher e prato: os mais vendidos para a ceia",
      apoio: "Três itens de mesa entre os mais vendidos do Mercado Livre em dezembro",
    },
    itens: [
      { cena: "mesa-01-tacas-diamond", n: "1", titulo: "Taças de vidro lapidado", linha: "Jogo de 6 · 340 ml · 16,8 cm · vão à lava-louças" },
      { cena: "mesa-03-talheres-buzios", n: "2", titulo: "Faqueiro Tramontina Búzios", linha: "24 peças de aço inox · vão à lava-louças" },
      { cena: "mesa-05-jantar-unni", n: "3", titulo: "Jogo de jantar Oxford Unni Brisa", linha: "20 peças de cerâmica · pratos rasos, fundos, sobremesa e xícaras" },
    ],
    legenda:
      "Mesa de Natal com três dos itens de mesa mais vendidos do Mercado Livre neste mês:\n\n" +
      "1. Jogo de 6 taças de vidro lapidado Diamond, 340 ml, que vão à lava-louças\n" +
      "2. Faqueiro Tramontina Búzios, 24 peças de aço inox\n" +
      "3. Jogo de jantar e chá Oxford Unni Brisa, 20 peças de cerâmica\n\n" +
      "Os links estão na bio. As medidas são as que cada anúncio declara.\n\n" +
      "Imagens geradas por IA, ilustrativas: os itens das cenas são parecidos, não são os dos anúncios. Contém links de afiliado do Mercado Livre: comprando por eles, você paga o mesmo preço e o Guia Produto na Lupa recebe uma comissão.\n\n" +
      "#mesaposta #mesadenatal #natal #ceiadenatal #decoracaodenatal #taças #faqueiro #aparelhodejantar",
  },
  {
    id: "reel-mesa-reveillon",
    capa: {
      cena: "mesa-02-champanhe",
      chapeu: "Réveillon",
      titulo: "Mesa de Ano-Novo em branco, dourado e areia",
      apoio: "Três itens de mesa para a virada, entre os mais vendidos do Mercado Livre",
    },
    itens: [
      { cena: "mesa-02-champanhe", n: "1", titulo: "Taças de champanhe Bohemia", linha: "Jogo de 6 · cristal · 220 ml · 24 cm de altura" },
      { cena: "mesa-04-talheres-dourados", n: "2", titulo: "Faqueiro dourado", linha: "24 peças de inox na cor dourada · vem em maleta" },
      { cena: "mesa-06-pratos-ryo", n: "3", titulo: "Pratos Oxford Ryo Maresia", linha: "6 pratos rasos de porcelana · 27,5 cm · filete feito à mão" },
    ],
    legenda:
      "Mesa de Réveillon com três itens de mesa entre os mais vendidos do Mercado Livre:\n\n" +
      "1. Jogo de 6 taças de champanhe Bohemia, cristal, 220 ml\n" +
      "2. Faqueiro dourado de inox, 24 peças, com maleta\n" +
      "3. Jogo de 6 pratos rasos Oxford Ryo Maresia, porcelana, 27,5 cm\n\n" +
      "Os links estão na bio. As medidas são as que cada anúncio declara.\n\n" +
      "Imagens geradas por IA, ilustrativas: os itens das cenas são parecidos, não são os dos anúncios. Contém links de afiliado do Mercado Livre: comprando por eles, você paga o mesmo preço e o Guia Produto na Lupa recebe uma comissão.\n\n" +
      "#mesaposta #reveillon #anonovo #mesadereveillon #decoracaodeanonovo #tacasdechampanhe #faqueirodourado",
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
      await fetch("https://fonts.googleapis.com/css2?family=" + consulta, { headers: { "User-Agent": UA_SEM_WOFF2 } })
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
const texto = (c, estilo) => el("div", estilo, c);
const imagem = (src, estilo) => React.createElement("img", { src, style: estilo });

const tarja = () =>
  texto("IMAGEM GERADA POR IA · ILUSTRATIVA", {
    position: "absolute",
    top: 150,
    left: 60,
    fontFamily: "Mono",
    fontSize: 26,
    color: "#ffffff",
    background: "rgba(16,20,24,0.72)",
    padding: "10px 20px",
    borderRadius: 8,
  });

const rodape = (filhos) =>
  caixa(
    {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      padding: "260px 64px 300px",
      backgroundImage:
        "linear-gradient(180deg, rgba(16,20,24,0) 0%, rgba(16,20,24,0.82) 30%, rgba(16,20,24,0.95) 100%)",
      color: COR.tinta,
    },
    filhos,
  );

function quadroCapa(c, cena) {
  return caixa({ width: L, height: A, position: "relative", background: "#101418" }, [
    imagem(cena, { position: "absolute", top: 0, left: 0, width: L, height: A, objectFit: "cover" }),
    tarja(),
    rodape([
      texto(c.chapeu.toUpperCase(), { fontFamily: "Archivo", fontWeight: 600, fontSize: 32, letterSpacing: 4, color: COR.marca }),
      texto(c.titulo, { fontFamily: "Fraunces", fontSize: 84, lineHeight: 1.05, marginTop: 18 }),
      texto(c.apoio, { fontFamily: "Archivo", fontSize: 36, lineHeight: 1.3, color: COR.suave, marginTop: 24 }),
    ]),
  ]);
}

function quadroItem(it, cena) {
  return caixa({ width: L, height: A, position: "relative", background: "#101418" }, [
    imagem(cena, { position: "absolute", top: 0, left: 0, width: L, height: A, objectFit: "cover" }),
    tarja(),
    rodape([
      el("div", { display: "flex", alignItems: "center" }, [
        texto(it.n, {
          fontFamily: "Fraunces",
          fontSize: 56,
          color: "#101418",
          background: COR.marca,
          width: 84,
          height: 84,
          borderRadius: 42,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }),
        texto("Item parecido no link da bio", { fontFamily: "Archivo", fontWeight: 600, fontSize: 30, color: COR.marca, marginLeft: 24 }),
      ]),
      texto(it.titulo, { fontFamily: "Fraunces", fontSize: 76, lineHeight: 1.06, marginTop: 22 }),
      texto(it.linha, { fontFamily: "Archivo", fontSize: 38, lineHeight: 1.3, color: COR.suave, marginTop: 20 }),
      texto("Medidas declaradas pelo anúncio · contém link de afiliado", {
        fontFamily: "Archivo",
        fontSize: 26,
        color: COR.suave,
        marginTop: 26,
      }),
    ]),
  ]);
}

function quadroFim() {
  return caixa(
    { width: L, height: A, background: "#101418", color: COR.tinta, alignItems: "center", justifyContent: "center", padding: 80 },
    [
      texto("Os 3 links estão na bio", { fontFamily: "Fraunces", fontSize: 88, lineHeight: 1.05, textAlign: "center" }),
      texto("Guia Produto na Lupa", { fontFamily: "Archivo", fontWeight: 600, fontSize: 40, color: COR.marca, marginTop: 40 }),
      texto("Imagens geradas por IA, ilustrativas. Contém links de afiliado do Mercado Livre.", {
        fontFamily: "Archivo",
        fontSize: 30,
        lineHeight: 1.35,
        color: COR.suave,
        marginTop: 40,
        textAlign: "center",
      }),
    ],
  );
}

/* --------------------------------------------------------------- execucao */

async function cenaDataUrl(id) {
  const jpg = await sharp(path.join(DIR_CENAS, id + ".png")).resize(L, A, { fit: "cover" }).jpeg({ quality: 90 }).toBuffer();
  return "data:image/jpeg;base64," + jpg.toString("base64");
}

async function main() {
  const fontes = [
    { name: "Archivo", data: await fonte("archivo-400", "Archivo:wght@400"), weight: 400, style: "normal" },
    { name: "Archivo", data: await fonte("archivo-600", "Archivo:wght@600"), weight: 600, style: "normal" },
    { name: "Fraunces", data: await fonte("fraunces-600", "Fraunces:opsz,wght@144,600"), weight: 600, style: "normal" },
    { name: "Mono", data: await fonte("mono-500", "IBM+Plex+Mono:wght@500"), weight: 500, style: "normal" },
  ];
  const png = async (arvore, destino) => {
    const img = new ImageResponse(arvore, { width: L, height: A, fonts: fontes });
    fs.writeFileSync(destino, Buffer.from(await img.arrayBuffer()));
  };

  for (const r of REELS) {
    const dir = path.join(DIR_SAIDA, r.id);
    fs.mkdirSync(dir, { recursive: true });
    const quadros = [];
    const q = (n) => path.join(dir, `q${n}.png`);
    await png(quadroCapa(r.capa, await cenaDataUrl(r.capa.cena)), q(0));
    quadros.push(q(0));
    for (let i = 0; i < r.itens.length; i++) {
      await png(quadroItem(r.itens[i], await cenaDataUrl(r.itens[i].cena)), q(i + 1));
      quadros.push(q(i + 1));
    }
    await png(quadroFim(), q(r.itens.length + 1));
    quadros.push(q(r.itens.length + 1));

    // Cada quadro com um zoom lento (amplia 2x antes, para o zoompan não
    // tremer) e corte seco entre eles; 30 fps, H.264, sem áudio.
    const fps = 30;
    const n = Math.round(SEG * fps);
    const args = ["-nostdin", "-y", "-loglevel", "error"];
    quadros.forEach((f) => args.push("-i", f));
    const filtros = quadros
      .map(
        (_, i) =>
          `[${i}:v]scale=${L * 2}:${A * 2},zoompan=z='1+0.04*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=${L}x${A}:fps=${fps},setsar=1[v${i}]`,
      )
      .join(";");
    const concat = quadros.map((_, i) => `[v${i}]`).join("") + `concat=n=${quadros.length}:v=1:a=0,format=yuv420p[out]`;
    args.push("-filter_complex", `${filtros};${concat}`, "-map", "[out]", "-c:v", "libx264", "-crf", "20", "-preset", "medium");
    args.push(path.join(dir, r.id + ".mp4"));
    execFileSync("ffmpeg", args, { stdio: "inherit" });
    fs.writeFileSync(path.join(dir, "legenda.txt"), r.legenda + "\n", "utf8");
    console.log(`${r.id}.mp4  ${quadros.length} quadros, ${(quadros.length * SEG).toFixed(1)} s`);
  }
}

await main();
