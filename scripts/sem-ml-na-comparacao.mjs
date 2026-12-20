// Trava pós-build: nenhuma página que põe produtos lado a lado pode levar
// link do Mercado Livre. Cláusula 5.3 dos Termos do Programa de Afiliados do
// Mercado Livre (mercadolivre.com.br/ajuda/30228), decisão do Allan em
// 20/12/2026. Ver LOJAS_FORA_DA_COMPARACAO em lib/site.ts.
//
// Roda sozinho depois de `npm run build` (script "postbuild"), inclusive no
// deploy: se sobrar link, a publicação para. O rodapé geral pode citar o
// programa pelo nome ("Mercado Livre", com espaço), e por isso o nome solto
// não conta; contam o link, a chave de loja e o botão.
import fs from "node:fs";
import path from "node:path";

const OUT = "out";
const ROTAS = ["comparativos", "comparar", "categorias", "simulador"];
const HOME = ["index.html", "index.txt", "__next.__PAGE__.txt"];
const PROIBIDO = /meli\.la|mercadolivre|mercadolibre|botao-ml|Comprar no Mercado Livre/i;

function arquivos(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return arquivos(p);
    return /\.(html|txt)$/.test(e.name) ? [p] : [];
  });
}

if (!fs.existsSync(OUT)) {
  console.log("sem-ml-na-comparacao: sem pasta out/, nada a conferir.");
  process.exit(0);
}

const lista = [
  ...ROTAS.flatMap((r) => arquivos(path.join(OUT, r))),
  ...HOME.map((f) => path.join(OUT, f)).filter((f) => fs.existsSync(f)),
];
const achados = lista.filter((f) => PROIBIDO.test(fs.readFileSync(f, "utf8")));

if (achados.length) {
  console.error(
    `Link do Mercado Livre em página de comparação (${achados.length} arquivos): ` +
      achados.slice(0, 8).join(", ") +
      ". A cláusula 5.3 dos termos de afiliado do Mercado Livre proíbe publicidade comparando produtos.",
  );
  process.exit(1);
}
console.log(`sem-ml-na-comparacao: ${lista.length} arquivos conferidos, nenhum link do Mercado Livre.`);
