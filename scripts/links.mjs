#!/usr/bin/env node
/**
 * Miniaturas da página /links.
 *
 *   npm run links
 *
 * Entra: as cenas dos pins de decoração (`social/pinterest/decoracao/cenas/`,
 *        fora do repositório) e as capas dos posts do Instagram
 *        (`public/ig/<pasta>/capa.jpg` ou `01.jpg`).
 * Sai:   `public/links/pin/<id>.webp` (480 px) e `public/links/ig/<pasta>.webp`
 *        (240 px).
 *
 * A página funciona sem miniatura: item cuja imagem não existe sai só com o
 * texto. Por isso um Reel novo aparece em /links no dia em que é publicado,
 * mesmo que ninguém tenha rodado este script; a miniatura entra na próxima vez.
 *
 * Só refaz o que falta. Para refazer tudo, apague `public/links/`.
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PINS } from "./pins-decoracao-dados.mjs";

const RAIZ = process.cwd();
const CENAS = path.join(RAIZ, "social", "pinterest", "decoracao", "cenas");
const SAI_PIN = path.join(RAIZ, "public", "links", "pin");
const SAI_IG = path.join(RAIZ, "public", "links", "ig");
fs.mkdirSync(SAI_PIN, { recursive: true });
fs.mkdirSync(SAI_IG, { recursive: true });

let feitas = 0;
const faltam = [];

for (const p of PINS) {
  const destino = path.join(SAI_PIN, p.id + ".webp");
  if (fs.existsSync(destino)) continue;
  const origem = path.join(CENAS, p.id + ".png");
  if (!fs.existsSync(origem)) {
    faltam.push(p.id);
    continue;
  }
  // A cena é 2:3 e o assunto fica no meio: o recorte quadrado pega o centro.
  await sharp(origem).resize(480, 480, { fit: "cover" }).webp({ quality: 72 }).toFile(destino);
  feitas++;
}

const agenda = JSON.parse(fs.readFileSync(path.join(RAIZ, "ig", "agenda.json"), "utf8"));
for (const post of agenda.posts) {
  const destino = path.join(SAI_IG, post.pasta + ".webp");
  if (fs.existsSync(destino)) continue;
  const dir = path.join(RAIZ, "public", "ig", post.pasta);
  const origem = ["capa.jpg", "01.jpg"].map((n) => path.join(dir, n)).find((f) => fs.existsSync(f));
  if (!origem) {
    faltam.push(post.pasta);
    continue;
  }
  await sharp(origem).resize(240, 240, { fit: "cover", position: "top" }).webp({ quality: 70 }).toFile(destino);
  feitas++;
}

console.log(`${feitas} miniatura(s) nova(s).`);
if (faltam.length) console.log(`Sem imagem de origem: ${faltam.join(", ")}`);
