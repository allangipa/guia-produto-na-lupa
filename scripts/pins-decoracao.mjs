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

const PINS = [
  {
    id: "sala-01-tapete",
    chapeu: "Ideia de decoração · sala",
    titulo: "Sala clara em areia, madeira e um tapete felpudo",
    item: "Tapete felpudo bege-mesclado, 2 m × 1,5 m, lavável e antiderrapante",
    anuncio: "https://www.mercadolivre.com.br/p/MLB39156440",
    link: "https://meli.la/1wXjfHX",
    pasta: "Ideias de decoração: sala",
    tituloPin: "Sala clara em tons de areia e madeira, com tapete felpudo bege",
    descricao:
      "Ideia de sala clara: tons de areia, madeira e um tapete felpudo bege-mesclado para deixar o chão macio. O tapete parecido do link mede 2 m × 1,5 m, tem pelo alto de 4 cm, é lavável e antiderrapante, pelo anúncio.",
    alt: "Sala clara em tons de areia com sofá off-white, mesa de centro de madeira clara e tapete felpudo bege. Imagem gerada por IA.",
  },
  {
    id: "sala-02-luminaria",
    chapeu: "Ideia de decoração · canto de leitura",
    titulo: "Canto de leitura com poltrona e luz de braço articulado",
    item: "Luminária de piso preta articulada, 1,75 m, soquete E27",
    anuncio: "https://www.mercadolivre.com.br/p/MLB26591827",
    link: "https://meli.la/32qptMQ",
    pasta: "Ideias de decoração: sala",
    tituloPin: "Canto de leitura na sala: poltrona e luminária de piso articulada preta",
    descricao:
      "Ideia para um canto de leitura na sala: poltrona confortável, mesinha de apoio e uma luminária de piso de braço articulado para mirar a luz no livro. A luminária parecida do link é preta, tem 1,75 m e soquete E27, e vem sem lâmpada, pelo anúncio.",
    alt: "Canto de leitura com poltrona bege, mesa de apoio e luminária de piso preta de braço articulado. Imagem gerada por IA.",
  },
  {
    id: "sala-03-almofadas",
    chapeu: "Ideia de decoração · sofá",
    titulo: "Sofá neutro com almofadas em cru e verde",
    item: "Kit 4 capas de almofada 43 × 43 cm, estampa linho e bouclê, cru e verde",
    anuncio: "https://www.mercadolivre.com.br/p/MLB68260819",
    link: "https://meli.la/2wRt8m1",
    pasta: "Ideias de decoração: sala",
    tituloPin: "Almofadas em cru e verde para sofá neutro: ideia de decoração boho",
    descricao:
      "Ideia para renovar o sofá sem trocar o sofá: almofadas em cru e verde, com textura bouclê, sobre um tecido neutro. O kit parecido do link tem 4 capas de 43 × 43 cm, com zíper e laváveis na máquina; o anúncio declara poliéster.",
    alt: "Sofá bege-acinzentado com almofadas em cru e verde-oliva, manta verde e vaso de cerâmica. Imagem gerada por IA.",
  },

  // Natal: salas decoradas (pedido do Allan em 29/11/2026). O Trends do
  // Brasil mostrava pisca-pisca, árvore e porta decorada crescendo no mês.
  {
    id: "natal-01-arvore",
    chapeu: "Sala de Natal",
    titulo: "Sala de Natal com árvore cheia de 1,80 m",
    item: "Árvore de Natal pinheiro verde 1,80 m, 800 galhos, base de metal, sem luzes",
    anuncio: "https://www.mercadolivre.com.br/p/MLB51763291",
    link: "https://meli.la/2cQJn1S",
    pasta: "Decoração de Natal",
    tituloPin: "Sala de Natal com árvore de 1,80 m cheia: ideia de decoração natalina",
    descricao:
      "Ideia de sala de Natal: uma árvore cheia de 1,80 m perto do sofá, luz quente e presentes embaixo. A árvore parecida do link tem 1,80 m, 800 galhos, base de metal de 45 cm e é desmontável; vem sem luzes e sem enfeites, pelo anúncio.",
    alt: "Sala aconchegante à noite com árvore de Natal verde cheia, enfeitada com luzes quentes e bolas douradas e vermelhas. Imagem gerada por IA.",
  },
  {
    id: "natal-02-cortina-luz",
    chapeu: "Sala de Natal",
    titulo: "Cortina de luz na janela da sala",
    item: "Cortina de LED fio de fada 3 m × 3 m, 300 luzes, branco quente",
    anuncio: "https://www.mercadolivre.com.br/p/MLB79732072",
    link: "https://meli.la/1yxwic1",
    pasta: "Decoração de Natal",
    tituloPin: "Cortina de luz de LED na janela: sala de Natal aconchegante",
    descricao:
      "Ideia de sala de Natal: uma cortina de luz de fio de fada na janela, atrás do sofá, para a sala ficar acesa à noite. A cortina parecida do link tem 300 LEDs em branco quente e 3 m × 3 m, pelo anúncio.",
    alt: "Sala à noite com cortina de luzes de LED quentes cobrindo a janela atrás de um sofá cinza claro. Imagem gerada por IA.",
  },
  {
    id: "natal-03-guirlandas",
    chapeu: "Sala de Natal",
    titulo: "Natal simples: duas guirlandas na parede",
    item: "Kit 2 guirlandas de Natal verdes com laço, cerca de 25 cm",
    anuncio: "https://www.mercadolivre.com.br/p/MLB79127299",
    link: "https://meli.la/2iW4GQS",
    pasta: "Decoração de Natal",
    tituloPin: "Decoração de Natal simples: duas guirlandas na parede da sala",
    descricao:
      "Ideia de Natal simples para a sala: duas guirlandas pequenas lado a lado na parede, sobre um aparador com velas e galhos de pinheiro. O kit parecido do link traz 2 guirlandas verdes com laço, de cerca de 25 cm de diâmetro, pelo anúncio.",
    alt: "Duas guirlandas verdes com laço vermelho penduradas na parede branca sobre um aparador de madeira com velas. Imagem gerada por IA.",
  },

  // Quarto: a busca de decoração com mais volume no Trends do Brasil.
  {
    id: "quarto-01-abajur",
    chapeu: "Ideia de decoração · quarto",
    titulo: "Quarto calmo com luz quente na cabeceira",
    item: "Abajur de mesa com base de madeira escura e cúpula branca, 34 cm, E27",
    anuncio: "https://www.mercadolivre.com.br/p/MLB50262611",
    link: "https://meli.la/2AEPPWC",
    pasta: "Ideias de decoração: quarto",
    tituloPin: "Quarto aconchegante: abajur de madeira com cúpula branca na cabeceira",
    descricao:
      "Ideia para deixar o quarto mais calmo à noite: luz quente e baixa na mesa de cabeceira, roupa de cama clara e uma manta. O abajur parecido do link tem 34 cm, estrutura de MDF marrom-escuro, cúpula branca e soquete E27, pelo anúncio.",
    alt: "Quarto à noite com abajur de base de madeira escura e cúpula branca aceso na mesa de cabeceira. Imagem gerada por IA.",
  },
  {
    id: "quarto-02-blackout",
    chapeu: "Ideia de decoração · quarto",
    titulo: "Cortina blackout: o quarto escuro de manhã",
    item: "Cortina blackout gelo, 3 m × 2,8 m, lisa",
    anuncio: "https://www.mercadolivre.com.br/p/MLB29614964",
    link: "https://meli.la/1SB9D9u",
    pasta: "Ideias de decoração: quarto",
    tituloPin: "Cortina blackout no quarto: escuro de manhã, cor clara na parede",
    descricao:
      "Ideia para quem acorda com o sol no rosto: cortina blackout longa, em cor clara, que fecha a janela inteira sem escurecer a decoração. A cortina parecida do link é cor gelo, lisa, de 3 m de largura por 2,8 m de altura, em poliéster, pelo anúncio.",
    alt: "Quarto com cortinas blackout longas cor gelo quase fechadas e uma faixa de sol entrando no meio. Imagem gerada por IA.",
  },
  {
    id: "quarto-03-quadros",
    chapeu: "Ideia de decoração · quarto",
    titulo: "Três quadros sobre a cama, em tons de areia",
    item: "Kit 3 quadros abstratos florais bege, 60 × 40 cm, moldura de madeira",
    anuncio: "https://produto.mercadolivre.com.br/MLB-3360738143",
    link: "https://meli.la/2RoJ9jB",
    pasta: "Ideias de decoração: quarto",
    tituloPin: "Quadros para quarto: trio boho em bege sobre a cama",
    descricao:
      "Ideia para a parede vazia acima da cama: três quadros lado a lado em tons de areia e bege, no estilo boho. O kit parecido do link tem 3 quadros abstratos de flores de 60 × 40 cm, com moldura de madeira e sem vidro, pelo anúncio.",
    alt: "Quarto boho com três quadros abstratos em tons de bege sobre a cama e roupa de cama creme. Imagem gerada por IA.",
  },

  // Cozinha e banheiro (Allan, 29/11/2026). No Trends do Brasil, "cozinha" é a
  // quarta busca de decoração em volume e "banheiro", a sexta.
  {
    id: "cozinha-01-potes",
    chapeu: "Ideia de decoração · cozinha",
    titulo: "Bancada organizada com potes de vidro e tampa de bambu",
    item: "Kit 3 potes de vidro herméticos com tampa de bambu, 1,4 L cada",
    anuncio: "https://www.mercadolivre.com.br/p/MLB64971437",
    link: "https://meli.la/2H7ep1K",
    pasta: "Ideias de decoração: cozinha",
    tituloPin: "Cozinha organizada: potes de vidro com tampa de bambu na bancada",
    descricao:
      "Ideia para a bancada da cozinha: mantimentos à vista em potes de vidro iguais, com tampa de bambu. O kit parecido do link tem 3 potes redondos de vidro de 1,4 L, herméticos, que vão ao micro-ondas e à lava-louças, pelo anúncio.",
    alt: "Bancada clara com três potes altos de vidro e tampa de bambu com macarrão, arroz e café. Imagem gerada por IA.",
  },
  {
    id: "cozinha-02-utensilios",
    chapeu: "Ideia de decoração · cozinha",
    titulo: "Utensílios pretos com cabo de madeira ao lado do fogão",
    item: "Kit 12 utensílios de silicone preto com cabo de madeira",
    anuncio: "https://www.mercadolivre.com.br/p/MLB57714103",
    link: "https://meli.la/1JAD4kp",
    pasta: "Ideias de decoração: cozinha",
    tituloPin: "Utensílios de silicone com cabo de madeira: cozinha bonita e prática",
    descricao:
      "Ideia para a cozinha ficar bonita até no fogão: utensílios do mesmo jogo num pote ao lado das panelas. O kit parecido do link tem 12 utensílios de silicone preto com cabo de madeira; o anúncio diz que não vão à lava-louças.",
    alt: "Utensílios de silicone preto com cabo de madeira num pote de cerâmica ao lado do fogão. Imagem gerada por IA.",
  },
  {
    id: "cozinha-03-temperos",
    chapeu: "Ideia de decoração · cozinha",
    titulo: "Temperos à mão num porta-temperos giratório",
    item: "Porta-temperos giratório preto com 12 potes de vidro de 85 ml",
    anuncio: "https://www.mercadolivre.com.br/p/MLB71570644",
    link: "https://meli.la/222zXEp",
    pasta: "Ideias de decoração: cozinha",
    tituloPin: "Porta-temperos giratório com potes de vidro: cozinha organizada",
    descricao:
      "Ideia para os temperos não sumirem no armário: um porta-temperos giratório na bancada, perto do fogão. O parecido do link é preto, gira, tem estrutura de plástico e 12 potes de vidro de 85 ml, pelo anúncio.",
    alt: "Porta-temperos giratório preto com doze potes de vidro de temperos coloridos na bancada. Imagem gerada por IA.",
  },
  {
    id: "banheiro-01-toalhas",
    chapeu: "Ideia de decoração · banheiro",
    titulo: "Banheiro com cara de hotel: toalhas em creme e marrom",
    item: "Jogo de 4 toalhas de algodão, banho 70 × 135 cm, vanilla e marrom",
    anuncio: "https://www.mercadolivre.com.br/p/MLB54076558",
    link: "https://meli.la/21msP1d",
    pasta: "Ideias de decoração: banheiro",
    tituloPin: "Banheiro com cara de hotel: jogo de toalhas em creme e marrom",
    descricao:
      "Ideia para o banheiro parecer de hotel: toalhas grossas em tons quentes, dobradas à vista num banquinho de madeira. O jogo parecido do link tem 4 toalhas de algodão nas cores vanilla e marrom, com toalha de banho de 70 × 135 cm, pelo anúncio.",
    alt: "Banheiro claro com toalhas creme e marrom dobradas num banquinho de madeira e uma pendurada. Imagem gerada por IA.",
  },
  {
    id: "banheiro-02-kit-bambu",
    chapeu: "Ideia de decoração · banheiro",
    titulo: "Pia combinando: kit branco com bambu",
    item: "Kit banheiro 6 peças, branco com bambu (saboneteira, porta-escova, lixeira…)",
    anuncio: "https://www.mercadolivre.com.br/p/MLB61425454",
    link: "https://meli.la/1uNdqpV",
    pasta: "Ideias de decoração: banheiro",
    tituloPin: "Kit de banheiro branco com bambu: pia organizada e combinando",
    descricao:
      "Ideia para a pia do banheiro: todos os acessórios do mesmo jogo, em branco com detalhe de bambu. O kit parecido do link tem 6 peças, entre elas saboneteira, dispensador de sabonete líquido, porta-escova, copo e lixeira, pelo anúncio.",
    alt: "Bancada de banheiro com acessórios brancos com tampa de bambu e espelho redondo. Imagem gerada por IA.",
  },
  {
    id: "banheiro-03-tapetes",
    chapeu: "Ideia de decoração · banheiro",
    titulo: "Tapete macio na saída do box",
    item: "Kit 2 tapetes de banheiro chenille cinza, 58 × 38 cm, antiderrapantes",
    anuncio: "https://www.mercadolivre.com.br/p/MLB53221577",
    link: "https://meli.la/1m2KwBj",
    pasta: "Ideias de decoração: banheiro",
    tituloPin: "Tapete de banheiro chenille cinza: macio na saída do box",
    descricao:
      "Ideia simples para o banheiro: um tapete fofo na saída do box e outro igual na frente da pia. O kit parecido do link tem 2 tapetes chenille cinza de 58 × 38 cm, antiderrapantes e laváveis na máquina, pelo anúncio.",
    alt: "Tapete de banheiro cinza de chenille felpudo no piso claro em frente ao box. Imagem gerada por IA.",
  },

  // Varanda e home office (Allan, 29/11/2026).
  {
    id: "varanda-01-varal-luz",
    chapeu: "Ideia de decoração · varanda",
    titulo: "Varanda acesa à noite com varal de luz",
    item: "Varal de luz 20 m com lâmpadas bolinha de 15 W, branco quente, 127 V",
    anuncio: "https://www.mercadolivre.com.br/p/MLB42780086",
    link: "https://meli.la/2HJqDLT",
    pasta: "Ideias de decoração: varanda",
    tituloPin: "Varal de luz na varanda: lâmpadas bolinha em branco quente",
    descricao:
      "Ideia para usar a varanda à noite: um varal de luz com lâmpadas bolinha em branco quente, em laços sobre a mesa. O varal parecido do link tem 20 m, lâmpadas incandescentes de 15 W, soquete E27 e luz de 3.000 K, na versão 127 V, pelo anúncio.",
    alt: "Varanda de apartamento ao anoitecer com varal de lâmpadas bolinha acesas sobre uma mesinha de madeira. Imagem gerada por IA.",
  },
  {
    id: "varanda-02-rede",
    chapeu: "Ideia de decoração · varanda",
    titulo: "Rede verde na varanda para a tarde de domingo",
    item: "Rede de descanso casal verde, algodão, 4,4 × 1,6 m, até 350 kg",
    anuncio: "https://www.mercadolivre.com.br/p/MLB25859820",
    link: "https://meli.la/1GehVJo",
    pasta: "Ideias de decoração: varanda",
    tituloPin: "Rede de descanso na varanda: rede casal verde de algodão",
    descricao:
      "Ideia para a varanda virar lugar de descanso: uma rede grande entre dois pilares, com almofada e um livro. A rede parecida do link é casal, verde, de algodão, mede 4,4 × 1,6 m e aguenta até 350 kg; vem sem kit de instalação, pelo anúncio.",
    alt: "Varanda com rede verde de algodão pendurada entre pilares de madeira, plantas e luz de fim de tarde. Imagem gerada por IA.",
  },
  {
    id: "varanda-03-vasos",
    chapeu: "Ideia de decoração · varanda",
    titulo: "Horta de temperos na varanda do apartamento",
    item: "Kit 6 vasos autoirrigáveis pequenos (N2), pretos",
    anuncio: "https://www.mercadolivre.com.br/p/MLB2089062146",
    link: "https://meli.la/1ZxzEXL",
    pasta: "Ideias de decoração: varanda",
    tituloPin: "Horta na varanda do apartamento: vasos autoirrigáveis pretos",
    descricao:
      "Ideia para ter temperos frescos em pouco espaço: uma fileira de vasos iguais na prateleira da varanda. O kit parecido do link tem 6 vasos autoirrigáveis pequenos, tamanho N2, na cor preta; vem sem sementes, pelo anúncio.",
    alt: "Prateleira de varanda com seis vasos pretos pequenos de manjericão, alecrim, hortelã e outros temperos. Imagem gerada por IA.",
  },
  {
    id: "office-01-luminaria",
    chapeu: "Ideia de decoração · home office",
    titulo: "Luz na mesa certa para trabalhar à noite",
    item: "Luminária de mesa LED branca, articulável, dobrável, recarregável por USB",
    anuncio: "https://www.mercadolivre.com.br/p/MLB54284318",
    link: "https://meli.la/2nLqxtx",
    pasta: "Ideias de decoração: home office",
    tituloPin: "Home office: luminária de mesa LED articulável e recarregável",
    descricao:
      "Ideia para o home office que vai até a noite: uma luminária pequena de braço articulado, mirando o caderno e o teclado. A luminária parecida do link é branca, de LED, dobrável, recarregável por USB e com toque, pelo anúncio.",
    alt: "Mesa de home office à noite com luminária de mesa branca articulada iluminando caderno e teclado. Imagem gerada por IA.",
  },
  {
    id: "office-02-suporte",
    chapeu: "Ideia de decoração · home office",
    titulo: "Notebook na altura dos olhos",
    item: "Suporte de notebook em alumínio prateado, dobrável, 6 posições",
    anuncio: "https://www.mercadolivre.com.br/p/MLB27065699",
    link: "https://meli.la/2TzyfJu",
    pasta: "Ideias de decoração: home office",
    tituloPin: "Suporte de notebook de alumínio: home office mais ergonômico",
    descricao:
      "Ideia para o home office: notebook levantado num suporte, com teclado e mouse à parte na frente. O suporte parecido do link é de alumínio prateado, dobrável, com 6 posições, eleva 15,1 cm e serve de 14 a 20 polegadas, pelo anúncio.",
    alt: "Notebook elevado num suporte de alumínio prateado sobre mesa de madeira, com teclado e mouse à frente. Imagem gerada por IA.",
  },
  {
    id: "office-03-deskpad",
    chapeu: "Ideia de decoração · home office",
    titulo: "Mesa limpa com um deskpad preto",
    item: "Mousepad/deskpad preto 90 × 40 cm, couro sintético, antiderrapante",
    anuncio: "https://www.mercadolivre.com.br/p/MLB20266125",
    link: "https://meli.la/2yEhMF8",
    pasta: "Ideias de decoração: home office",
    tituloPin: "Deskpad preto 90 × 40 cm: mesa de home office minimalista",
    descricao:
      "Ideia para a mesa de trabalho parecer arrumada: um deskpad grande e liso embaixo do teclado e do mouse. O parecido do link é preto, mede 90 × 40 cm, tem 2 mm, é de couro sintético com base antiderrapante, pelo anúncio.",
    alt: "Mesa de home office vista de cima com deskpad preto grande sob teclado, mouse e caderno. Imagem gerada por IA.",
  },

  // Mesa posta de Natal e Ano-Novo (pedido do Allan em 07/12/2026: "para
  // festas de fim de ano as pessoas costumam comprar taças, talheres e
  // pratos"). Produtos tirados das listas de mais vendidos do Mercado Livre
  // em 07/12/2026 (Louça e Faqueiros). A taça de vinho Pítia ficou de fora:
  // a ficha diz 370 ml e 450 ml e cita Bohemia sendo de outra marca.
  {
    id: "mesa-01-tacas-diamond",
    chapeu: "Mesa de Natal",
    titulo: "Taças lapidadas que brilham na luz do pisca-pisca",
    item: "Jogo de 6 taças de vidro Diamond, 340 ml, 16,8 cm, vão à lava-louças",
    anuncio: "https://www.mercadolivre.com.br/p/MLB79741099",
    link: "https://meli.la/1jt56Xk",
    pasta: "Mesa posta: Natal e Ano-Novo",
    tituloPin: "Taças Diamond na mesa de Natal: brilho de cristal em vidro",
    descricao:
      "Ideia de mesa de Natal: taças de vidro lapidado com cara de cristal, para água, suco ou vinho. O jogo parecido do link tem 6 taças de 340 ml, 16,8 cm de altura e vai à lava-louças, pelo anúncio. Um dos mais vendidos de louça do Mercado Livre.",
    alt: "Mesa de Natal à noite com taças de vidro lapidado com água e suco vermelho, guirlanda de pinheiro e luzes ao fundo. Imagem gerada por IA.",
  },
  {
    id: "mesa-02-champanhe",
    chapeu: "Réveillon",
    titulo: "Taças finas de champanhe para o brinde da virada",
    item: "Jogo de 6 taças de champanhe Bohemia em cristal, 220 ml, 24 cm",
    anuncio: "https://www.mercadolivre.com.br/p/MLB24440801",
    link: "https://meli.la/2WREGQw",
    pasta: "Mesa posta: Natal e Ano-Novo",
    tituloPin: "Taças de champanhe de cristal para o brinde de Ano-Novo",
    descricao:
      "Ideia para o Réveillon: taças altas e finas de champanhe, que seguram as bolhas, para o brinde da meia-noite. O jogo parecido do link tem 6 taças Bohemia de cristal, 220 ml e 24 cm de altura, pelo anúncio.",
    alt: "Duas mãos brindando com taças finas de champanhe, com fogos de artifício desfocados na janela e confete dourado na mesa. Imagem gerada por IA.",
  },
  {
    id: "mesa-03-talheres-buzios",
    chapeu: "Mesa de Natal",
    titulo: "Talheres clássicos de inox para a ceia",
    item: "Faqueiro Tramontina Búzios, 24 peças em aço inox, para 6 pessoas",
    anuncio: "https://www.mercadolivre.com.br/p/MLB35141848",
    link: "https://meli.la/18D2hmE",
    pasta: "Mesa posta: Natal e Ano-Novo",
    tituloPin: "Faqueiro Tramontina Búzios 24 peças: talheres de inox para a ceia de Natal",
    descricao:
      "Ideia de mesa de Natal com talheres clássicos, inteiros de aço inox. O faqueiro do link é o Tramontina Búzios de 24 peças: 6 garfos, 6 colheres de mesa, 6 colheres de chá e 6 facas de churrasco de 4 polegadas, e vai à lava-louças, pelo anúncio.",
    alt: "Lugar posto de Natal com prato branco, guardanapo verde e talheres de inox ao lado, com alecrim e enfeites vermelhos. Imagem gerada por IA.",
  },
  {
    id: "mesa-04-talheres-dourados",
    chapeu: "Réveillon",
    titulo: "Talheres dourados para uma mesa branca e dourada",
    item: "Faqueiro dourado de inox, 24 peças com maleta, para 6 pessoas",
    anuncio: "https://www.mercadolivre.com.br/p/MLB34282631",
    link: "https://meli.la/1WRhdjo",
    pasta: "Mesa posta: Natal e Ano-Novo",
    tituloPin: "Talheres dourados na mesa de Réveillon: branco e dourado",
    descricao:
      "Ideia de mesa de Ano-Novo em branco e dourado: talheres dourados sobre prato branco. O faqueiro parecido do link tem 24 peças de inox na cor dourada (6 garfos, 6 facas, 6 colheres e 6 colheres de sobremesa), vem em maleta e vai à lava-louças, pelo anúncio.",
    alt: "Mesa de Ano-Novo com prato branco sobre sousplat dourado, talheres dourados, guardanapo branco e confete dourado. Imagem gerada por IA.",
  },
  {
    id: "mesa-05-jantar-unni",
    chapeu: "Mesa de Natal",
    titulo: "Louça bege com borda marrom para o almoço de Natal",
    item: "Jogo de jantar e chá Oxford Unni Brisa, 20 peças de cerâmica",
    anuncio: "https://www.mercadolivre.com.br/p/MLB33795714",
    link: "https://meli.la/2P7dtb3",
    pasta: "Mesa posta: Natal e Ano-Novo",
    tituloPin: "Jogo de jantar Oxford Unni Brisa 20 peças na mesa de Natal",
    descricao:
      "Ideia de almoço de Natal com louça bege e bordas marrons, que combina com pinheiro e madeira. O jogo do link é o Oxford Unni Brisa: 4 pratos rasos, 4 fundos, 4 de sobremesa e 4 xícaras com pires, em cerâmica, e vai à lava-louças, pelo anúncio.",
    alt: "Mesa de almoço de Natal com pratos de cerâmica bege de borda marrom, xícara com pires, galhos de pinheiro e pinhas. Imagem gerada por IA.",
  },
  {
    id: "mesa-06-pratos-ryo",
    chapeu: "Réveillon",
    titulo: "Pratos de porcelana com cara de feito à mão",
    item: "Jogo de 6 pratos rasos Oxford Ryo Maresia, 27,5 cm, porcelana",
    anuncio: "https://www.mercadolivre.com.br/p/MLB23544122",
    link: "https://meli.la/2B97Uf8",
    pasta: "Mesa posta: Natal e Ano-Novo",
    tituloPin: "Pratos Oxford Ryo Maresia: mesa de Ano-Novo em tons de areia",
    descricao:
      "Ideia de mesa de Ano-Novo em tons de areia, branco e marrom, com pratos de formato orgânico. O jogo do link é o Oxford Ryo Maresia: 6 pratos rasos de porcelana de 27,5 cm, com o filete aplicado à mão, e vai à lava-louças, pelo anúncio.",
    alt: "Pratos de porcelana de formato orgânico em off-white e marrom com salada, sobre mesa de madeira clara com flores brancas e velas. Imagem gerada por IA.",
  },
];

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
