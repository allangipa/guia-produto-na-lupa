# Guia Produto na Lupa — contexto do projeto

Site de análises de tecnologia e acessórios, monetizado por afiliados da Amazon e
do Mercado Livre. Irmão do viagemnalupa.com.br, que é HTML estático puro e
compartilha a mesma família tipográfica.

**O site não testa produtos e não tem autor-pessoa.** Nenhuma análise é
assinada com nome próprio, não há foto do dono, e nenhuma página diz ou sugere
que alguém usou o produto. A autoria é da publicação (`Organization` no
JSON-LD, `site.editor` em `lib/site.ts`).

**Responsável com nome, desde 15/12/2026 (decisão do Allan).** O site passa a
dizer quem o mantém: "Allan Vitor Marques de Oliveira" (`site.editor.responsavel`),
no /sobre ("Quem responde"), no /privacidade e como `founder` da Organization
da home. Ele **responde** pelo site e pelo método; **não assina** análise e não
aparece como quem usou produto. `author` continua `Organization` em todo lugar.
Motivo: o diagnóstico de 14/12/2026 mostrou que todos os concorrentes de
análise têm pessoa com nome, e "a publicação" sem dono pesava na confiança. Toda análise nasce
da documentação oficial do fabricante — ficha técnica, manual, termos de garantia.

**Nota de 0 a 10 retirada em 15/12/2026, decisão do Allan, pelo mesmo motivo
do Vortyn.** O concorrente Vortyn tirou todas as notas em novembro de 2026
porque "um número passa a impressão de um teste físico que não fazemos"
(vortyn.com.br/metodologia), e o Allan respondeu "pode fazer o mesmo que o
concorrente Vortyn fez". O diagnóstico de 14/12/2026 mostrou o problema aqui:
as análises emitiam `Product` + `Review` com `reviewRating` (ex.: 5,8 de 10),
que podia virar estrela na busca, e o leitor lia o número como nota do
aparelho quando ele media a documentação. Saíram do site e do código: a nota
final, as notas e os pesos por critério (`notaPonderada`, `PESOS_CRITERIOS`,
`notaLegivel`), o `reviewRating` e o par Product + Review do JSON-LD (a
análise declara `Article`), o número nos cartões da home e de /reviews, a
"Nota da ficha" do veredito e a explicação dos pesos na /metodologia, que
ganhou a seção "Por que não damos nota". As 51 análises perderam `nota:` e
`peso:` dos critérios, e as frases do corpo que citavam a nota foram
reescritas. **Ficam**: os cinco critérios como avaliação em texto ("Critério
por critério"), o veredito, prós e contras, "compre se / não compre se" e o
**% da ficha publicada** (selo e nota de transparência, /transparencia), que
mede o que a marca publica e não passa por julgamento nosso. As regras
antigas da nota estão abaixo, marcadas como revogadas, e não foram apagadas.
`verificarCriterios()` quebra o build se `nota:` ou `peso:` voltarem.

No ar em https://guiaprodutonalupa.com.br

## Stack

Next.js 16 (App Router), React 19, Tailwind 4, TypeScript. `output: "export"` —
o build gera HTML estático em `out/`. Conteúdo em MDX no próprio repositório,
lido por `gray-matter` + `next-mdx-remote/rsc`. Sem CMS, sem banco.

## Publicação

Repositório `allangipa/guia-produto-na-lupa`, público. Push na `main` dispara
`.github/workflows/deploy.yml`, que builda e publica no GitHub Pages. Domínio
registrado na Hostinger, com quatro registros A do `@` apontando para os IPs do
GitHub Pages e CNAME de `www` para `allangipa.github.io`. O `ftp` na zona DNS é
da Hostinger e fica como está.

`public/.nojekyll` é obrigatório: sem ele o Pages ignora a pasta `_next` e o site
sobe sem CSS.

Repositório local em
`C:\Users\allan\GitHub\Site Guia Produto na Lupa\guia-produto-na-lupa`.
**Fora do OneDrive desde 14/09/2026**, e é para continuar assim.

O motivo, registrado para ninguém tentar voltar atrás: dentro do OneDrive o
`npm run build` falhava de forma intermitente com `EBUSY`. O OneDrive abria para
upload os arquivos que o Next acabava de escrever em `out/` e `.next/`, e o Next
quebrava ao tentar apagá-los na etapa de export. Confirmado pelo Restart Manager
do Windows: o dono do handle era o processo do OneDrive, e o arquivo travado
mudava a cada build — disputa de sincronização, não arquivo defeituoso.
Apontar `out/` para fora com `New-Item -ItemType Junction` também não resolve:
o OneDrive desfaz o ponto de reparo ao reiniciar e traz a pasta de volta para
dentro da sincronização. Testado e descartado.

A pasta tem espaços no caminho. Em PowerShell, use `-LiteralPath` e aspas; o
Git aceita o caminho entre aspas normalmente.

Ao lado do repositório, na mesma pasta `Site Guia Produto na Lupa`, está o
material inicial de 13/09/2026 — zips, artes da marca e o scaffold do Next, 102
arquivos, sem `.git`. É arquivo morto, não é cópia de trabalho. Não editar nada
ali achando que é o site.

Sai daqui um risco antigo de brinde: a cópia local não fica mais atrás do
remoto por causa de sincronização de nuvem. O Git é o único sincronizador.

### O `out/` gerado no Windows não serve para publicar

O build local grava errado os arquivos de prefetch do roteador, e só no
Windows. Verificado em 20/09/2026, Next 16.3.5.

O cliente do Next pede `__next.categorias.$d$slug.__PAGE__.txt` — nome único,
com pontos no lugar das barras. Quem monta esse nome é
`convertSegmentPathToStaticExportFilename`, em
`shared/lib/segment-cache/segment-value-encoding.js`, e ela faz
`segmentPath.replace(/\//g, '.')`: troca **barra normal**. No Windows, o
`path.relative` que alimenta essa função devolve `\`, a troca não acha nada, e
o `path.join` seguinte transforma as barras invertidas em pastas. Resultado:
`__next.categorias/$d$slug/__PAGE__.txt`, que o navegador nunca pede.

Sintoma: cerca de cinco 404 por página no console, só ao servir o `out/` local.
Repare que `__next._full.txt` sai correto — ele tem um separador só, e por isso
o defeito passa despercebido numa olhada rápida.

Não afeta o site publicado: o `deploy.yml` builda em `ubuntu-latest`, onde o
separador é `/`. Conferido no ar em 20/09/2026 — o nome achatado responde 200,
a pasta aninhada dá 404, e nenhuma página no domínio tem 404 de prefetch.

Duas consequências práticas:

1. **Nunca subir um `out/` buildado aqui.** Publicação é só por push na `main`.
2. Esses 404 no servidor local são ruído conhecido. Não gastar tempo com eles
   de novo, e não "consertar" nada no repositório por causa deles — o defeito
   é do Next, não nosso.

## Estrutura de conteúdo

```
/                      home: guias, análises recentes, categorias
/categorias/<slug>     hub da categoria (noindex enquanto vazia)
/guias/<slug>          pilar "melhores X" — um pick por perfil de leitor
/comparativos/<slug>   duelo direto, vencedor definido por perfil
/reviews/<slug>        análise individual
/metodologia           critérios, por que não há nota e como o site ganha dinheiro
/sobre                 o que o site é, o método e o que ele não faz
/contato               e-mail e para que escrever (desde 02/10/2026)
/privacidade           LGPD, AdSense, afiliados
```

Fluxo pretendido: a busca chega pelo guia, o guia manda para o comparativo ou a
análise, e o clique de afiliado acontece na análise, com o leitor já decidido.

Categorias em `lib/categorias.ts` (nove: tecnologia, acessórios e casa).
Cada peça declara `categoria:` no frontmatter. Só abrir categoria nova quando
houver três peças para ela; nunca publicar guia sem análise ou comparativo para
linkar.

Tipos do frontmatter em `lib/conteudo.ts` — se faltar campo, o build quebra.

Título e description para o Google (decisão de 08/10/2026, com dados do Search
Console: quase toda busca que traz o site é "modelo + ficha técnica"):

- `titulo:` é o H1, pode ser a frase crítica/criativa.
- `tituloCurto:` é o `<title>` (até 60 caracteres) e segue o formato de busca:
  categoria + modelo na frente, depois a pergunta de compra ou a entrega —
  "Air Fryer Philco PFR2200P 12L é boa? Análise da ficha",
  "Brastemp BRM46MK ou Consul CRM44MB: qual geladeira comprar",
  "Quantos BTUs para o seu quarto: 15 fichas comparadas".
- `descricao:` é a meta description (120 a 155 caracteres; o build quebra acima
  de 160): dois ou três números da ficha na frente, depois o que a página
  entrega. Sem ela, a description é o `subtitulo`.
- Fichas de produto não têm frontmatter: o `<title>` sai de
  `lib/titulo-produto.ts` ("Nome: ficha técnica, <termos da categoria>").
- **Exceção escrita à mão, desde 15/12/2026:** `tituloBusca` e `descricaoBusca`
  no objeto do produto em `dados/<categoria>.json` vencem as duas regras
  automáticas (60 e 160 caracteres, o build confere em `lib/produtos.ts`). Só
  para ficha com muita impressão e pouco clique; o texto não acompanha mudança
  de número na base. Hoje em 8 fichas (rodada de CTR de 15/12, Search Console).
- **A description da ficha sai da base, desde 18/10/2026**
  (`lib/descricao-produto.ts`): nome, até três números publicados (numéricos
  antes de texto, destaques da categoria primeiro) e a entrega — "Ficha
  oficial: 19 de 22 campos, com fonte, e o que a Motorola não informa". Até
  ali era o `resumo`, a frase crítica do topo, que continua na página e no
  `og:description`. Motivo, no Search Console de 18/10 (últimos 3 meses):
  fichas com 76% das impressões do site (4.257 de 5.634), posição média ~9 e
  CTR de 0,47%, contra 2,1% dos comparativos, que já seguiam "números na
  frente". As buscas que trazem o site são "moto g35 5g ficha técnica" — o
  resultado precisa mostrar a ficha, não a crítica. **Conferir o CTR das
  fichas no Search Console no fim de outubro** para saber se valeu.

  **Primeira leitura, 07/11/2026, e ainda sem conclusão.** O export padrão
  ("últimos 3 meses") soma o período inteiro e não separa as fichas por data.
  No site todo, o CTR foi de 0,54% (19/09 a 17/10) para 0,63% (19/10 a 04/11)
  e 0,72% de 25/10 em diante, com a posição média piorando de 10,6 para 12,5 —
  bom sinal, mas com 30 contra 32 cliques. Nos 3 meses: fichas 8.164
  impressões, CTR 0,39%, posição 11; comparativos 1.466, **1,98%**, posição
  6,5; análises 609, **0,16%**, posição 8,9; guias 442 e zero clique. Para
  medir de verdade: filtro Página contém `/produtos/`, Data > Comparar com o
  período depois de 19/10 contra o de antes, de mesmo tamanho.

  **As análises disputavam a busca com a ficha do mesmo produto.** Os dois
  títulos diziam "ficha técnica", e quem buscava "moto g35 5g ficha técnica"
  via a análise chamada "Moto g35 5G é bom?". **Teste desde 07/11/2026:** das
  46 análises, as de posição par em ordem alfabética do arquivo (23) trocaram
  o `tituloCurto` por "<modelo> vale a pena? Prós e contras", sem "ficha
  técnica"; as de posição ímpar ficaram como estavam e são o controle. Teste:
  amazfit-active-max, arno-ultragliss-plus-fmy, brastemp-brm46mk,
  consul-crm44mb, electrolux-ecp10, electrolux-maxcomfort-12000,
  intelbras-xnb-720, kingston-nv3-1tb, lg-24g411a, mallory-max-control,
  mondial-es-ju-01, mondial-scp-ju-04-us, motorola-moto-g86, oster-ogrl610,
  panasonic-nn-st27lwru, philco-pmxe01, samsung-galaxy-a17,
  samsung-galaxy-tab-a11, tplink-deco-x50, tplink-tapo-c200, wap-gtw-inox-50,
  wap-magic, wap-wf-700k10. **Medir no início de dezembro**, os dois grupos e
  as fichas deles: o risco é a análise perder impressão onde ela aparecia
  melhor que a ficha (Galaxy A17: análise na posição 9,7, ficha na 21,9). Se
  o grupo de teste somar mais cliques, análise + ficha, que o controle, os
  outros 23 mudam também; se não, os 23 voltam.

  **Teste nos guias desde 07/11/2026.** Os 36 guias somaram 442 impressões e
  zero clique em 3 meses, enquanto os comparativos, com número da ficha na
  frente do título, faziam 1,98%. Os de posição par em ordem alfabética do
  arquivo (18) trocaram o `tituloCurto` para o termo de busca da categoria
  seguido do achado mais forte do guia, com número de produto nomeado — "Melhor
  secador de cabelo: Taiff 3.100 W, sem peso na ficha". **Sem contagem de
  fichas**, que fica falsa quando a categoria cresce. Teste: ar-condicionado,
  aspiradores, cafeteiras, chaleiras, cooktops-inducao, energia, espremedores,
  fones-de-ouvido, geladeiras, lavadoras, liquidificadores, mixers,
  nobreak-para-casa, processadores, qual-iphone-2026, secadores, tablets,
  ventiladores. Os outros 18 ficaram como estavam e são o controle. **Medir no
  início de dezembro junto com o das análises.**

  **Ano tirado dos títulos em 27/12/2026, por manutenção, não como troca de
  teste.** Sete `tituloCurto` diziam "2026" e iam parecer velhos no Google
  em 01/01: airfryers, lavaloucas, microondas, sanduicheiras, smartwatches e
  torradeiras (controle) e qual-iphone-2026 (teste; ali saiu também da
  `descricao`, e o H1 continua "a linha de 2026", que é fato). Não virou
  2027 porque os guias não foram relidos para 2027. A URL do iPhone ficou.
  Na leitura de janeiro, separar antes e depois de 27/12 nesses sete.

  **URL sem barra no JSON-LD, corrigido em 07/11/2026.** O BreadcrumbList de
  toda página e o WebPage do simulador declaravam a URL sem a barra final, e
  o Search Console mostrava 92 páginas nos dois endereços, dividindo
  impressão e clique. A barra mora agora em `schemaBreadcrumb`
  (`lib/schema.tsx`). URL absoluta escrita à mão leva barra no fim.

## Regras editoriais (inegociáveis)

- **Nunca afirmar uso, teste ou medição.** Ninguém aqui teve o produto na mão.
  Está proibido escrever "usei", "testamos", "no uso", "depois de três semanas",
  "confirmado na prática" ou qualquer variação. Se um texto só faz sentido para
  quem tocou no produto, ele não pode existir neste site.
- **Todo dado sai de uma fonte listada.** Cada peça declara `fontes:` no
  frontmatter — página oficial, manual ou termos de garantia, com URL, o que
  saiu de lá e a data da consulta. O campo é obrigatório: sem ele o build quebra.
- **Número de fabricante é promessa, não fato.** Escrever "a marca declara X",
  nunca "o produto faz X".
- **A lacuna fica escrita.** O que a documentação oficial não informa vai para
  `lacunas` e aparece como "O que o fabricante não informa". Num site que não
  testa, essa seção é o produto editorial — é o único lugar com trabalho que o
  fabricante não fez por nós. Nunca preencher com estimativa.
- **Marca de operador suspeito, ou sem venda oficial no Brasil, não entra.**
  Decisão do Allan em 29/09/2026: "essas meio suspeitas e sem venda no Brasil
  deixa de fora". Suspeito é a loja "oficial" cujo CNPJ não bate com o negócio
  (a Coibeu: atacado de vestuário vendendo interruptor), sem razão social, sem
  garantia nem homologação publicadas. Sem venda no Brasil é o produto que só
  chega por importação (Google Nest, os Tapo de parede americanos de 100–120 V).
  Página oficial não basta: precisa ter alguém identificável respondendo por
  ela no país. Importadora com marca própria e CNPJ coerente (JBR, Panda Plus)
  entra, com a garantia que publicar escrita na ficha.
- **Imagem só com licença conhecida.** Press kit do fabricante, Product
  Advertising API da Amazon ou banco com licença aberta. O tipo `Imagem` exige
  `credito` e `origem` para que não exista caminho fácil. Foto salva da página da
  loja ou do Google Imagens é infração de direito autoral e, nas lojas, violação
  dos termos do programa de afiliado.
- **Avaliação de comprador é matéria-prima, nunca conteúdo republicado.** Ler as
  avaliações das lojas e escrever a síntese com palavras próprias é legítimo;
  copiar texto ou nota de terceiro viola os termos das lojas e o direito autoral
  de quem escreveu. Nota de terceiro **nunca** entra em `aggregateRating` nem em
  nenhuma nota do site — isso rende ação manual do Google. O campo `relatos`
  exige `mencoes` e `totalLidas`: relato sem denominador é opinião fingindo ser
  dado.
- **Varejo não confirma nada.** Cinco lojas com o mesmo número são o texto do
  fabricante copiado cinco vezes. Só `regulador` (Anatel, INMETRO) e
  `laboratorio` contam como confirmação independente em `confirmadoPor`.
- **A categoria fecha no número que a documentação permite, não numa meta.**
  Decisão do Allan em 18/09/2026, ao ver que o ranking de acessórios é
  dominado por vendedor de marca branca sem página de fabricante: *"uma
  categoria com 12 fichas bem apuradas vale mais que 20 com 8 que não se
  sustentam"*. Encher a categoria com produto sem documentação faz a nota de
  transparência virar ficção — ela mede o que o fabricante publica, e sem
  fabricante não há o que medir. Quando uma categoria parar abaixo do alvo,
  **escrever na página quantos produtos ela tem e por que parou ali**: é a
  mesma transparência que o site cobra das marcas. Antes de concluir que não
  dá, procurar o nó mais fundo da árvore de mais vendidos da Amazon — o nó
  genérico de Carregadores tinha 7 marcas em 30, e o de Carregadores
  Portáteis, 22 em 30.
- Contras antes dos prós, no mesmo peso visual.
- Toda análise tem "não compre se você" — o veredito de exclusão é o que dá
  autoridade.
- Sem preço em texto: a Amazon só autoriza exibir preço via Product Advertising
  API, com horário da consulta. **Nem preço relativo**, desde 07/11/2026:
  "mais barato", "mais caro", "por menos", "preço parecido", "de entrada",
  "sem pagar o Pro" saíram de 55 peças. Nenhuma fonte lista preço, e a frase
  envelhece sozinha. No lugar, o fato da ficha que separa os produtos (SATA ×
  NVMe, câmera interna × externa, 1,3 kg × 1,6 kg). Ficam os usos figurados ("a
  lacuna mais cara", "o preço do 1 ms") e o custo de operação (luz, água, refil).
- **Avaliação por critério, em texto, sem nota, desde 15/12/2026.** Toda
  análise passa pelos cinco critérios (`CRITERIOS` em `lib/conteudo.ts`), cada
  um com o comentário do que a ficha declara e omite. Nenhum número de 0 a 10,
  nem final nem por critério, nem "nota da ficha", nem estrela, em página ou
  em JSON-LD. Ao escrever análise nova, não citar nota nem "o que segura a
  nota"; dizer o que pesa contra e a favor. O único número que o site dá a um
  produto é o % da ficha publicada (transparência). Voltar com nota é decisão
  do Allan.
- ~~Nota editorial de 0 a 10 por critério ponderado~~ **REVOGADO em
  15/12/2026 (decisão do Allan, mesmo motivo do Vortyn; ver o topo).** O
  texto abaixo fica como histórico. Nota editorial de 0 a 10 por critério
  ponderado, documentada em `/metodologia`.
  Os critérios avaliam só o que a documentação oficial permite julgar — não
  existe nota de durabilidade real, desempenho real ou conforto.

  **Os pesos, desde 25/09/2026, e eles são públicos:**

      30%  O que a especificação entrega
      25%  Transparência da documentação   ← o eixo do site
      20%  Compatibilidade e limites
      15%  Garantia e suporte no Brasil
      10%  Materiais e construção declarados

  Transparência pesa mais aqui do que pesaria numa publicação que testa
  produto, de propósito. Materiais pesa menos porque é o critério que a
  documentação sustenta pior: quase toda ficha é omissa ali, e critério em que
  todos empatam em branco carrega pouca informação.

  **A nota não se digita** (revogado com a nota em 15/12/2026; a lição vale
  para qualquer número derivado). É derivada dos critérios em `notaPonderada()`, e
  `nota:` não existe mais no frontmatter. Os pesos moram em `PESOS_CRITERIOS`,
  em `lib/conteudo.ts`, e `verificarCriterios()` quebra o build quando falta
  critério, sobra critério, o nome não é um dos cinco, o peso não é o publicado
  ou a soma não dá 1.

  **Nota não se cita por posição** (a nota saiu em 15/12/2026; a regra
  continua valendo para qualquer comparação, como "a ficha mais completa").
  Escrever "a segunda mais alta do site" numa
  análise cria uma afirmação que a próxima análise torna falsa, sem ninguém
  tocar no arquivo. Aconteceu em 26/09/2026: a ST27 dizia "a segunda mais alta",
  a torradeira WAP entrou com 6,98 e empurrou a ST27 para terceiro no mesmo
  commit. Onde a comparação importa, **nomear o produto** ("empatada com a da
  cafeteira Oster OCAF300") — isso só fica falso se aquele produto mudar.
  E conferir por código, porque a nota exibida arredonda: 6,875 e 6,900 aparecem
  as duas como "6,9" e não são a mesma posição.

  **Por que isso existe:** até 25/09 a `/metodologia` prometia que "a nota não
  é média simples" e que "o peso fica escrito na análise", e as duas frases
  eram falsas. Não havia campo de peso em lugar nenhum, e em seis das oito
  análises a nota era exatamente a média simples. Pior: o Philips TAT1109 tinha
  critérios somando 2,80 e nota publicada de 4,2 — 50% de inflação no produto
  pior avaliado da base, e inflado na direção do fabricante. Hoje vale 3,0.
  Número que é função de outros números não se escreve à mão.
- **Produto anunciado não é produto à venda.** Quem ainda não chegou às lojas
  leva `nasLojasEm` (data ISO da página do fabricante) em `dados/*.json`. O
  helper `aindaNaoSaiu` em `lib/specs.ts` compara com a data do build e então:
  o produto **sai da prateleira da home** (o lugar dele é o herói e "Próximos
  lançamentos"), ganha a pastilha "Nas lojas em DD/MM" no card e um aviso no
  topo da ficha. O aviso da ficha não depende de haver link de loja — o iPhone
  Duo não tem nenhum. `LojaCta` aceita `nasLojasEm` para guias e comparativos,
  onde o botão fica longe do cabeçalho do produto. **Quando a data passar,
  apagar o campo**; ele só existe enquanto é verdade.
- **Foto é foto, não é peça de publicidade.** A galeria do fabricante quase
  sempre mistura as duas coisas, e a segunda não entra: quadro com frase de
  venda impressa ("1400W DE POTÊNCIA", "JARRA INQUEBRÁVEL", "12 em 1"), selo
  de garantia, e principalmente **alegação de mercado**. Em 14/09/2026 as
  fotos principais do AOC 24G50F e do 27G50F eram o banner institucional da
  marca — monitor de tela apagada ao lado de um selo dourado "#1" e do texto
  "marca líder em monitores gamers no Brasil e no mundo". Num site cuja regra
  diz que "mais vendido é dado, não adjetivo", isso é o erro mais caro
  possível: alegação sem fonte, impossível de conferir, com aparência de dado.
  Foram trocadas por foto de produto da mesma página.
  **Auditar a folha de contato das fotos principais quando entrar marca nova.**
  Continuam na base, conscientemente, dois tipos mais brandos: nome e tamanho
  do modelo no papel de parede da tela (Samsung, Motorola, Lenovo), que é
  fotografia de produto normal; e as tarjas de especificação da LG e das
  Philco ("12L", "6,5L", "1ms (MBR)", "144Hz O/C"). **Estas últimas são
  dívida**, porque repetem justamente os números que o site existe para
  qualificar — o "12L" é a caixa, não o cesto; o "1 ms" é MBR, não GtG. Trocar
  quando houver foto limpa do fabricante; hoje Philco e LG não publicam uma.
- **"Mais vendido" é dado, não adjetivo.** A frase só pode aparecer onde o
  ranking da Amazon consultado está escrito com data e fonte — hoje isso é o
  subtítulo dos guias, que listam a lista e a data em `fontes`. Na home a
  prateleira chama "Fichas de *Categoria*": ela mostra cinco de dez, na ordem
  do arquivo, e em Celulares os primeiros são lançamentos em pré-venda, então
  "os mais vendidos" ali afirmaria mais do que o dado sustenta. O título
  errado esteve no ar entre o redesenho e a correção, no mesmo 14/09/2026.
  Para voltar a usar a frase na home seria preciso gravar
  `rankingAmazon { posicao, lista, consultadoEm }` em cada produto e ordenar
  a prateleira por ele.

## Regras técnicas de afiliado

- Link da Amazon recebe a tag via `lib/site.ts`; o do Mercado Livre passa intacto,
  como o programa exige (nada de encurtador ou redirect interno).
- `rel="sponsored nofollow"` em todo link de loja.
- **Um CTA por produto por página**, e todo CTA depois de uma entrega de valor.
  Exceção declarada: o review repete o mesmo produto duas vezes, depois do
  veredito e depois dos prós e contras. **Segunda exceção, desde 23/11/2026:**
  o comparativo também repete, logo depois da "Resposta rápida" (posição
  `respostaRapida`) e no fechamento. Motivo: o único bloco ficava no fim da
  página e o painel da Amazon zerou de 19 a 23/11. Na mesma data a home ganhou
  um bloco só, "As escolhas do guia, por perfil", abaixo do herói (posição
  `home`); ela estava sem link de loja desde a troca do herói em 17/11.
- **Máximo de três blocos de CTA por página.** Num guia, os botões das escolhas
  contam como **um** bloco: ficam todos juntos em "Onde comprar cada um", depois
  do corpo e das lacunas.
- **Dentro de um produto com mais de uma loja**, só o primeiro botão é sólido;
  as outras lojas levam contorno, porque são alternativas para a mesma compra.
  **Exceção, desde 24/11/2026:** o Mercado Livre como segunda loja usa o amarelo
  da marca (`.botao-ml`, via `classe` em `LOJAS`). O Allan achou o contorno
  "bem discreto" ao lado do verde e pediu o amarelo. O verde de ação continua
  sendo só da primeira loja.
  **Entre produtos diferentes, todos os botões são sólidos.** Na seção "Onde
  comprar cada um" de um guia cada botão é a resposta para um perfil de leitor;
  pôr quatro com contorno diria que aquelas quatro recomendações valem menos.

  Tentado ao contrário em 26/09/2026, com a regra de "uma cor de ação por
  página" aplicada ao bloco inteiro, e desfeito no mesmo dia — o Allan viu na
  tela que o "Comprar na Amazon" tinha duas aparências no site.
- A linha de comissão (`DivulgacaoComissao`) aparece **uma vez por bloco**, não
  uma vez por botão. Nunca uma tela com botão e sem ela.
- **Análise declara `Article`, desde 15/12/2026** (`schemaReview` em
  `lib/schema.tsx`): headline, description, datas, image, `author` e
  `publisher` Organization, `about` como `Thing` (não `Product`) e
  `citation` com as fontes. Sem `reviewRating`, sem `Review`, sem `Product`,
  sem `aggregateRating`. Motivo: sem nota, o Review fica sem o campo que o
  Google exige para o trecho de avaliação, e Product sem review, preço ou
  agregado é o mesmo erro que tirou o Product da ficha em 01/10/2026.
  `positiveNotes`/`negativeNotes` só valem dentro desse Review e saíram com
  ele; os prós e contras continuam na página.
- ~~JSON-LD com `Product` + `Review` usando a nota editorial~~ **REVOGADO em
  15/12/2026.** Era: JSON-LD com `Product` + `Review` usando a nota
  editorial. **Sem `aggregateRating`** até existir avaliação real de
  leitores no site (esta parte continua valendo).
- **`Product` só na análise, e sem `offers`.** Decisão de 01/10/2026, depois de
  o relatório "Trechos de produto" do Search Console acusar erro crítico nas
  fichas: "O campo lowPrice não foi encontrado (em offers)". O Google só aceita
  Product com preço, review ou aggregateRating; a ficha não tem nenhum dos três
  (preço depende da API fechada, nota só a análise tinha, e desde 15/12/2026
  nem ela, agregado não existe),
  e oferta sem preço é erro, não saída. A ficha declara `ItemPage`; as
  ferramentas do simulador, `WebPage` (WebApplication exige nota agregada). O
  Product da ficha volta quando houver preço da API com horário da consulta.
- Divulgação de afiliado acima da dobra em toda página de conteúdo.
- **Baterias estacionárias e inversores abriram em 01/12/2026, com 6 fichas
  cada, e painéis solares NÃO abriu.** Pedido do Allan, para o simulador de
  backup indicar modelo. **A Amazon Brasil não tem lista de mais vendidos para
  nenhum dos três**; a escolha foi por modelo à venda lá com documentação do
  fabricante, e a regra está escrita no `porQueParou` de cada categoria.
  *Baterias*: Freedom DF2000/2500/3000/4100, Intelbras EB 1260 e SecPower
  LiFePO4 48 V. O eixo é o regime da capacidade (o anúncio usa o C100, o
  maior); ciclos e profundidade de descarga, 0 de 6; os quatro cartões da
  Freedom não escrevem a tensão nominal. A Moura 12MN105 ficou de fora: o
  código do anúncio não está no catálogo atual. *Inversores*: Deye
  SUN-6K-OG03LP1, Anenji ANJ-5KW-48V, Anern AN-SCI-ES-1500, PowMr SP5K e
  RELAB 5KU-SPLIT, Victron MultiPlus-II 24/3000 120 V. O eixo é a tensão de
  saída (três só 230 V, dois só 120 V, um 110 e 220 V; nenhum fala em 127);
  garantia no Brasil e Inmetro, 0 de 6; três anúncios divergem do manual.
  **Trocados em 04/12/2026** (pedido do Allan: só modelo com Mercado Livre):
  saíram Anern, PowMr SP5K e RELAB 5KU-SPLIT, com a análise e o comparativo
  deles, e entraram PowMr POW-SunSmart 10K (120 e 240 V, sem paralelo) e
  Intelbras ISV 1501 (127 V, garantia no Brasil e Inmetro; só inversor, sem
  carregador). O RELAB 10KU-SPLIT entrou no mesmo dia **só com Amazon**
  (exceção pedida pelo Allan): no Mercado Livre tem catálogo com o código,
  mas o gerador de links responde "não cumpre com os requisitos do
  Programa". São seis fichas: dois só 230 V, um 120, um 127, dois com duas
  tensões.
  *Painéis*: na Amazon só um módulo com ficha estava em estoque (Callsun 100 W,
  importado); Canadian, Resun, Znshine e ERA tinham anúncio sem oferta. A
  categoria abriu em 02/12/2026 pelo Mercado Livre (item abaixo).
  O simulador de backup indica bateria (só a que escreve tensão nominal; Wh é
  conta nossa) e inversor (menor que cabe, na tensão da casa); regra em
  `lib/simulador-backup.ts`.
- **Painéis solares abriu em 02/12/2026, com 8 fichas de seis marcas, e é a
  primeira categoria só com Mercado Livre.** SGV Solar SF-M16/144 450 W, Ronma
  RM-585W-182M/144TB, Trina TSM-565DEG19RC.20, Ztroon ZTP-450MI-G2,
  ZTP-310MI-G2 e ZTP-100MI, Maxeon SPR-MAX6-425-BLK e Resun RS7E-210M. Regra de
  escolha: módulo avulso à venda no Mercado Livre naquele dia, cujo anúncio
  traz o código do modelo (ou números que só uma ficha tem: o Resun entrou
  pela Vmp, Voc, células e eficiência) e cujo fabricante publica o datasheet.
  Fora: ERA RA72HC 590 e Renepv 585 (o site do fabricante não tem a ficha
  dessa potência; a que existe está no CDN de uma distribuidora), TSUN 625 (o
  código RIO… não existe no site da TSUN), ERA RC66 640 (três variantes com a
  mesma tabela) e os anúncios só com a potência no campo de modelo (Znshine,
  Jinko, Longi, Astronergy, Osda, Risen). **O eixo é a Voc, de 20,61 a 51,5 V:
  ela decide quantas placas cabem na fileira do inversor.** Achados: em 5 dos
  8 anúncios o campo "tensão máxima do sistema" traz a Vmp; número do registro
  no Inmetro, 1 de 8 (Ztroon ZTP-100MI); garantia de produto de 12 meses (SGV)
  a 15 anos, e a da Maxeon vale só para EUA, Canadá e Porto Rico; três anúncios
  divergem da ficha no peso. A Ztroon é marca da NeoSolar, e o site dela é a
  fonte de fabricante dessa marca (não de outras). O datasheet da Ronma fica no
  Google Drive, aberto pelo site da Ronma no Brasil. Sem link da Amazon, a
  ligação ficha–conteúdo passou a valer também pelo link do Mercado Livre
  (`mesmaLoja` em `lib/conteudo.ts`). O gerador em lote de links aceita
  anúncio `/up/MLBU…`, não só catálogo `/p/MLB…`. O simulador de backup indica
  a placa de potência mais próxima da informada e faz a conta de fileira
  (limite de tensão do inversor ÷ Voc, sem correção de frio, dito na página);
  sem potência e horas de sol informadas, não indica placa.
- **TVs abriu em 01/12/2026, com 8 fichas de quatro marcas.** Samsung 3, LG 2,
  TCL 2, Philco 1 — oito das dez mais vendidas da Amazon naquele dia. Abriu a
  pedido do Allan, para o simulador de backup ter o consumo declarado de TV.
  **O achado é o consumo em operação: 4 de 8 publicam, e nenhuma na página do
  produto como tal.** As três Samsung o trazem no guia do usuário em PDF
  (175, 60 e 130 W), e duas delas chamam o mesmo valor de "máximo" na página
  e de "operação normal" no guia; a Philco publica 28,4 W num campo chamado
  só "Potência". LG e TCL mandam olhar a etiqueta na traseira e publicam só
  o consumo em espera. kWh/mês e classe do Inmetro: zero de oito. Ficaram de
  fora a AOC 32S5155 (o site da AOC não tem ficha técnica) e a LG 55UN85C
  (TV de hotel, especificações vazias). As oito declaram 60 Hz nativos.
  Departamento "Áudio" virou "Áudio e TV". **Mercado Livre nas três
  categorias de 01/12, desde 02/12/2026: 11 de 20 fichas.** Sete TVs (falta a
  Samsung H5000F de 32", que a busca não devolveu), Intelbras EB 1260,
  SecPower R19, Freedom DF4100 e Anenji. Sem link: Freedom DF3000, DF2500 e
  DF2000 (a busca cai em bateria automotiva), Anern, os dois PowMr e o Victron
  24/3000 de 120 V (só há o 24/5000). O Deye foi descartado: o anúncio é da
  revisão AM1, com 3.600 W no campo de potência, e a ficha é da AM2. No
  catálogo da Intelbras o campo de modelo diz "EB1236" num anúncio de EB1260;
  o link usado é o de outro anúncio, com "EB 1260" no campo.
- **Simulador sem produto, desde 01/12/2026.** Dois projetos do /simulador
  não indicam modelo, porque a base não tem ficha: o backup residencial
  (bateria, inversor híbrido e placas; todo número é digitado pelo leitor,
  sem valor típico e sem folga) e a área do eletricista (cabo e disjuntor).
  A área do eletricista muda a regra antiga de não indicar fio nem
  disjuntor, por decisão do Allan; as tabelas são do guia da Prysmian e do
  catálogo da Siemens, com link na página, e nunca de memória. Detalhe em
  `docs/simulador.md`.
- **Seção /cursos, desde 29/11/2026.** O Allan pediu uma parte do site para
  infoproduto. `/cursos` é o índice e `/cursos/[id]` a ficha de cada curso,
  com o mesmo bloco `CursoHotmart` do guia (um CTA só). Só entra curso com
  afiliação ativa e hotlink em `lib/cursos.ts` — sem afiliação não há
  comissão, e quem se afilia é o Allan. Sem nota, sem schema de Product ou
  Course. O bloco dentro do guia e do simulador continua como antes. No mesmo
  dia o Allan mandou incluir dois cursos a que já estava afiliado e que não
  cumprem o critério inteiro (guia de câmeras do Deucler, Design Canva
  Profissional). Desde então o critério de `docs/hotmart.md` é o que a ficha
  confere, não uma barreira: o que falta vai escrito em `lacunas` e em
  `produtorQuem`, sem amaciar. `categoria` do curso é opcional.
- **Curso de afiliado da Hotmart, desde 23/10/2026.** Decisão do Allan:
  "curso também é produto". Os cursos moram em `lib/cursos.ts` (não em
  `dados/`, que é só aparelho) e aparecem pelo `components/curso-hotmart.tsx`
  como passo seguinte de quem vai instalar sozinho: no guia, por `curso:` no
  frontmatter, depois de "Onde comprar cada um"; no simulador de câmeras, só
  com DVR e "Eu mesmo" instalando. É um bloco de CTA e conta no teto de três.
  Sem nota. O texto é o que a página de venda publica e o que ela omite, e
  nunca sugere que alguém leu ou fez o curso — mas também não abre com
  "Ninguém aqui leu", que saiu no mesmo dia: "não acrescenta informação e faz
  propaganda contra", nas palavras do Allan. Junto do botão vai o convite
  "Comprando pelo link, você paga o mesmo preço e ajuda a manter o site". O
  mesmo tom vale nos vídeos do YouTube. A loja `hotmart` em `LOJAS` é
  só para curso: `verificarCursos()` quebra o build se ela aparecer num
  produto. Critério de entrada e fichas apuradas em `docs/hotmart.md` — o
  critério 1 foi afrouxado no mesmo dia para "produtor identificável pelo
  nome e com histórico verificável", sem exigir CNPJ. Conta de afiliado do
  Allan é Pessoa Física.

#### Por que o teto virou "três blocos" e não "três botões"

A regra dizia "máximo de três CTAs por página", e foi escrita no primeiro commit
do repositório, antes de o formato de guia existir. Em 25/09/2026 a contagem
mostrou que **os 27 guias passavam dela**, de 4 a 8 CTAs, e que os outros tipos
de página ficavam em 2.

A causa não era descuido: um guia rende um botão por escolha, e a escolha é o
produto. Um botão a mais num review é pressão sobre o mesmo produto; um botão a
mais num guia é o próximo produto da lista. O número antigo tratava as duas
coisas como iguais.

Decisão do Allan: reescrever a regra em vez de cortar 64 dos 145 botões. Nenhuma
regra externa entra aqui — o Operating Agreement da Amazon não limita quantidade
de link, e a política do Google mira página de afiliado sem conteúdo próprio, não
contagem de botão. O que a regra protegia era o leitor: não ser interrompido
antes da entrega e não ser empurrado pelo mesmo botão três vezes. Os limites
acima protegem isso, e o de cor sólida resolve o que a contagem nem via — oito
botões verdes em fila apagavam os oito.

### Auditoria semanal dos links — `npm run afiliados`

Decisão do Allan em 25/09/2026: rodar **uma vez por semana**, "para não ficarmos
com produtos no nosso site que não existem na Amazon ou outro afiliado".

`scripts/afiliados-cobertura.mjs` checa cinco coisas, e sai com código 1 nas
quatro que são erro de fato:

1. **Link publicado que não existe na base.** Um ASIN dentro de um `lojas:` de MDX
   que não corresponde a produto nenhum de `dados/`. Foi o que aconteceu em
   25/09/2026 com o WAP GTW Inox 50: ASIN escrito de memória, pego antes do
   commit. **Link de afiliado se copia da base, nunca se digita.**
2. **ASIN repetido** em dois produtos — quase sempre link colado na ficha errada.
3. **Conteúdo com link desatualizado.** O front matter carrega o link em cópia,
   não por referência: quando um produto ganha link na base depois de a peça sair
   no ar, a escolha publicada fica com `lojas: {}` e sem botão, enquanto a página
   do produto tem um. Aconteceu duas vezes em 25/09/2026, no comparativo
   WAP Magic × GTW Inox 50 e na escolha do Arno Drygliss FS31.
4. **Chave de loja** fora de `LOJAS` em `lib/site.ts`. O build já quebra nesse
   caso, mas com mensagem que não diz qual produto.
5. **Cobertura**, que não é erro e sim fila de pesquisa: quantos produtos estão
   sem link, por categoria, e quais deles já foram citados em conteúdo publicado
   — esses são os que doem, porque o leitor viu a recomendação e não tem onde
   comprar. Produto com `nasLojasEm` no futuro e produto com `buscaDeLoja` dos
   últimos trinta dias saem da fila: o primeiro não pode ter link, o segundo já
   foi procurado.

Produto sem link **continua na base**. As contas dos guias ("13 das 24 publicam
sucção") medem o mercado, não o nosso estoque de comissão; tirar da amostra o que
não dá comissão trocaria em silêncio a pergunta que o site faz.

### Conferência das contagens — `npm run contagens`

Desde 07/11/2026. Rodar **depois de mexer no tamanho de uma categoria** e antes
do commit. `scripts/contagens.mjs` procura nos guias, comparativos e análises um
total de fichas que não bate com `dados/<categoria>.json`: "das 26 batedeiras da
nossa base", "Treze das vinte fichas da base", "21 das 22 declaram". Lista
primeiro o que passa do tamanho da categoria e o que diz "da base" ou "da
categoria"; `--tudo` mostra também o que pode ser subgrupo ("das 14 câmeras"),
e aí é leitura, não erro. Não quebra o build.

Na primeira rodada achou seis peças com o total de antes do crescimento da
categoria — dois comparativos de batedeira (26 e 36 fichas, com 40 na base),
dois de sanduicheira (20, com 43), a análise do Arno Ultragliss Plus (22, com
24) e a do Amazfit. **Ela não lê subgrupo nem superlativo**: "a única que
declara" continua precisando de conferência à mão contra a base.

## Identidade visual

Uma única cor de ação no site inteiro: verde-petróleo `#0F6E6C`. Tinta `#14181B`,
superfície `#F1F4F3`, linha `#DDE3E1`. Botão sólido só em CTA.

**Direção visual atual: loja de tecnologia clara**, refeita em 14/09/2026
sobre a referência de layout de e-commerce que o Allan mandou (MegaMart):
cabeçalho com a **marca horizontal em tamanho de marca** (`marca-horizontal.svg`,
h-11/h-12 — o símbolo sozinho era "pequeno demais"), busca grande, chips de
categoria em toda largura; **herói escuro** (`.faixa`) com o lançamento do
momento — um produto só, com datas do fabricante e CTA, sem rodízio e sem
contagem;
tira com a tese e três números; fileira de **categorias em círculo** com a
foto do primeiro produto; uma prateleira por categoria (cinco cards, título
"Fichas de *Categoria*" com a palavra em cor de ação e traço embaixo);
tiles de **marcas que mais publicam a ficha**; rodapé **sólido
em `acao-forte`**. O trilho lateral (estilo Mercado Livre) foi removido a
pedido do Allan por duplicar os chips do cabeçalho; o conteúdo usa a
largura inteira. O que a referência tem e aqui não entra: herói que troca
sozinho, "% OFF", preço riscado, contador. Página com fundo cinza-claro
(`fundo`) e objetos brancos elevados sobre ele (`papel` + `.cartao`/`.painel`
com sombra). As classes `.so-claro/.so-escuro` usam `display` e anulam o
`hidden` do Tailwind — para esconder por largura, envolver num wrapper. **O
mesmo vale para `.botao`**: o "Comparar" do cabeçalho tinha `hidden
sm:inline-flex` no próprio link e aparecia no celular; em 17/10/2026, com a
marca horizontal entrando no celular (h-8, no lugar do símbolo), ele estourou a
página para 459 px de largura. Virou wrapper. **Cabeçalho no celular desde
17/10**: marca horizontal em todo tamanho, botão de tema só com ícone (o
rótulo "Tema: sistema" ocupava o lugar da marca; o `aria-label` segue inteiro). Cards levam mídia em cima (silhueta em escala enquanto não há foto
licenciada), badge de transparência por faixa (`faixa-bom/medio/baixo` — cor de
dado sobre a documentação, nunca sobre o produto) e três specs com ícone
(`components/icones.tsx`, `iconeDo`, `rotuloCurto`, `destaquesDa` em
`lib/specs.ts`). Títulos de interface em Archivo (`.titulo-ui`); Fraunces só
na marca, no banner e no texto corrido.

Os papéis de cor são separados e não se misturam — a regra da cor única só
funciona se nada além do CTA for verde:

- `acao` / `acao-forte` — **exclusivas do CTA**. Vencedor de linha em tabela usa
  `bg-realce` + peso, nunca cor de ação: dez marcas verdes num comparativo
  apagam o único botão da página.
- `ausente` — dado que o fabricante não publica. Neutro de propósito: ausência é
  constatação sobre a documentação, não defeito do produto. **Desde 18/10/2026
  é quase o mesmo cinza de `tinta-suave`** (#5f6a74): o tom antigo, #98a2ab,
  dava 2,59:1 sobre o branco e o Lighthouse marcava a home. A diferença para o
  dado publicado não está na cor — está no texto ("não informa") e no peso
  (normal contra negrito). No mesmo dia `bom` e `medio` escureceram para
  passar 4,5:1 sobre as faixas suaves, e as fotos sem `alt` (74 de 747)
  passaram a sair com o nome do produto (`lib/produtos.ts`).
- `atencao` — contras e divergência real entre fontes. Nunca para dado faltante.

Modo escuro com três estados (sistema, claro, escuro) em `components/tema.tsx`.
Os tokens mudam de valor, nunca de nome, para nenhum componente precisar saber
em que tema está. O script anti-flash no `<head>` roda antes da primeira pintura.

Duas larguras, e só duas: `--largura-prosa` (48rem) para texto corrido e
`--largura-ferramenta` (72rem) para buscador, comparador e categoria. A classe
`.dados` traz `tabular-nums`, sem o qual coluna de número não alinha as casas.

Fraunces nos títulos, Archivo na interface, IBM Plex Mono nos números — as mesmas
do viagemnalupa, de propósito, para os dois sites lerem como uma rede.

Marca: lupa com deerstalker, sem rosto. **Desde 17/10/2026 a marca é um
emblema renderizado + nome em texto** (`components/marca.tsx`), a pedido do
Allan — ele queria uma identidade "de alta resolução", como a do Vestígio
Oculto e do Xadrez Bélico, e uma logo para o perfil do Instagram. O emblema
(chapéu de tweed com fita verde-petróleo sobre a lente, anel de grafite, fundo
escuro, sem texto) foi gerado com gpt-image-2 em 17/10/2026, variação 2 de 4,
e mora em `public/marca/emblema-256.webp` (cabeçalho, rodapé e tira da home),
`app/icon.png` (favicon, 192 px) e `app/apple-icon.png` (180 px). O nome é
HTML, não imagem: "GUIA" pequeno em Archivo e "Produto na Lupa" em Fraunces,
trocando de cor com o tema — sem verde, porque a cor de ação é só do CTA. Os
SVGs antigos em `public/marca/` (símbolo e marca horizontal em cor, mono e
fundo escuro) ficam como kit vetorial, sem uso no site. O mestre em 1080×1080
para o Instagram está em `public/marca/emblema-1080.png`, e por isso também
no ar em `/marca/emblema-1080.png` — foi o jeito de o Allan baixá-lo no
celular. **O perfil é instagram.com/guiaprodutonalupa, no ar desde
18/10/2026**: está em `site.redes` (`lib/site.ts`), no rodapé e em /contato
com `rel="me"`, e no `sameAs` da Organization do JSON-LD (`EDITORA` em
`lib/schema.tsx`).

Proibido no projeto: **movimento automático de qualquer tipo**, contador
regressivo, selo de oferta, pop-up e banner lateral. O site tem que parecer
publicação, não loja.

**O que está proibido é o automático, não o mecanismo** — decisão do Allan em
14/09/2026, corrigindo uma versão anterior desta lista que proibia "carrossel"
sem qualificar. Carrossel operado pelo leitor pode: seta que avança porque
alguém clicou, trilho que rola porque alguém arrastou, miniatura que troca a
foto porque alguém escolheu. O que não pode é a peça andar sozinha: sem
intervalo de tempo, sem avanço automático, sem laço infinito, sem nada que
mude na tela enquanto a pessoa está lendo. A diferença não é estética, é de
quem está no controle — carrossel automático existe para mostrar o que o site
quer mostrar, não o que o leitor pediu.

Mesma lógica para "pop-up": o proibido é a camada que aparece sozinha e
interrompe. Camada aberta pelo leitor, que fecha no Esc, no botão e no clique
fora, é ferramenta.

**A galeria da ficha (`components/galeria-produto.tsx`)** segue essa regra:
trilho de miniaturas à esquerda, foto grande à direita, e tela cheia no clique
com as miniaturas do outro lado — o padrão da Amazon, pedido pelo Allan.
Nada gira sozinho e a tela cheia não aparece sozinha nem vende nada. Numa
ficha que não testa produto, ver a foto de perto é metade do que o leitor tem.
Setas do teclado trocam a foto, a rolagem do fundo trava enquanto está aberta
e o foco volta para o botão que abriu. Abaixo de `sm` o trilho desce para
baixo da foto, senão sobraria menos de 300 px para a imagem.

**A lista acima proíbe mecanismo de pressão de venda — e só isso.** Profundidade,
elevação, sombra, superfície colorida, faixa escura, ícone, gradiente e densidade
alta são permitidos e desejáveis: o site precisa parecer desenhado. Uma versão
anterior deste guia foi lida como "não ter estilo nenhum", e o resultado foi uma
página de filete de 1px sobre fundo branco, que ninguém confunde com publicação —
confunde com documento sem folha de estilo.

## Diretrizes de conversão e conteúdo (19/11/2026)

Pedido do Allan em 19/11/2026: tratar o site, o canal do YouTube e o Instagram
como um ecossistema só, com foco em intenção de compra. Esta seção traduz o
pedido para a arquitetura que já existe. **Onde ela e as "Regras editoriais
(inegociáveis)" divergirem, valem as regras editoriais**, até o Allan decidir
os três pontos listados no fim.

### O que o pedido confirma e já era regra

- Base factual só em documentação oficial, certificação e ficha. Nunca primeira
  pessoa de teste. Autoridade analítica: "segundo a ficha do fabricante", "a
  marca declara".
- Sem preço em reais no texto. Divulgação de afiliado em toda página comercial
  (`components/divulgacao.tsx`, `DivulgacaoComissao`).

### Frente 1 — análises e comparativos (onde cada pedido mora)

| Pedido | No repositório |
|---|---|
| Veredito rápido acima da dobra | Comparativo: `vencedores` no frontmatter (renderizado antes da tabela) e a seção `## Resposta rápida`, primeira do corpo, nos 56 comparativos desde 18–19/11/2026. Análise: `veredito:` (`components/veredito.tsx`). Guia: `escolhas`, um pick por perfil. |
| Tabela comparativa enxuta | `linhas` no frontmatter, `components/tabela-comparativa.tsx`. Só critério que decide compra; sigla sempre explicada. |
| Especificação traduzida em benefício | No corpo e no `porque` de cada vencedor. O benefício é descrito como o que a tecnologia serve para fazer, atribuído ("a marca declara"), nunca como resultado medido. |
| Para quem é e para quem não é | Análise: "não compre se você" (regra editorial) e `components/pros-contras.tsx`, contras antes dos prós. Comparativo: os perfis de `vencedores`. |
| CTA orientado à ação | `components/loja-cta.tsx`. Um CTA por produto por página, no máximo três blocos, sempre depois de uma entrega de valor. |
| FAQ com schema | `perguntas` no frontmatter emite `FAQPage` (`components/perguntas.tsx`). Guia desde 17/10/2026; **comparativo desde 19/11/2026**, com o título "Perguntas de quem compara os dois", depois das lacunas. Os 56 comparativos têm quatro perguntas cada, desde 19/11/2026. **Análise, desde 19/11/2026:** as quatro perguntas ("vale a pena?", "para quem serve?", "quem não deve comprar?", "o que o fabricante não informa?") são montadas de `veredito`, `pros`, `para`, `naoPara` e `lacunas` em `lib/perguntas-analise.ts`, para não haver resposta digitada duas vezes; `perguntas:` no frontmatter soma às quatro. **Ficha de produto, desde 25/11/2026:** `perguntas` em `dados/*.json` vira "Dúvidas de quem vai comprar <produto>" antes das fontes, com `FAQPage`. As perguntas saem das dúvidas repetidas nos anúncios do Mercado Livre, reescritas; as respostas, só da página do fabricante (resposta de vendedor não é fonte). São as mesmas dos Shorts "3 dúvidas antes de comprar". Primeiras quatro fichas: Electrolux LED13, Consul CRM44MB, Panasonic NA-F150B1T e Mondial MPN-01-B. |

Formato da `## Resposta rápida`: de dois a três parágrafos curtos, cada um
começando por "**Vai de <modelo>** se você…", seguido dos números da tabela que
sustentam a escolha; quando os dois produtos são a mesma máquina, dizer isso na
primeira linha. Só dado que já está em `linhas` ou em `vencedores`.

`descricao:` dos comparativos, desde 18–19/11/2026: abre com a pergunta da busca
("X ou Y?") e responde com dois ou três números, dentro de 160 caracteres. O
build quebra acima disso, e `npx tsc` e `npm run afiliados` **não** pegam: rodar
`npm run build` até passar de "Collecting page data".

### Frente 2 — calculadoras (o simulador)

- Arquitetura: `lib/simulador-<foco>.ts` (motor), `components/simulador-<foco>.tsx`
  (questionário), `lib/simulador-paginas.ts` (texto e tabela estáticos),
  `SLUG_DO_FOCO` e `APELIDOS_DO_SIMULADOR` em `lib/simulador.ts`, página em
  `/simulador/<slug>`. Especificação e regras em `docs/simulador.md`.
- No ar: ar-condicionado, air fryer, automação, câmeras, cooktop de indução,
  nobreak, refil de purificador e Wi-Fi.
- Fórmula documentada na tela: as três espécies de número de `docs/simulador.md`
  (do fabricante, regra do simulador, topologia) não se misturam.
- Resultado orientado à compra: recomendação técnica, de dois a três produtos
  **da base** compatíveis com o resultado, com `LojaCta`, e link para o guia ou
  comparativo da categoria (`components/leva-a-ficha.tsx`).
- **Sem placeholder de link de afiliado.** O link sai de `lojas.amazon` em
  `dados/*.json` e a tag entra por `lib/site.ts`. Produto sem ficha entra na
  lista sem link (decisão "opção A", de 28/09/2026).

### Frente 3 — YouTube e Instagram

- O material de cada vídeo mora **fora do repositório**, em
  `OneDrive\Documentos\Site Guia Produto na Lupa\Videos\AAAA-MM-DD-tema\`
  (roteiro.json, áudio, mp4, miniatura, legenda, `youtube.txt` e `youtube.md`),
  e o calendário em `Video piloto\calendario-youtube.md`. O repositório guarda
  só o que é publicado pelo site: `ig/agenda.json` e `public/ig/<data>-<nome>-reel/`.
- O pedido fala em `/conteudo-social/<slug>.md` dentro do repositório. **Não
  criado**: duplicaria a pasta de vídeos, e o repositório é público. Ver ponto 3
  das decisões pendentes.
- Cada vídeo longo rende um Short no dia seguinte e uma variação; o mesmo arquivo
  vira Reel pelo `ig/agenda.json`, às 19h.
- **Short e Reel nunca só com texto** (decisão do Allan em 17/11/2026): fundo em
  vídeo de banco (Storyblocks, conta do canal, clipes em `Video piloto\banco\`) e
  foto do produto. Texto não cobre rosto.
- CTA duplo no vídeo: links na descrição ("comprando pelo link, você paga o mesmo
  preço e ajuda a manter o canal") e convite para o comparativo, o guia ou o
  simulador no site.
- Antes de narrar, reler a ficha do fabricante. Se o site estiver desatualizado,
  corrigir a página com uma seção "Correção, em DD/MM/AAAA" antes do vídeo.

### Decisões pendentes — o pedido contradiz regra em vigor

1. **Preço relativo.** O pedido manda usar faixas ("categoria de entrada",
   "melhor custo-benefício da faixa"). A regra editorial proíbe preço relativo
   desde 07/11/2026, quando essas expressões saíram de 55 peças. **Em vigor: a
   proibição.** "Melhor custo-benefício" como rótulo de veredito cai na mesma
   regra.
2. **Texto do botão.** O pedido sugere "Ver preço atualizado na Amazon". O
   Allan decidiu "Comprar na Amazon" em 25/09/2026 (docstring de
   `components/loja-cta.tsx`). **Em vigor: "Comprar na Amazon".**
3. **Formato do vídeo e pasta social.** O pedido fala em vídeo de 6 a 10 minutos,
   carrossel por peça e arquivo em `/conteudo-social/`. O canal publica vídeos de
   2 a 3 minutos, terças e quintas, com o material no OneDrive. **Em vigor: o
   formato atual.**

### Títulos, 04/12/2026

- **Search Console, últimos 28 dias lidos em 04/12:** 111 cliques, 14,1 mil
  impressões, CTR 0,8%, posição 10. Fichas: 612 páginas, 7.895 impressões, 52
  cliques, 0,66%. Comparativos: 100, 4.319, 55, 1,27%. Análises: 41 páginas,
  796 impressões, posição 8,1 e **zero clique**. Só 598 consultas têm o texto
  visível, 1.414 impressões, cerca de 10% do total.
- **Teste de título das análises (07/11) encerrado sem vencedor:** os dois
  grupos ficaram em zero clique, e as buscas com "vale a pena" ou "é bom"
  somam 9 impressões. As 51 análises passaram a "<categoria> <marca> <modelo>:
  análise, prós e contras" (ou só "prós e contras" / "análise" quando não
  cabe em 60), sem pergunta e sem "ficha técnica", que é da ficha.
- **Fichas de celular:** os termos do título viraram processador, tela e
  bateria (eram bateria, tela e câmera), pelas buscas "a07 processador" e
  "a07 tamanho".
- **Soundcore P20i × P30i:** `tituloCurto` com "Fone Anker", que as buscas
  trazem. 959 impressões na posição 6,6 e 4 cliques antes da troca.
- **Conferir em janeiro**, com filtro de página `/reviews/` e comparação de
  datas antes e depois de 04/12.

### Descrição das fichas e títulos de comparativo, 05/12/2026

- **Search Console, 06/11 a 03/12:** 108 cliques, 14,5 mil impressões, CTR 0,7%,
  posição 10. Impressões por dia de ~390 (primeira semana) para ~790 (última).
  47 páginas com 40 ou mais impressões, posição até 10 e zero clique: 29 fichas,
  9 comparativos, 6 análises, 1 lista, 1 guia e 1 simulador. Com CTR de 0,7%, uma página de 60 impressões
  espera menos de um clique: zero ali é em boa parte acaso, não defeito.
- **Descrição da ficha com rótulo de busca** (`ROTULO_BUSCA` em
  `lib/descricao-produto.ts`): o rótulo curto do card não se explica fora dele.
  "total 6,2 L" virou "capacidade total 6,2 L"; "noturna 10 m", "visão noturna
  10 m"; "uso típico 14 dias", "bateria em uso típico 14 dias"; "tipo Câmera
  Wi-Fi interna", "câmera Wi-Fi interna". Celular abre com tela, bateria e chip
  (`ORDEM_BUSCA`). O card não mudou.
- **16 comparativos cujo `tituloCurto` terminava em ": qual"** passaram a
  "<categoria> A ou B: qual comprar", ou "A ou B: qual <categoria>" quando não
  cabe em 60.
- **As análises não mudaram**: o título delas é de 04/12 e a medição é em janeiro.
- **Conferir em janeiro** junto com as análises: filtro `/produtos/`, antes e
  depois de 05/12.

### Vinte comparativos pela impressão das fichas, 05/12/2026

- Critério: pares sem comparativo em que as duas fichas já têm impressão no
  Search Console (06/11 a 03/12), de preferência mesma marca e linha, que é o
  que rende (LED13 × LET13, P20i × P30i). Cada comparativo rende cerca de seis
  vezes o clique de uma ficha (53 cliques em 107 páginas contra 51 em 627).
- Publicados: WL 2660 Turbo × Combate Turbo 2600, Lenovo Tab 10.1 × Tab M9,
  MaxComfort 12.000 × 18.000, Amazfit Bip 6 × Active Max, T-Rex 3 × Active Max,
  Electrolux PA31G × PC01X, WAP Robot W200 × W1000, Electrolux DC35A × RE31,
  Samsung S3 24" 120 Hz × 100 Hz, Intelbras MHDX 1308 × MHDX 1008-C.
- Só com número que já está em `dados/`; lojas e fontes copiadas da base.
- **Segunda leva, mesmo dia e mesma regra:** WAP 5100 Turbo × 5100 Turbo Ultra,
  MaxComfort 23.000 Frio × Quente/Frio, Oster OBAT641 × OBAT640, Walita RI2242 ×
  RI2244, Deco X10 × X50, Electrolux MEO44 × MS37R, Philco PFR2200P × Walita
  NA230, Kärcher K5 × WAP Premium 2600, iPad A16 × Xiaomi Pad 7, Philco PLL10 ×
  Electrolux LL10X. São 20 comparativos novos no dia.
- **Conferir em janeiro** as impressões e os cliques dos vinte.

### Lista de monitores de 27 e ficha do Galaxy A07, 05/12/2026

- **Listas (`app/listas/[slug]`) ganharam três blocos:** tabela "Lado a lado"
  (campos de `colunas` do recorte ou os destaques da categoria), links para os
  comparativos que têm ficha da lista e, quando o recorte define `perguntas`,
  FAQ com `FAQPage`. A tabela vale para as dez listas.
- **`perguntas` do recorte é função**, recalculada no build: resposta com "a
  maior" ou "só" não fica falsa quando a categoria cresce. Só
  `monitores-27-polegadas` tem, por enquanto (350 impressões na posição 15,
  buscas "monitor 27 polegadas" e "acima de 27 pol. monitor").
- **Galaxy A07** (200 impressões na posição 27, buscas "a07 processador" e "a07
  tamanho"): cinco `perguntas` na ficha, com `perguntasDaBusca: true`, que troca
  a frase de introdução (as perguntas vêm do Search Console, não das lojas).
- **Description de celular** traz o processador sem o parêntese: "tela 6,7 pol,
  bateria 5.000 mAh e processador MediaTek Helio G99".

### Perguntas em 20 fichas, 27/12/2026 (P-0035)

- **Por quê:** as 20 fichas que mais apareciam no Google com poucos cliques,
  de 28/11 a 25/12/2026 (impressões / cliques / posição): lenovo-tab-10
  171/0/9,7 · samsung-galaxy-a17 161/0/30,8 · xiaomi-redmi-pad-2 136/0/15,1 ·
  electrolux-led17 116/0/7,3 · electrolux-maxcomfort-12000 115/1/6,6 ·
  apple-ipad-a16 115/0/9,4 · lenovo-tab-m9 112/0/9,3 · iphone-17 104/0/44,1 ·
  samsung-odyssey-g5-27 101/0/9,2 · samsung-galaxy-tab-a11 99/0/24,8 ·
  philco-pfr2200p 97/0/15,6 · motorola-moto-g17 97/0/24,6 · electrolux-dc35a
  92/0/6,9 · wap-wl-2660-turbo 82/0/7,1 · samsung-s3-24-100hz 73/0/9,0 ·
  philco-pll10 69/1/9,3 · basike-ba-2w 65/0/13,1 · intelbras-mhdx-1308
  64/0/20,4 · tplink-tapo-c320ws 59/1/8,6 · philips-walita-na230 57/0/9,0.
- **`perguntasDaBusca: true`** só nas cinco fichas em que todas as perguntas
  vieram de buscas reais do Search Console: Galaxy A17, Moto g17, iPhone 17,
  Galaxy Tab A11 e Redmi Pad 2 (o Galaxy A07 já tinha desde 05/12).
- **`perguntasDaFicha: true`** (campo novo) nas outras quinze: dúvidas básicas
  escritas para a ficha. A frase de introdução diz isso, em vez de dizer que
  vieram das lojas.
- **Buscas sem resposta oficial, deixadas de fora:** quando o A17 e o g17
  foram lançados, o manual da PFR2200P, o processador do A17 (a página da
  Samsung se contradiz, ver a divergência) e a lista de câmeras da linha
  MHDX 1008, que não tem ficha.
- **Dado novo nas fontes** (releitura de 27/12): A17 com leitor de digital,
  sem carga sem fio e nas cores azul, cinza e preto; g17 com duas entradas de
  nano SIM e uma de microSD, sem menção a eSIM.
- **Título, tituloBusca, descricaoBusca e description não mudaram:** estão em
  medição até janeiro. Conferir em janeiro se os cliques dessas 20 subiram.

### Links internos para comparativos e listas, 05/12/2026

- **Medido no build:** dos 136 comparativos, 134 não recebiam link de guia e
  134 não recebiam link de análise; as 20 listas só recebiam link da página de
  categoria, do índice de listas e do guia da categoria. Nenhuma ficha linkava
  para a lista em que entra.
- **Guia** ganhou "Comparativos desta categoria" (até 12) e **análise** ganhou
  "<produto> frente a frente", ou os cinco da categoria quando o produto não
  tem comparativo (`components/comparativos-relacionados.tsx`).
- **Ficha** ganhou as pílulas "Esta ficha está nas listas", pelo filtro de
  cada recorte: 94 fichas.
- Depois: 135 comparativos com link de guia e 68 com link de análise.

### Botão de compra no topo do comparativo e barra fixa no celular, 05/12/2026

Saiu de uma comparação de telas com Versus, RTINGS, Zoom, mybest e TudoCelular.
No comparativo o veredito ficava a ~900 px e o primeiro botão de loja a ~2.700
(desktop); no Versus os dois estão na primeira tela.

- **Comparativo (`app/comparativos/[slug]`):** o bloco "Já decidiu? Onde
  comprar" saiu de depois da "Resposta rápida" e foi para logo abaixo de "Quem
  ganha, e para quem" (posição de medição `topo`; `respostaRapida` deixa de
  receber clique em comparativo). A arte de capa, quando há, desceu para depois
  desse bloco. Primeiro botão agora a ~1.480 px no desktop e ~1.725 no celular.
- **Barra fixa (`components/barra-compra.tsx`), só abaixo de `sm`**, em
  comparativos e fichas; posição de medição `barraFixa`. Decisão do Allan. Para
  caber na regra "sem pop-up, sem movimento automático": não tem animação nem
  temporizador, está na página desde o início e some enquanto um botão de loja
  da própria página está na tela, fecha no X, deixa espaçador no fim do artigo
  e fica abaixo da faixa de consentimento. **Conta como bloco de CTA**:
  comparativo fica em três (topo, barra, fechamento), ficha em dois. Não pôr
  em página que já tenha três blocos sem tirar um.
- Não copiado dos concorrentes, de propósito: nota de 0 a 100, preço na página,
  alerta e histórico de preço, foto de especialista, faixa de anúncio no topo.
- O resto da lista entrou no mesmo dia; ver a seção seguinte.
- **Conferir em janeiro** no Umami: cliques por posição (`topo`, `barraFixa`,
  `fechamento`, `veredito`).

### Tabela, índice, cabeçalho do celular e tabela da categoria, 05/12/2026

Os cinco itens que sobravam da comparação com os concorrentes.

- **`TabelaComparativa` lê o vencedor da linha no próprio dado.** O valor
  inteiro entre `**asteriscos**` no `linhas[].valores` do frontmatter é quem
  leva a linha: sai em `bg-realce` + peso, com a palavra "melhor", e o
  cabeçalho da coluna conta "à frente em N linhas". **Era defeito no ar**: a
  célula imprimia o texto cru e 84 dos 136 comparativos mostravam os
  asteriscos. A tabela não decide sozinha quem ganha (em peso, o menor leva):
  quem marca é quem escreve. Linha com todos marcados é empate, sem realce.
- **Barra de proporção** na linha em que todas as células são "número +
  unidade" com a mesma unidade ("500 nits" contra "800 nits"). Célula com
  mais de um número ("2360 × 1640, 264 ppp") não ganha barra. Cinza, nunca
  cor de ação. Não é nota e não soma nada.
- **Índice das seções (`components/indice-secoes.tsx`)** em comparativo
  ("Neste comparativo") e análise ("Nesta análise"), fechado de saída num
  `<details>`: aberto, empurrava a tabela 330 px no celular. Seção nova que
  entrar na página precisa de `id` e de linha no índice.
- **Cabeçalho no celular**: só a linha de navegação fica presa (59 px); marca
  e busca rolam com a página. Antes eram 183 px presos numa tela de 812. O
  `<header>` usa `contents` abaixo de `md` (ver o comentário em
  `site-header.tsx`). **Esconder o cabeçalho ao rolar e mostrar ao voltar
  não entra**: é movimento automático.
- **Aviso de cookies no celular**: de 88 para 50 px (frase e rótulos mais
  curtos só abaixo de `sm`). Enquanto ele está à vista o `<html>` leva
  `data-faixa-cookies` e a barra de compra fixa não aparece.
- **Categoria com visão em tabela** (`components/buscador.tsx`): alternador
  "Cartões | Tabela"; na tabela, uma linha por produto, colunas à escolha
  entre os campos da categoria (abre com os destaques do card) e ordenação
  tocando no título da coluna. Sem botão de loja na tabela, de propósito.
- **"Outras comparações"** no comparativo: os comparativos que têm um dos
  dois modelos (na falta, os da categoria) e o link para `/comparar` com os
  dois já marcados.

- **Negrito em campo de dado.** O mesmo defeito dos asteriscos existia em
  `vencedores[].porque` (82 comparativos), `divergencias[].observacao` (117
  fichas), `escolhas[].porque` (7 guias) e `lacunas[]`: todos passam agora por
  `negrito()`. Campo novo que for impresso na tela e aceitar `**negrito**`
  precisa passar por ela; campo que vai para `description`, `title` ou
  JSON-LD continua sem marcação. Varredura do `out/` em 05/12: sobrou uma
  ocorrência, dentro de trecho de código num guia, que é texto literal.

- **Lupa na navegação presa do celular (`components/ir-para-busca.tsx`).**
  Com a busca rolando junto com a página, quem estava no meio de um texto
  não tinha como buscar. O botão salta para o campo do topo e põe o cursor
  nele; não abre camada nem campo novo.
- **Índice na ficha de produto** ("Nesta ficha"), com as seções que a ficha
  tem: transparência, divergências, comparado, ficha, relatos, perguntas,
  fontes, onde aparece, mais fichas.
- **Pílula de lista na ficha quebra linha.** "Esta ficha está nas listas"
  usa o título inteiro da lista, e `.pilula` é `nowrap`: no Galaxy A07 a
  página ia a 419 px de largura no celular. Título longo dentro de `.pilula`
  precisa de `!whitespace-normal max-w-full`.

### Vencedor da linha nos comparativos que não tinham marca, 05/12/2026

52 dos 136 comparativos não tinham nenhuma linha marcada com `**`; foram
lidos linha a linha e 46 ganharam marcas (122 linhas). Ficaram 6 sem marca
nenhuma, de propósito: Artisan Empire Red × Black Matte, Philco PMXE01 ×
Britânia BMX40A, Samsung U8000H × LG QNED70, Taiff Unique × Mondial Ultra
Sonic, Arno Ultragliss Plus × Electrolux ESI60 e JBL Tune 530BT × Philips
TAH2209. Total do site depois disso: 130 de 136 com marca, 416 linhas.

**A regra usada, e que vale para comparativo novo:**

- Só marca quando os dois lados publicam o dado. "Não informa" não perde
  linha: ausência é lacuna, não derrota.
- Maior leva: capacidade, bateria, autonomia, brilho, taxa de atualização,
  RAM, armazenamento, câmera, carga, garantia, mangueira, cabo, alcance,
  resolução, proteção IP, velocidade de rede. Menor leva: peso de aparelho
  que se carrega ou se veste, espessura, consumo, ruído.
- **Não se marca:** potência em watt (não diz quem faz melhor), dimensões,
  peso de aparelho que fica parado (geladeira, lavadora, lava-louças,
  torradeira, ventilador), linha de "conta nossa", contagem de velocidades
  ou de alto-falantes, e linha em que os dois lados usam unidades ou
  métricas diferentes (250 horas contra 18 meses; MBR contra MPRT).
- **A página manda na tabela.** Se as lacunas ou o texto dizem que o número
  não tem condição de medição publicada ou que os dois "não estão na mesma
  régua", a linha fica sem marca, mesmo com número maior de um lado. Foi o
  que tirou 19 marcas na revisão: vapor dos ferros, consumo de água e de
  energia das lavadoras, consumo da geladeira, vazão e consumo dos
  ventiladores, pressão das lavadoras de alta pressão WAP, velocidade dos
  SSD Kingston, bateria e carga rápida JBL × Philips, autonomia Huawei ×
  Xiaomi, tempo de recarga i2GO × Basike, eficiência e ruído dos PowMr.
  Mesma marca com o mesmo método presumido (Apple, Amazfit, Soundcore,
  Freedom) ficou marcada.
- Recurso "Sim" contra "Não" declarado dos dois lados marca o "Sim" quando
  o recurso é ganho evidente (cesto de talheres, controle remoto, aspira
  líquidos).

### Registro de 17 a 19/11/2026

- **Search Console, 20/10 a 16/11/2026:** 71 cliques, 9,52 mil impressões, CTR
  0,7%, posição 11,1. Comparativos: 54 páginas, 42 cliques, 2.208 impressões,
  1,9%. Fichas: 591 páginas, 29 cliques, 6.025 impressões, 0,5%. Análises, listas,
  guias e simulador: zero clique. `electrolux-led13-vs-let13` sozinho fez 28
  cliques; `soundcore-p30i-vs-p20i` teve 432 impressões e nenhum clique.
- **Os 56 comparativos mudaram em 18–19/11**: `descricao` nova e `## Resposta
  rápida`. No Soundcore mudaram também `titulo`, `tituloCurto` e `subtitulo`. Os
  comparativos eram a referência de CTR dos testes de título abertos em 07/11; **a
  medição do início de dezembro precisa separar antes e depois de 19/11**.
- **Processadores:** a Mondial passou a publicar "Itens inclusos" nas sete fichas
  (releitura de 17/11). Guia, comparativo MPN-01, `dados/processadores.json` e as
  duas páginas da Arno corrigidos. O `tituloCurto` do guia de processadores, que
  está no grupo de teste de 07/11, mudou junto.
- **Tablets:** Tab S10 Lite e Redmi Pad 2 relidos em 17/11, com correção datada.
- **Home com dados estruturados, 19/11:** `schemaHome()` em `lib/schema.tsx`
  declara `WebSite` e `Organization` (nome, logo, e-mail e perfis). Era a única
  página sem JSON-LD. O canal do YouTube entrou em `site.redes`, e por isso no
  `sameAs` de todas as páginas e no rodapé. **O peso da home não é problema:**
  o HTML tem 666 KB, mas viaja em 46 KB comprimido e responde em 0,1 s; dois
  terços são a cópia do conteúdo que o Next embute para hidratar a página.
- **Build quebrado em 18/11** por `descricao` de 177 caracteres no guia de
  processadores; o site ficou 25 minutos com o texto antigo. Depois de cada push,
  conferir o run em `api.github.com/repos/allangipa/guia-produto-na-lupa/actions/runs`.
- **Frase de preço retirada em 19/11:** o guia de processadores dizia "você não
  paga por mais potência: paga por acessório". Virou "a potência é a mesma nas
  três versões: o que muda são os acessórios", pela regra de preço relativo.
- **Perguntas dos comparativos (19/11):** quatro por página, tiradas das buscas
  reais ("X ou Y", "X é bom?", "X tem tal recurso?"), respondidas só com o que
  está em `linhas` e `vencedores`. `verificarPerguntas()` cobre guia e
  comparativo: pergunta termina em "?" e resposta tem 80 caracteres ou mais.

## Estado atual e próximos passos

- **O conteúdo de demonstração com produtos fictícios já foi apagado.** Tudo
  que está publicado tem fonte oficial declarada.
- **Inventário em 07/11/2026: 752 produtos em 36 categorias, 36 guias,
  56 comparativos e 46 análises.**

  Esta linha já esteve errada aqui duas vezes. Em 14/09 dizia "70 produtos, 7
  guias, 8 comparativos e 1 review"; em 25/09 foi corrigida para 463 produtos
  mas manteve "7 guias e 14 comparativos", que já eram 27 e 44. **Conferir
  contando os arquivos antes de confiar nesta linha**, e atualizá-la ao mexer
  na base:

      python -c "import json,glob;print(sum(len(json.load(open(f,encoding='utf-8'))) for f in glob.glob('dados/*.json')))"

  O funil desenhado em "Estrutura de conteúdo" é guia → comparativo → análise,
  com o clique de afiliado acontecendo na análise, com o leitor já decidido.

  **Os dois gargalos fecharam.** As 30 categorias têm guia, comparativo **e
  análise** — em 25/09 só 12 tinham qualquer peça, e em 26/09 ainda havia 17
  categorias sem análise nenhuma. Hoje são 38 análises para 50 comparativos, e
  o funil desenhado acima termina na análise em toda categoria.

  **Antes de abrir categoria nova, escrever análise.** Guia ranqueia para
  "melhores X" e comparativo para "X ou Y", mas quem está a um passo de
  comprar pesquisa o modelo — e é essa página que converte. A regra continua
  valendo para a próxima categoria que abrir: ela nasce com as três peças.

  E há uma leitura do Allan que vale registrar, de 25/09: **ele prefere
  comparativo a análise**, porque "não temos os produtos em mãos". A regra não
  proíbe a análise — as 18 publicadas nasceram só de documentação, como os
  comparativos —, mas o comparativo é ficha contra ficha e não sugere posse em
  momento nenhum. Ao propor peça nova, propor comparativo por padrão.

- **A peça editorial leva de volta para a ficha, desde 26/09/2026.** O caminho
  ficha → peça foi aberto mais cedo no mesmo dia; a volta não existia. Medido
  antes: os 27 guias linkavam para a ficha das escolhas deles, e **nenhum dos 44
  comparativos e nenhuma das 19 análises** linkava para ficha nenhuma. A peça
  citava o número, dizia de qual fonte ele saiu, e não dava ao leitor como
  chegar aos outros vinte campos da mesma ficha.

  `components/leva-a-ficha.tsx` entra depois das lacunas nas duas: quem acabou
  de ler "o que o fabricante não informa" tem como pergunta seguinte o que ele
  informa. O rótulo carrega o contador de campos ("15 de 22 campos") porque
  "ver a ficha" não diz o que se ganha ao clicar — e o contador fala na mesma
  unidade do selo de transparência do topo da página.

  **Não é CTA e não usa cor de ação**, logo não conta para o teto de três blocos
  por página. Num site que não testa produto a ficha campo a campo não é
  apêndice: é a matéria-prima do texto, e é onde moram as divergências entre
  fontes e a data de cada consulta. Mandar o leitor conferir é parte do método.

- **Escovas secadoras abriu em 26/09/2026, com 26 fichas de quatro marcas.**
  Saiu do nó "Escovas Rotativas" do ranking da Amazon, onde 27 dos 30 mais
  vendidos são de marca com página oficial. Mondial 7, Philco 8, Britânia 7,
  Cadence 4.

  **Não entra aqui a escova alisadora** (esquenta as cerdas, não sopra ar, 47 a
  75 W) nem a escova térmica passiva. São três produtos com a mesma palavra no
  nome, lado a lado no mesmo ranking, e as fichas não se comparam.

  **O achado da categoria é que a ficha quase não existe.** Vinte e uma das 26
  declaram exatamente 1.300 W, e os campos que decidiriam a compra estão todos
  em zero: pontas na caixa (0 de 26), diâmetro da escova (0), revestimento (0),
  jato de ar frio (0), comprimento do cabo (0). O "4 em 1" mora no nome do
  produto — e a Britânia BEC05T diz "4 em 1" no título e "3-em-1" no próprio
  endereço da página.

  **Philco e Britânia publicam 2,9 campos de 16, em média; Mondial 5,7 e
  Cadence 6,0.** O contraste está dentro da própria casa: as mesmas Philco e
  Britânia publicam temperatura, velocidade, grade removível, íons e cabo na
  ficha de SECADOR. O molde existe e não foi aplicado à escova.

  A Cadence usa **quatro unidades diferentes no campo "Consumo"** das quatro
  escovas que vende — 39 kWh/mês, 36 kWh/mês, "1,2 KW/H" e "1,2 kWh" —, e a
  ESC710 e a ESC720 têm a mesma potência e discordam entre si por um fator de
  trinta.

- **Abrir categoria nova exige mexer em quatro lugares**, e dois deles quebram
  o build com mensagem clara: `lib/specs.ts` (o Campo[] e o registro em
  `camposPorCategoria`), `lib/categorias.ts` (a entrada e a ordem),
  **`lib/departamentos.ts`** (sem isso a categoria não aparece na navegação e o
  build para) e `dados/<slug>.json`. Mais as três peças editoriais que a regra
  do projeto pede.

- **Processadores abriu em 26/09/2026, com 17 fichas de quatro marcas.**
  Mondial 7, Philco 4, Britânia 3, Arno 3.

  **O achado é o "X em 1".** A Mondial vende o MESMO MPN-01 como 5 em 1, 7 em 1
  e 9 em 1, em duas cores — seis páginas — e as seis fichas são idênticas campo
  a campo, incluindo a frase que descreve as funções. As FOTOS oficiais mostram
  conjuntos de acessórios diferentes, então os produtos diferem de verdade; o
  que não existe é a diferença escrita em campo. **Isso torna a falta pior, não
  melhor** — e é assim que o guia escreve.

  A Arno é o contraponto na mesma categoria: vende MP62 "16 funções" e MP72
  "24 funções" e lista o conteúdo da embalagem peça por peça, quatro contra
  sete. Só 3 fichas em 17 listam, e as três são Arno.

  **Philco e Britânia não têm campo de potência em processador.** Nenhuma das
  sete fichas delas. O watt vive no título. Campos preenchidos: Mondial 11,0 e
  Arno 10,0 contra Philco 2,8 e Britânia 2,7 — a maior distância entre marcas
  já medida neste site.

  Mas elas ganham um crédito que o guia dá: **as cinco únicas fichas que
  declaram trava de segurança são Philco ou Britânia.** Num motor que gira
  lâmina exposta, é o campo mais consequente — e Mondial e Arno não o têm.

- **Mixers abriu em 26/09/2026, com 20 fichas de quatro marcas.** Mondial 7,
  Britânia 5, Philco 5, Elgin 3. **Mixer não é batedeira** — dividem o mesmo nó
  do ranking da Amazon e não têm um campo em comum. A batedeira tem tigela e
  fica na bancada; o mixer vai dentro da panela.

  **O eixo da categoria é o par total × útil do copo**, que é o mesmo truque da
  air fryer (caixa × cesto) e do aspirador (balde × útil). Nove fichas declaram
  o mesmo copo de 1.050 ml; **duas dizem quanto cabe dentro** — 800 ml, 24% a
  menos — e as duas são Philco. O caso mais claro é a PMX1000: jarra de 1,2 L
  com 600 ml úteis, e copo de 950 ml com os mesmos 600. A jarra é 26% maior por
  fora e não rende um mililitro a mais.

  **A Mondial responde 12,0 campos de 16 nesta categoria** — e é também a que
  mais se contradiz: o M-15 em três cores tem três fichas que discordam sobre
  haver botão de liga-desliga e sobre o aparelho triturar ou misturar.

  **Aqui estava escrito que 12,0 era "o número mais alto já medido neste site em
  qualquer categoria", e era falso** — conferido em 26/09/2026 contra a base
  inteira. A Apple responde 19,3 campos de 23 em celulares, a Motorola 18,5, a
  Samsung 18,3 de 24 em tablets e a LG 16,9 de 21 em monitores. Eletroportátil
  publica menos que eletrônico, e média de marca não se compara entre categorias
  com número de campos diferente. **Superlativo de categoria se confere contra
  `dados/*.json` inteiro antes de escrever.**

- **O campo "consumo" é armadilha de mercado, e o site já caiu nela.** Em
  26/09/2026, quatro fichas de sanduicheira publicavam `consumoKwh` com um
  valor que era exatamente a potência dividida por mil — Cadence SAN400 e
  SAN260, Oster OGRL230 e OGRL610. Não é consumo: consumo depende de quanto
  tempo o aparelho fica ligado. Era o watt renomeado, e **este site o
  republicou como se fosse um segundo dado**. Os quatro campos foram
  esvaziados com a divergência escrita.

  Em 26/09/2026 o mesmo padrão apareceu em **cinco de doze torradeiras**, de
  três marcas — Electrolux ETS10 e TOP70, Oster OTOR600 e OTOR650 e Cadence
  TOR200 —, e os cinco campos foram esvaziados do mesmo jeito. O guia da
  categoria creditava a Oster por "publicar até o consumo separado, 0,75 e
  0,65 kW/h", elogiando o número falso; o trecho foi reescrito. **A contagem
  pune quem acerta:** a WAP WTE1, ficha mais completa da categoria, não tem o
  campo, e por isso parecia publicar um dado menos que as cinco erradas.

  O erro é do mercado, não de uma marca: Philco, Britânia, Arno, Electrolux,
  Oster e Cadence fazem isso, em secador, batedeira, sanduicheira, grelha,
  torradeira e ferro — a Philips Walita traz "Consumo 1,47" para 1470 W e
  "Consumo 1,4" para 1400 W. Mas a
  mesma Cadence publica "36,00 kWh/mês" no grill GRL200 e "24,00 kWh/mês" na
  sanduicheira SAN405, que são contas certas — as duas formas convivem no
  mesmo catálogo, com fator de trinta entre elas. **Ao apurar qualquer
  categoria, conferir se o campo de consumo é potência/1000 antes de
  publicá-lo.**

  Em 26/09/2026 o padrão reapareceu em **ferro, torradeira e cooktop**, e a
  Oster OTOP100 acrescentou uma variação nova: **"37,50kWh (127V) / 60,00W
  (220V)"**. A primeira metade é uma conta certa — 1.250 W por trinta horas —, e
  a segunda é o mesmo cálculo com a unidade trocada por watt. Quando o campo
  parecer uma conta de verdade, **conferir as duas metades**: as trinta horas
  não estão escritas em lugar nenhum da ficha.

  **Em 18/10/2026 o padrão apareceu em nove de vinte cafeteiras**, de quatro
  marcas (Oster, Britânia, Philco, Cadence), e o site tinha caído nele de novo:
  a análise da Oster OCAF300 listava "publica consumo em kWh" entre os prós e
  chamava os 0,6 kWh de "dado incomum", e o comparativo OCAF650 × OCAF600 tinha
  uma linha "Consumo declarado: 0,75 kW/h". Os nove campos foram esvaziados com
  divergência, e a análise e o comparativo ganharam nota de correção. Com o
  campo vazio, a OCAF300 caiu de 93 para 87 no selo e deixou de ser "a maior
  nota de transparência da categoria" — as Electrolux ECM20, ECM22 e ECM25,
  que publicam um consumo que não é watt ÷ 1.000 (0,139 e 0,169 kWh), ficaram
  em 93. A nota editorial de transparência da análise desceu de 8,0 para 7,5 em
  07/11/2026, com aprovação do Allan: dois dos três motivos dela (o consumo e
  ser a ficha mais completa da categoria) tinham caído.

- **Os dez produtos sem o campo `categoria` eram as primeiras fichas de
  fone** (`dados/audio.json`, de 14/09). O site não lia o campo — a categoria
  sai do nome do arquivo em `lib/produtos.ts` —, mas a contagem por Python
  sobre o JSON não batia. Campo acrescentado em 07/11/2026.
- **Produto sem link de afiliado sai da base.** Decisão do Allan em 26/09/2026,
  depois que a caça de links levou a cobertura de 76% para 91%: "os que não
  estão no site da Amazon pode apagar no site". Saíram 40 produtos, 120 arquivos
  de imagem e as entradas deles em `lib/variantes.json` — imagem e manifesto
  andam juntos, senão o guard de `variantes-conferir.ts` quebra o build.

  **Apagar produto é reescrever texto publicado.** Os guias contam fichas ("13
  das 24 publicam vazão"), e cada remoção muda todo número de contagem da
  categoria. Os 40 exigiram 60 reescritas em 5 guias, 2 comparativos e 1
  análise, mais a troca de uma escolha publicada — o WAP Turbo 1600 era o pick
  de "maior sucção" e saiu da base, e o lugar passou para o WAP GTW 55. Ao
  apagar produto, rodar a conferência de números antes de commitar.

  A exceção é produto em pré-venda, que não pode ter link por não ter sido
  lançado: `nasLojasEm` no futuro fica. Hoje é só o iPhone Duo.

  **O que isso custou, e fica registrado para não se esquecer:** a amostra
  passou a ser "o que a Amazon vende", e não "o mercado". Em secadores isso
  encolheu a Taiff de 20 para 10 fichas, e a força do achado "0 de 20 publica
  peso" caiu junto.

  **Os 40 saíram de CINCO categorias, não duas** — secadores 17, batedeiras 10,
  aspiradores 8, lavadoras de alta pressão 3 e ferros 2. As duas primeiras foram
  repostas de manhã e as outras três só à tarde, depois que o Allan pediu a
  reposição de novo e a conferência mostrou que faltavam. **Ao apagar produto,
  anotar todas as categorias afetadas**, senão as menores somem da conta.

  **As cinco estão repostas em 26/09/2026**, com marca nova em vez de
  mais modelos das mesmas, e voltaram ao tamanho de antes da remoção:
  **batedeiras 26 → 40** (7 Mondial, 3 Oster, 1 Philco, 1 Electrolux, 2 Arno) e
  **secadores 28 → 45** (7 GA.MA Italy, 4 Mondial, 2 Philco, 2 Britânia,
  2 Elgin); **aspiradores 16 → 24** (2 Mondial, 2 Britânia, 2 WAP, 1 Electrolux,
  1 Kärcher); **lavadoras de alta pressão 23 → 26** (3 Kärcher); **ferros 22 → 24**
  (2 Philips Walita). Entraram cinco marcas que a base não tinha: Mondial e Oster
  em batedeiras, GA.MA Italy e Elgin em secadores, Kärcher em lavadoras e
  aspiradores, Philips Walita em ferros. O casamento foi feito pela página oficial
  primeiro e pelo ASIN depois — a Amazon vende variantes de cor que o
  fabricante não documenta, e essas ficaram de fora.

  **A reposição achou o que a remoção tinha deixado para trás.** O guia de
  batedeiras ainda contava Philco 10 e Britânia 10 na tabela de marcas; o de
  secadores dizia "quarenta e cinco" no subtítulo e "28" nas lacunas, na mesma
  página, e a seção de contradições descrevia três produtos que já tinham
  saído da base. Os dois comparativos de secadores estavam inteiros com os
  números de antes. **Ao mexer no tamanho de uma categoria, reconferir também
  os comparativos e as análises dela, não só o guia.**
- `contato@guiaprodutonalupa.com.br` está publicado em `/sobre`, `/metodologia` e
  no rodapé de toda análise. **A caixa precisa existir de verdade** — é o único
  canal de correção de um site sem autor-pessoa, e endereço morto derruba a
  credibilidade que o resto da estrutura tenta construir.
- Nenhuma análise tem imagem ainda. O suporte está pronto (`produto.imagem` +
  `components/foto-produto.tsx`), esperando press kit de fabricante real.
- **As duas primeiras categorias**, abertas em 14/09/2026 e mantidas aqui como
  referência de método — as duas saíram dos mais vendidos da Amazon Brasil, não
  de palpite. Hoje são 27; o que segue descreve como as primeiras nasceram, e a
  regra de escolher por ranking continua valendo para as próximas. **Fones de ouvido** (`dados/audio.json`): dez
  modelos, cada um com ASIN, link de loja e foto oficial. **Cozinha**
  (`dados/cozinha.json`, esquema `camposCozinha`): dez airfryers, as dez
  primeiras do ranking de Air Fryers da Amazon Brasil em 14/09/2026 (Walita
  NA341, NA230 e NA130, Mondial AFON-12L e AFN-50, Philco PFR2200P, PAF40A e
  PAF65A, Oster OFRT520, WAP Barbecue), com guia e comparativo. A Elgin
  Facilita Fry (5ª do ranking) ficou de fora por decisão do Allan: a Elgin
  não lista o modelo no próprio site, e sem página oficial não há foto
  licenciável — **produto sem foto oficial não entra**. Fryer analógica leva
  `naoSeAplica: ["funcoesPredefinidas"]`. Meta da categoria: 20, quando o
  Search Console mostrar tráfego.
  A regra da categoria é separar `capacidadeTotalL` (a caixa) de
  `capacidadeUtilL` (o cesto), e registrar em `divergencias` quando a listagem
  da Amazon contradiz o fabricante (a NA341 tem duas: temperatura mínima e
  timer). Páginas da Philips/Walita, Philco e Mondial só entregam a tabela
  técnica com JavaScript — ler pelo navegador (`window.__STATE__` nas lojas
  VTEX), nunca por fetch simples. Powerbank foi aposentado porque os modelos
  catalogados não eram vendidos no Brasil; o esquema `camposEnergia` ficou em
  `lib/specs.ts`. Próximas categorias, na ordem da fila: tablets, periféricos,
  máquinas de lavar, casa conectada.
- **Página da Motorola: a tabela não é a ficha inteira.** Aprendido em
  08/10/2026, com uma análise publicada errada no mesmo dia. A API VTEX da loja
  (`/api/catalog_system/pub/products/search/<slug>/p`) devolve a tabela em
  `allSpecifications`, e é ela que as fichas Motorola leram em setembro. Mas
  brilho em nits, vidro (Gorilla Glass), estabilização óptica, microSD e
  resistência a água moram no **corpo da página** (`PdpContent`, inclusive
  numa resposta de perguntas frequentes) e nas **notas de rodapé numeradas**
  (`[1]`, `[2]`…). A análise do Moto g35 disse que a página não dava nits, vidro
  nem informação sobre água; o corpo dava 1.000 nits, Gorilla Glass 3 e "aparelho
  não resistente à água/imersão". Corrigida no mesmo dia, com nota de correção.

  **Os rodapés são o melhor material dessas páginas**: definem cada superlativo
  ("a melhor tela da categoria" = mais brilhante de uma faixa de preço, com
  data), a capacidade **certificada** da bateria (5.100 mAh contra os 5.200
  "comuns" do g86 e do g56) e o perfil das "41 horas" (uso misto com espera).
  **Ao apurar Motorola, ler tabela, corpo e rodapé**, e citar preço de rodapé
  nunca: a régua deles é faixa em reais, e o site não publica preço.

  **Corrigidas no mesmo 08/10/2026 as fichas do Moto g06, do g56 e do Edge 60
  Fusion**, que tinham brilho, vidro e água em branco quando o corpo da página
  respondia (g06: IP64, Gorilla Glass 3 e 19 horas de vídeo; g56: 1.000 nits,
  Gorilla Glass 7i; Edge: 4.500 nits, Gorilla Glass 7i, IP69). A correção
  achou um erro pior: **g56 e Edge tinham a proteção IP tomada do título do
  anúncio da Amazon** — varejo num campo de fabricante, contra a regra da casa.
  O corpo da página oficial declara as duas, e a fonte foi trocada. O
  comparativo A57 × g86 dizia que "nenhum fabricante Android da base publica
  horas de vídeo"; com as 19 h do g06 virou falso e foi reescrito nomeando o
  produto.

- **Celulares** (`dados/celular.json`, esquema `camposCelular`) abriu em
  14/09/2026 com a linha iPhone de 2026: 18 Pro, 18 Pro Max, 17, Air e Duo,
  tudo das páginas de especificações da Apple Brasil (`apple.com/br/.../specs/`,
  HTML estático — lê por fetch). `bateriaMah`, `memoriaRamGb` e `garantiaMeses`
  contam para a transparência de propósito: a Apple nunca publica os três, e
  isso é dado. Em 14/09 entraram cinco Android dos mais vendidos (Galaxy A17
  e A57, Moto g06 e g86, POCO X8 Pro), lidos nas lojas oficiais (Samsung Shop
  e Motorola são VTEX — `window.__STATE__`; Xiaomi é `mi.com/br/.../specs`).
  As tabelas das lojas oficiais têm erro: a Samsung troca os campos de carga
  do A57 (fica `null`, com a explicação na fonte), a Amazon lista "371
  quilogramas" para o g06. Android sem carga sem fio leva
  `naoSeAplica: ["cargaSemFioW"]` — ausência declarada não é omissão. Fotos vêm do Apple Store (`store.storeimages.cdn-apple.com`),
  só com a URL exata — mudar `wid`/`hei` dá 404. Pro Max usa a mesma foto do
  Pro. O Duo não tem ASIN ainda (pré-venda em 16/10); `lojas: {}` é aceito e o
  CTA some sozinho.
- **Tablets** (`dados/tablets.json`, esquema `camposTablet`) abriu em 14/09
  com dez modelos do ranking de Tablets da Amazon: Galaxy Tab A11+, S10 Lite,
  S10 FE e A11, Redmi Pad 2, Xiaomi Pad 7, Lenovo Idea Tab e Idea Tab Plus,
  Huawei MatePad SE 11 e iPad (A16). Ficaram de fora VAIO TL10 (sem página
  no site da VAIO) e Positivo. Fontes: Samsung Shop tem uma API JSON pública
  (`shop.samsung.com/br/api/catalog_system/pub/products/search?ft=...`,
  sem "+" na busca) que devolve `allSpecifications` — mais confiável que o
  `__STATE__`; Xiaomi só publica Redmi Pad 2 e Pad 7 em `mi.com/global`, e
  isso fica escrito na fonte; Lenovo abre só no navegador. Campo que
  diferencia a categoria: `canetaInclusa` (na caixa, não "compatível") e
  `atualizacoes` (só a Lenovo declara). Quando o fabricante se contradiz
  (Xiaomi Pad 7: "sem adaptador" e "adaptador" na mesma página), o campo fica
  `null` com a explicação na fonte.
- **Monitores** (`dados/monitores.json`, esquema `camposMonitor`) fechou a
  fase 1 em 14/09 com dez do ranking de Monitores da Amazon: LG 24G411A,
  27G411B, 24MS500, 24GS60F e 20U401A; AOC 24G50F, 27G50F e 22B35HM23;
  Samsung Essential S3 24" 120 Hz e Odyssey G5 32". Ficaram de fora Haiz,
  BRX e 3green (sem página oficial) e o Samsung S3 100 Hz (LS24D300, que a
  Samsung Shop não lista mais — entrou o LS24F320 de 120 Hz no lugar).
  Fontes: LG tem a "Especificação chave" no fim da página (abrir no
  navegador, rolar, **não clicar em nada** — um botão "mais" leva para outra
  página); AOC linka de aoc.com.br para `detalhesdoproduto.com.br/a/...`,
  páginas de campanha sem brilho/contraste/portas; Samsung pela API JSON.
  O par de campos `tempoRespostaMs` + `medidaResposta` existe porque GtG e
  MPRT/MBR não são a mesma medida — a LG escreve que o MBR de 1 ms escurece
  a tela e desliga o FreeSync, e isso vai para a ficha.
- **Liquidificadores** (`dados/liquidificadores.json`, esquema
  `camposLiquidificador`) abriu em 14/09 com dez do ranking de Liquidificadores
  de Bancada da Amazon: Mondial L-99 FB, L-550-B e L-900 FB; Oster OLIQ610;
  Britânia BLQ1300P; Walita RI2242 e RI2110; Philco PH900; Electrolux
  EBL1000; Arno LQ19. O campo que define a categoria é `capacidadeUtilL`,
  como na airfryer — seis das dez publicam. Fontes: todas VTEX
  (`window.__STATE__`), com o mesmo padrão `?map=ft` para achar a URL.
  Divergências fartas: a Amazon lê o nome do modelo como potência (Philco
  PH900 → "900 W", real 1200), lista a capacidade útil como se fosse a do
  copo (Walita RI2242 → "2 L", real 3 L de copo) e erra a potência da
  Mondial (500 vs 550 W); a Electrolux se contradiz na própria página
  ("1000W" no título, "a partir de 900 W" na tabela) e o campo fica `null`.
  A categoria `cozinha` passou a se chamar **Airfryers** na tela, mantendo a
  URL `/categorias/cozinha/` que o Google já indexou.
- **Cafeteiras** (`dados/cafeteiras.json`, esquema `camposCafeteira`) abriu em
  14/09 com dez **elétricas de filtro** do ranking da Amazon: Oster OCAF300,
  OCAF600 e OCAF650; Electrolux ECM10, ECM20, ECM22, ECM25 e ECM30; Mondial
  C-30-18X-FB; Britânia BCF19B. Só filtro de propósito — cápsula (Nespresso,
  TRES) tem ficha de outro tipo (pressão em bar, reservatório) e vira
  categoria própria; italiana/moka não tem ficha elétrica nenhuma. O eixo é
  a **xícara de 40 ml**: os campos `capacidadeL`, `xicaras` e `mlPorXicara`
  andam juntos porque "38 xícaras" é 1,5 L. Só Oster (escreve o asterisco
  "*xícara de 40ml") e Britânia (publica litros e cafezinhos na mesma tabela)
  permitem a conversão. A Mondial tem um campo "Quantidade em ML por xícara"
  preenchido com "Não se aplica"; a Electrolux não publica potência do ECM30.
  Site da Black+Decker Brasil está fora do ar — os dois modelos deles ficaram
  de fora por falta de foto oficial.
- **Cafeteiras de cápsula** (`dados/cafeteiras-de-capsula.json`, esquema
  `camposCafeteiraCapsula`) abriu em 01/01/2027 (P-0037), separada das de
  filtro como a nota acima previa, com três fichas, uma por sistema, saídas do
  ranking de cafeteiras da Amazon de 27/12/2026: Nespresso Essenza Mini C30
  preta 110 V (ref. C30-BR-BK-NE2), Arno Nescafé Dolce Gusto Genio S Basic
  DGS5 grafite 127 V e TRES Passione preta 110 V (ref. 20038999). Nasceu com as
  três peças: guia `cafeteiras-de-capsula`, comparativo
  `nespresso-essenza-mini-vs-dolce-gusto-genio-s-basic` e análise
  `nespresso-essenza-mini-c30`. O eixo é o **sistema de cápsula**, e o campo
  escreve só a compatibilidade que o fabricante publica; nenhuma das três
  declara aceitar cápsula de outro sistema. Potência segue a regra das
  chaleiras: a coluna é a da versão 110/127 V, a de 220 V fica na fonte.
  Achados: a Nespresso responde 13 de 14 campos (por isso a análise é dela)
  e, na lista "Especificações principais", que fica fora da tabela técnica,
  declara **tomada de 20 A**, classe A+ sem kWh e "5–6 cápsulas"; a página da Arno dá duas alturas (11 e 27,2 cm), "2
  temperaturas" e "4 ajustes", função XL de "até 300 ml" e "+30ml", e o
  "consumo" de 43,5 kW/h*/mês é a potência × 30 h (campo vazio, divergência
  registrada); na Passione, o manual (0,7 L, 1260 W, 1 ano) e a Mercafé, loja
  oficial do grupo (650 ml, 1250 W, 5 anos "incluindo 90 dias do prazo
  legal"), discordam, e reservatório e potência ficaram vazios. A página da
  Essenza Mini 220 V (C30-BR3-BK-NE2) mostrava em 29/12/2026 a tabela de outra
  máquina e não foi usada. Os códigos de modelo das listagens da Amazon não
  batem com os do fabricante em duas fichas (Arno 1510002267, TRES 20038998):
  título, cor e tensão batem, e a nota está na fonte de varejo de cada uma.
- **Aspiradores** (`dados/aspiradores.json`, esquema `camposAspirador`) tem
  **TRÊS campos de capacidade**, e não um: `capacidadeTotalL` (o balde),
  `capacidadeUtilL` (o que cabe de sólido) e `capacidadeUtilLiquidosL`. São
  três porque aspirador de pó e água tem duas capacidades úteis diferentes, e
  três dos quatro que publicam separam as duas — forçar um número só seria
  escolher pelo fabricante.

  Até 25/09/2026 havia um campo só, `capacidadeReservatorioL`, e o site
  repetia o número do nome do produto. A reapuração das 24 fichas mostrou a
  razão entre o que cabe e o que o nome anuncia:

      Britânia BAS87        20 L no nome,   5 L úteis  →  25%
      WAP Cyclone Max      2,5 L no nome,   1 L útil   →  40%
      WAP Robot W1000      600 ml,        260 de pó    →  43%
      WAP GTW Inox 50       50 L no nome,  31 L úteis  →  62%
      WAP Turbo 1600        25 L no nome,  17 L úteis  →  68%
      os quatro robôs                                  → 100%

  O W1000 é o que mais engana: os 600 ml são a **soma** do tanque de água (350)
  com o depósito de pó (260).

  **O achado da categoria é sobre quem publica sucção.** Watt é o que o motor
  consome; vácuo é o que o bocal faz. Dos 24, dezessete declaram vácuo: **WAP
  em 15 de 15, Midea em 2 de 2, e Electrolux, Philco e Britânia em 0 de 7.**
  Sem esse número não dá para saber se um Philco de 2.000 W puxa mais que um
  WAP de 450 — e puxa menos: 22.000 Pa do WAP Magic contra 20.000 do GTW Inox
  70 Duo, que tem 2.000 W.

  Sete fichas ficaram só com o total migrado, sem útil, porque a página oficial
  não respondeu. Ver a lista em "Páginas de fabricante que morreram".

- **Purificadores de AR foram investigados em 26/09/2026 e NÃO abrem.** Fica
  registrado para não se gastar a pesquisa de novo.

  **Zero das sete marcas brasileiras com catálogo vende um purificador de ar
  documentado** — Electrolux, Philco, Britânia, Midea, Mondial, WAP e Consul,
  todas zero. A Electrolux vende o **filtro HEPA de reposição** para um
  purificador de ar que não lista mais: o consumível sobreviveu à página do
  produto.

  **Existe uma ficha documentada no país**: a Xiaomi Smart Air Purifier 4 Lite,
  em `mi.com/br`, e ela é boa — área de cobertura de 25 a 43 m², **PM CADR de
  360 m³/h** e ruído de ≤ 61 dB(A). O CADR é o eixo que a categoria teria: mede
  o ar limpo entregue por hora, contra os m² que o anúncio estampa. Uma marca
  não é categoria: sem segunda ficha não há comparativo nem contagem, e a nota
  de transparência mediria uma amostra de um.

  **O ranking é de importador sem página.** LEVOIT, Purivortex, MOOKA,
  FULMINARE, Tailulu, Priestley e Ropo lideram; `levoit.com.br` e
  `coway.com.br` não resolvem. O nó mistura quatro produtos — purificador,
  umidificador/aromatizador, ozonizador e desumidificador — e vários anúncios
  declaram a área em **pés quadrados** ("1.035 pés²", "1.680 pés²"), listagem
  americana traduzida sem adaptar.

  **Quando reabrir a investigação:** se alguma das marcas brasileiras voltar a
  listar purificador de ar, ou se a Xiaomi passar de um modelo. O esquema já
  está desenhado na cabeça do problema: CADR, área em m², ruído, classe do
  filtro (H11/H13), vida útil do refil e consumo.

- **CFTV (câmeras e gravadores) abriu em 29/09/2026 com 21 fichas e as três
  peças**: guia `dvr-para-casa`, comparativo MHDX 1304 × Hikvision
  DS-7204HGHI-K1 e análise do MHDX 1316. Foi apurada para o /simulador montar o
  projeto de câmeras com produto de verdade (DVR, câmera, HD em TB, fonte em A).
  10 DVRs (7 Intelbras, 3 Hikvision) e 11 câmeras cabeadas Intelbras.

  **Desde 29/09/2026 a categoria tem também os acessórios do projeto**: 9 HDs
  de vigilância (WD Purple 1–8 TB, Seagate SkyHawk 1–6 TB), 4 cartões microSD
  WD Purple (Intelbras) e 7 fontes Intelbras (EF 1201L a EF 1210+, e as fontes
  nobreak EFB 1201 e EFB 0501). Ficaram em CFTV, e não em `armazenamento`, porque
  o guia de armazenamento conta "7 fichas" em quase todo parágrafo. Achados:
  **as duas marcas de HD prometem 64 câmeras e 180 TB/ano, e as duas coisas
  não cabem no mesmo ano** (a WD define a câmera como 3,2 Mb/s: 64 delas escrevem
  ~807 TB/ano); **a EF 1205 promete 20 câmeras de 300 mA com 5 A de saída**
  (6 A — campo vazio, divergência); as fontes saem com 12,8 V ± 5% e parte das
  câmeras Intelbras declara aceitar até 13,2 V; os dois datasheets de HD não
  declaram rotação. O cartão WD Purple de 32 GB é o 1º mais vendido de microSD
  na Amazon; o datasheet declara 500 ciclos de gravação, e o simulador calcula a
  vida útil com isso.

  **O modo Full HD só vale para câmera da lista.** A Intelbras publica, num PDF
  à parte, as câmeras compatíveis com a gravação em 1080p cheio da linha 13xx.
  Das seis câmeras 1080p da base, a VHD 3220 Full Color+ (B e D) e a VHD 1230
  Full Color MIC não estão — com elas o gravador grava 1080p Lite mesmo com o
  modo ligado. O datasheet do MHDX 1304 diz o contrário ("todas as câmeras
  intelbras com resolução full hd"); os do 1308 e do 1316 remetem à lista, e
  vale a lista. O simulador avisa (`MODO_FULL_HD_13XX` em
  `lib/simulador-cameras.ts`) — ao entrar câmera Intelbras nova, conferir se
  ela está no PDF.

  **O eixo é o "1080p" que o DVR grava.** A Intelbras define no rodapé do
  datasheet: 1080p Lite é **960 × 1080**, metade da largura da câmera Full HD.
  A série 1000-C e os três Hikvision K1 não gravam 1920 × 1080 em canal
  nenhum. A linha MHDX 13xx grava — no "modo Full HD", que **desliga a
  detecção de pessoas e as câmeras IP a mais** (escrito no datasheet). O MHDX
  1316 grava 1080p cheio em só 8 dos 16 canais, a 10 qps. O campo
  `gravacao1080p` guarda isso por extenso, e o simulador pergunta ao leitor o
  que ele prioriza e diz como configurar.

  **Os dois DVRs Intelbras mais bem ranqueados na Amazon estão
  descontinuados** pela tabela comparativa da própria Intelbras (MHDX 1004-C
  e 1016-C), e a página de produto deles redireciona para Ajuda e Downloads.

  **A Amazon não tem nó de DVR.** O MHDX 1008-C ranqueia em Interfones
  Residenciais, o 1308 em DVD Players e Gravadores. Posição em nós diferentes
  não se compara; a seleção seguiu séries completas de 4/8/16 canais. Nas
  câmeras cabeadas, as 20 mais bem colocadas que apareceram nas buscas são
  todas Intelbras.

  **Onde mora cada dado Intelbras:** datasheet em PDF (`backend.intelbras.com`,
  baixa por curl; o `www` devolve 403 fora do navegador e os links de PDF só
  aparecem depois de a página renderizar), garantia no manual (1 ano = 90 dias
  legais + 9 contratuais), **HD máximo na "Tabela comparativa de gravadores
  2025"** (o datasheet remete a outro documento) e **distância máxima de cabo
  coaxial no manual da câmera**, não no datasheet. Hikvision: página
  `hikvision.com/pt-br` em HTML estático (curl funciona), duas das três em
  inglês; garantia na tabela de Troca Expressa — **24 meses para DVR série 72,
  o dobro da Intelbras**. Leia tabela de datasheet pelo PDF renderizado quando
  o layout em colunas embaralhar: aconteceu com três câmeras e com o iMHDX 3108.

  Datasheets que se contradizem, registrados em `divergencias`: VHD 3220 D é
  "câmera bullet analógica" no título e dome na tabela; as Full Color+ se
  chamam "analógica" no título e declaram HDCVI/AHD/HDTVI; as 3220 Full Color+
  têm "Full Color" no nome e "Função Luz Branca: –" na tabela (campo vazio).

- **O simulador de automação ficou completo em 29/09/2026**, e casa conectada
  foi de 8 para 44 fichas: Intelbras 19 (linha Mibo Smart — interruptores Wi-Fi e
  Zigbee, relés ECW, controle MCR, central Zigbee MCA 1002, sensores, módulo de
  portão, detector de fumaça, acionador de cortina, fechaduras MFR), Positivo 10,
  TP-Link Tapo 5, Nova Digital 4, Ekaza 1. Campos novos: `precisaHub`,
  `precisaNeutro`, `teclas`, `alimentacao`, `alcanceM`, `dispositivosHub`.

  **A regra do motor é "um aplicativo só"**: escolhe o app que cobre mais peças
  do projeto e avisa onde entra um segundo. App vem do campo `appProprio`; ficha
  que não nomeia herda o app mais comum da marca (a Intelbras tem dois de
  verdade: Mibo Cam na câmera, Mibo Smart no resto).

  **Neutro, corrigido na mesma noite:** a primeira rodada achou só interruptor
  que precisa de neutro (Intelbras, Positivo, WEG, Tramontina, Ekaza, PPA, Fame,
  Avant, AGL, Steck, Haiz, Nova Digital — por frase ou por diagrama). A varredura
  seguinte achou **três marcas que declaram dispensar**: Legrand MatixGO
  JB4413CM2 (dimmer Zigbee, 5 W mínimo, 75 W a 110 V e 125 W a 240 V; o gateway
  JB4510C que ele exige PRECISA de neutro), Panda Plus AMG-NS01/03/04 (Wi-Fi,
  capacitor na caixa; marca da importadora AMG Group; garantia só a legal) e
  Coibeu. **A Coibeu ficou de fora**: o CNPJ do rodapé é de atacado de
  vestuário, com endereço diferente do publicado, e a loja não publica garantia
  nem Anatel. Sem o número exato de teclas sem
  neutro, o motor indica o sem neutro com mais teclas (sobra tecla) e diz isso. **Funcionar sem internet é
  raro por escrito**: MCR 1001 e MCP 1001 declaram PRECISAR de internet; a
  central MCA 1002 declara que os Zigbee seguem sem ela.

  **Ficaram de fora, e por quê:** Nova Digital LITE, WS-US8, NFZB-3 e o hub
  HNZ-PRO3 (fotos oficiais com selo "Powered by tuya"/"Works with Alexa"); Elgin
  (foto com celular e logo montados ao lado do produto — **decisão do Allan em
  29/09/2026: fica de fora até a Elgin publicar foto só do produto**, porque
  "produto sem foto dá uma impressão de site falso"); Nova Digital ZC-GM42 (foto com a caixa); Tapo H100 e interruptores
  Tapo (sem anúncio nacional ou só 100–120 V); sensores 433 MHz da Positivo (sem
  anúncio); Tuya/Zemismart/Sonoff (sem página oficial no Brasil).

  **Segunda rodada, no mesmo 29/09/2026: casa conectada foi a 78 fichas**, com
  meta de três opções por tipo. Entraram lâmpadas (Tapo L530E, Intelbras ELW
  1001, Tramontina, Steck, Avant), tomadas (Positivo Plug Max, Intelbras EWS 301,
  Tramontina TS 441, Avant), tomadas de embutir (Intelbras ETW 1002, Ekaza T217 —
  tipo próprio, "Tomada de embutir inteligente", para não concorrer com as de
  encaixar), relés WEG e Tramontina, módulos de portão WEG, Garen e PPA, câmeras
  Wi-Fi (Tapo C310, C320WS, C510W, C113, C216, C210; Intelbras iM5 SC, iMX C,
  iM4 C; Positivo externa), sensores KaBuM! smart e WEG Home com as centrais
  deles, e a sirene Intelbras ISI 1001. **Sensor de vazamento: zero** — ninguém
  com página oficial e anúncio vende. Ficaram de fora Rossi (foto com QR code
  de instalação), JWCOM (fotos com nome de arquivo do Mercado Livre, licença
  incerta), Google Nest (não é vendido oficialmente no Brasil).

  **Os Echo entraram com foto da sala de imprensa da Amazon**
  (press.aboutamazon.com), que vale como press kit do fabricante — nunca a foto
  da página de produto da loja. A sala de imprensa não tem foto de toda cor:
  **o link do Echo Show 5 e do Echo Dot Max foi trocado para o anúncio da cor
  da foto** (preto e branco), porque foto de outra cor engana quem compra. A
  página de produto da Amazon é a fonte de fabricante dos Echo, já que a Amazon
  é a fabricante. O Echo Dot Max é o único Echo que declara hub Zigbee.

  **Cada peça da lista mostra até 3 opções da base** (`OPCOES_POR_ITEM` em
  `lib/simulador-lista.ts`), decisão do Allan: a indicada com o porquê, as outras
  com o que muda, para o visitante ter escolha. No bloco de compra, agrupadas por
  peça, cada produto uma vez. **Sem link para busca geral da Amazon** — mostraria
  produto sem ficha. O Allan confirmou em 29/09/2026 que a comissão vale para
  outra compra feita na Amazon depois do clique no link do site.

- **Nobreaks abriu em 29/09/2026, com 18 fichas de sete marcas** — Intelbras 4,
  Ragtech 4, TS Shara 3, SMS 3, JBR 2, NHS 1, Coletek 1 — e as três peças: guia
  `nobreak-para-casa`, comparativo Attiv 600 × Attiv Seno 700 e análise do XNB
  720. Apurada para o /simulador pôr nobreak de verdade no projeto de câmeras.
  Saiu do nó No-Breaks para Computador da Amazon (16364776011), que mistura
  nobreak com DPS, estabilizador e bateria avulsa.

  **O eixo é VA contra watt.** 14 das 18 declaram fator de potência 0,5: o
  "600 VA" entrega 300 W. **Só 9 declaram os watts**; nas outras nove, os watts
  do anúncio não saem do fabricante — a Amazon lista "Potência máxima: 1400
  Watt" para os TS Shara de 1400 VA, e o título do Ragtech NEP 3200 diz
  2.240 W que a Ragtech não publica. O NHS Mini 4 declara 600 VA, fator 0,5 e
  "250 W contínuos": a conta dá 300, que a ficha chama de pico.

  **O segundo eixo é a onda e a fonte com PFC ativo.** 13 das 18 não são
  senoide, com cinco nomes para a mesma coisa (semissenoidal, senoidal por
  aproximação, senoidal modificada, PWM, retangular). Só 3 autorizam fonte PFC
  por escrito, 4 desaconselham e 11 não dizem. A ficha do Attiv 600 lista
  "computador desktop" como ideal e avisa no rodapé contra fonte PFC.
  **Não escrever "a maioria das fontes tem PFC ativo"**: não há fonte listada
  que sustente; a frase da casa é "muitas fontes têm, e a etiqueta diz".

  **Autonomia só vale com a carga.** 5 de 18 dão a carga em watts; 6 dão em
  aparelhos; 7 não dão nada. O manual do XNB 720 tem 16 cenários, 6 de CFTV
  (60 min com 8 câmeras de IR ligado) — e dá ao XNB 1440, com o dobro de
  bateria, menos minutos em dois cenários. O simulador indica o XNB 720 quando
  ele cabe, por ser o único que declara watts e autonomia com câmeras.

  **Ficaram de fora:** Ragtech NEP 600 e NEP 1200 (17º do ranking), porque a
  única foto na página da Ragtech é a caixa com frase de venda. A Coletek SAFE
  1200 tem duas versões com o mesmo nome e as mesmas fotos (7 e 9 Ah); o
  anúncio é a SAFE1200BK, conferida pelo número da peça. A JBR é importadora
  (o manual diz), o site é `jbrenergy.com.br` e os PDFs ficam no Google Drive.
  Desde 29/09/2026 o simulador pergunta também **o que precisa dar para ver**
  em cada distância (degraus DORI da IEC 62676-4) e escolhe a câmera pelos
  pixels por metro que o ângulo e a resolução declarados dão ali — e avisa
  quando o DVR em 1080p Lite grava metade disso. Ver `docs/simulador.md`.

- **Cooktops de indução abriu em 26/09/2026, com dezesseis de seis marcas** —
  Electrolux 4, Midea 3, Dako 3, Oster 3, Philco 2, Britânia 1. Dako é marca
  nova na base. Todas as fichas vieram de catálogo VTEX
  (`/api/catalog_system/pub/products/search?ft=`), inclusive `www.dako.com.br`.

  **O eixo é a soma das zonas contra a potência total.** A Electrolux IE4TW é a
  única de quatro bocas que publica zona por zona: 1.900, 1.800, 1.800 e
  1.900 W, que somam **exatamente** os 7.400 W declarados — e cada uma vai a
  2.000 W em boost, o que daria 8.000. Não é erro de conta da marca: a central
  de potência reparte o que tem, e o boost de uma boca sai de outra. **O que
  nenhuma das dezesseis fichas escreve é essa frase**, e sem ela quem lê quatro
  zonas de 2.000 W conclui que pode usar as quatro assim.

  A Electrolux IC30 leva ao extremo: **três campos de potência com 3.700 W,
  3.600 W e 1.800 W na mesma ficha**, mais "1.800W a 2.800W (x2)", que colocaria
  duas zonas em 5.600 contra um total de 3.600. Publicamos o do campo chamado
  total.

  **Seis das dezesseis não publicam um único watt**, e duas delas são Electrolux
  de quatro bocas — a mesma marca da IE4TW, mesmo ano, mesmo modelo de página.
  A IE60P também não traz prazo de garantia.

  **Cegueira complementar, de novo** — o mesmo padrão de ar-condicionado,
  purificadores e furadeiras. Electrolux publica potência por zona (2 de 4) e
  zona flexível em campo (1 de 4), e nunca disjuntor nem detector de panela.
  Dako publica detector de panela (3 de 3) e disjuntor (2 de 3), e nunca a
  potência de zona nenhuma. Dako responde 13,3 campos de 16 por ficha, contra
  10,8 da Electrolux e **4,0 de Philco e Britânia**.

  **Três fichas em dezesseis dizem qual disjuntor a instalação pede:** Dako
  Select 40 A, Dako Diplomata 32 A, Midea CYAD11 20 A. Num aparelho de 7.400 W
  a 220 V são 34 ampères, e treze fichas deixam o comprador descobrir na hora.
  A Dako Supreme, do mesmo catálogo e com os mesmos 7.200 W da Select, **não
  traz o campo** — nem o de acabamento da mesa.

  Achados avulsos que valem para outras categorias:

  - A Midea E3 Even Pro declara **7.400 W nos três campos de tensão**, 127 V,
    220 V e bivolt, com "Tipo de tomada: Não Informado". A 127 V seriam 58 A. O
    campo de tensão ficou vazio: não dá para saber pela página em que tensão o
    produto é vendido.
  - A Midea FreeZone tem o campo **"Potência (220v)" preenchido com "220v"** e o
    campo "Frequência (Hz)" com **"A obter dados. Aguarde alguns segundos e
    experimente cortar ou copiar novamente"** — a mensagem de erro da área de
    transferência do Windows. Os dois juntos dizem como a ficha foi montada.
  - A Philco PCT05IFP declara **9300w no endereço da página** e em campo nenhum.
    Mesmo caso do "3-em-1" na URL da Britânia BEC05T.
  - **Philco e Britânia trazem "Tripla chama: Não"** nas três fichas — campo de
    queimador a gás num cooktop que não tem chama. O molde do fogão foi
    aplicado à indução e trouxe a ausência de um recurso irrelevante enquanto
    deixou de fora potência, níveis, timer e trava. As fotos oficiais mostram
    que a Philco PCT10A e a Britânia BCTE10A são **o mesmo aparelho com
    logotipos diferentes**: mesmo painel, mesmos seis programas na serigrafia.
  - A Dako tem o campo **"Potência dos Queimadores" preenchido com "9 níveis"**
    na Diplomata e na Select — o único campo que diria a potência de zona,
    ocupado pela contagem do controle, que já está no campo de baixo.
  - **As três Oster repetem a armadilha do consumo.** OTOP402: 6.000 W e
    "Consumo 6.0kW/h". OTOP202: 1.800/3.000 W e "1,8kW/h / 3.0kW/h". A OTOP100
    é o caso novo: **"37,50kWh (127V) / 60,00W (220V)"** — a primeira metade é
    uma conta certa de 1.250 W por 30 horas, a segunda é 60 kWh escrito em
    **watt**. Nenhuma das três declara as trinta horas.
  - A Midea CYAD11 declara nos campos avulsos **"Produto Profundidade (cm): 380"**
    — milímetro com rótulo de centímetro, um cooktop portátil de 3,8 metros. O
    campo consolidado da mesma página diz 4 × 29,5 × 38 cm.

  **Zona flexível: 1 ficha em 12 declara em campo** (Electrolux IE8FB). Outros
  quatro produtos trazem "Zona Flex", "FreeZone" ou "Zona Flexível" no nome e em
  campo nenhum — mesma régua do "X em 1" dos processadores.

  **A Britânia BCT04P ficou de fora**: única de quatro bocas da marca, sem
  anúncio na Amazon. Sai pela regra de 26/09. Cooktop a gás e vitrocerâmico
  elétrico também não entram: não têm zona, nem nível de potência, nem dependem
  de panela ferrosa.

  **Erro pego antes de publicar:** a ficha em `/cooktop-de-inducao-4-zonas-com-
  unicook-flexivel-preto-electrolux--ie8fb-/p` é o modelo **IE8FB**
  (B083X6799Y), e eu tinha pareado com o ASIN do IE80P (B082FQCN5W). São
  produtos diferentes no mesmo catálogo. **Link de afiliado se confere contra o
  título do anúncio, não contra o slug da página do fabricante.**

  **Foto rejeitada na auditoria:** a principal da Oster OTOP202 e a da Philco
  PCT05IFP eram peças de campanha com texto de venda sobreposto ("COOKTOP 2 EM
  1... Pode ser utilizado no formato embutido", "FUNÇÃO TURBO", "AQUECIMENTO POR
  INDUÇÃO"). Trocadas por foto de produto da mesma página. As três Dako, marca
  nova, passaram limpas.

- **Furadeiras e parafusadeiras abriu em 26/09/2026, com treze de quatro marcas** —
  Mondial 5, WAP 4, Bosch 2, Philco 2. Departamento novo: **Ferramentas**.

  **O eixo é torque contra voltagem, e a prova está numa ficha só.** A Mondial
  vende a FPF-05 com o nome **"Parafusadeira Recarregável 48V"** e a tabela
  técnica da mesma página declara **"Voltagem da bateria: 4,8V"** — o mesmo
  número com a vírgula apagada. O anúncio na Amazon escreve 4,8V: o varejo
  acertou e o nome do fabricante não. Para escala, ela declara 3 Nm; a
  parafusadeira a bateria mais forte da base tem 12 V e declara 30 Nm.

  **E o watt também não mede força.** Dois produtos da mesma linha da WAP:
  WF-700K10 com **700 W e 40 Nm**, EFPI-1000 com **1.000 W e 9 Nm**. Os dois
  giram a 3.000 rpm; o que muda é a redução, e o watt não registra redução.

  **Cegueira complementar de novo:** torque aparece em 5 de 13 fichas (Mondial 2,
  WAP 3) e diâmetro de perfuração em 5 de 13 (WAP 3, Bosch 2). **Só a WAP
  WF-700K10 publica os dois.** A Bosch, referência técnica da categoria, publica
  CINCO diâmetros de perfuração por produto — madeira, concreto, aço, tijolo e
  alvenaria — e nenhum torque nas furadeiras de tomada: ela reserva o torque para
  as parafusadeiras a bateria.

  **A maior concentração de campo-com-valor-errado já encontrada:** Mondial
  PI-10MA com "Torque: Sim", Mondial FI-RH-01M com "Velocidade: Sim", Philco
  PPF120MF com "Tensão da bateria: Bivolt" — bateria não é bivolt, o valor é do
  carregador. Três divergências em treze fichas, mais a do 48V.

  **Fontes:** Mondial, WAP e Philco por API VTEX. **Bosch exige o número de
  pedido de cada produto** (`/br/pt/products/<slug>-<numero>`) e um clique em
  "Mostrar mais" para abrir a faixa de perfuração — não responde a consulta em
  lote, e por isso entraram só dois modelos. **Black+Decker, DeWalt, Makita e
  Vonder** aparecem no ranking e não têm catálogo que responda. **Martelete não
  entra:** encaixe SDS e energia de impacto em joules, outra ficha.

  **Os anúncios sem marca lideram as duas listas** e declaram "48V", "36V",
  "Torque 32Nm" e "Torque 55Nm" nos títulos. Sem página de fabricante não entram
  — e o guia diz isso, apontando que a única ficha da categoria que explica de
  onde sai um "48V" é a da Mondial, que diz 4,8.

- **Purificadores de água abriu em 26/09/2026, com dezessete de cinco marcas** —
  Electrolux 5, Consul 5, IBBL 3, Midea 2, Philco 2.

  **O eixo é a vida útil do refil, e ela vem em duas unidades que brigam.** Oito
  fichas em dezessete publicam. A Consul é coerente: 1.500 L em 6 meses e 2.250 L
  em 9 meses dão os mesmos **250 litros por mês** nos cinco modelos. A IBBL dá os
  **mesmos 6 meses** a um refil de 2.000 litros e a dois de 3.000 — para fechar, a
  casa de um beberia 333 L/mês e a do outro 500. **Nenhuma das 17 publica o
  consumo diário que o prazo assume.** O litro é o número honesto; o mês é o litro
  já dividido por uma suposição não escrita.

  **O segundo eixo é reservatório × taxa de reposição**, o mesmo desenho da air
  fryer. Compressor repõe 1,2 a 1,4 L/h; pastilha eletrônica repõe 0,2 a 0,27 —
  seis vezes menos, com o mesmo rótulo "água gelada". O Electrolux PA31G leva
  **4 horas** para reencher 0,8 litro.

  **As marcas são cegas em lugares complementares**, como no ar-condicionado:
  Consul publica o refil em 5 de 5 e a taxa de resfriamento em 0 de 5; Electrolux
  publica a taxa em 5 de 5 e o refil em 0 de 5. Quem quer os dois não tem ninguém.

  **Philco é o piso da base:** 4 campos de 19. Não publica reservatório, taxa,
  refil, classe de filtragem, consumo, peso nem medidas — num aparelho que filtra
  a água que a casa bebe.

  **Fontes:** todas VTEX — `loja.electrolux.com.br`, `www.consul.com.br` (71
  campos, a mais rica), `www.midea.com.br`, `www.ibbl.com.br` (a profundidade
  varia muito entre modelos da mesma marca: Viváx 17 campos, Novo E-Due 30),
  `www.philco.com.br`. A **ABNT NBR 16098** entra como fonte `regulador`: P de
  partícula, C de cloro, B de bactéria, cada letra com o nível. **Ficaram de
  fora** bebedouro de garrafão, que não liga na rede, e os filtros de parede e
  torneira da Lorenzetti, cujo site não responde à API.

  **Campo com valor de outro campo, de novo:** as cinco Electrolux trazem
  "Consumo de energia (kW/h): 0,075 Kw" — potência num campo de energia, com uma
  unidade que não existe. Campo vazio, divergência escrita.

- **Ar-condicionado abriu em 26/09/2026, com quinze splits de três marcas** —
  Electrolux 6, Midea 5, Elgin 4 — e é a categoria mais bem documentada da base:
  13,7 campos de 17, com a ficha da Electrolux chegando a 104 campos na origem.

  **O eixo é a área em metros quadrados.** O anúncio vende BTU; a pergunta de quem
  compra é se serve para o cômodo. **Seis fichas em quinze publicam a área, e as
  seis são da linha MaxComfort da Electrolux.** A régua de mercado — 600 a 800 BTU
  por m², que a LG atribui a "muitos profissionais" — tem 33% entre os extremos.
  **Corrigido em 29/09/2026:** o guia, o comparativo MaxComfort 9000 × Ecomaster
  e a análise do MaxComfort 12000 diziam que a LG manda usar 600 com pouco sol e
  800 com muito, e a LG não diz isso; nem estava nas fontes. A conta de verdade
  da LG está no código do simulador dela (600/m² + 600/pessoa, +15% sol, +20%
  N/NE/CO, TV 400, computador e frigobar 600) e é a base da calculadora.

  **Atalhos para o simulador, desde 29/09/2026** — antes ele só estava no
  rodapé: "Simulador" no cabeçalho, uma faixa com os oito projetos na home
  (depois da tira de números) e um aviso nas fichas das oito categorias que
  ele atende (`components/leva-ao-simulador.tsx`, mapa em
  `FOCO_DA_CATEGORIA`, `lib/simulador.ts`). Não é CTA e não usa cor de ação.
  **Desde 07/10/2026 o mesmo atalho entra nos guias**, logo depois das
  escolhas por perfil e antes do texto (`app/guias/[slug]/page.tsx`): os oito
  guias das categorias com ferramenta levam à sua, e guia novo dessas
  categorias leva sozinho. É também o caminho do robô do Google até as
  `/simulador/<slug>`, a partir de páginas que ele já indexou.

  **Uma URL por ferramenta, desde 29/09/2026** — `/simulador/ar-condicionado`,
  `/nobreak`, `/air-fryer`, `/refil-purificador`, `/cooktop-inducao`,
  `/cameras-de-seguranca`, `/wi-fi` e `/automacao-residencial`. Antes as oito
  dividiam `/simulador`, e o Google via uma página com título genérico para
  oito buscas diferentes. Cada página tem título e H1 da busca ("Calculadora
  de BTU"), o questionário e **uma tabela montada da base no build** (BTU por
  área, VA × W × onda, litro × cesto × batata, refil a 5/8/12 L/dia, corrente
  por cooktop, DVRs, cobertura por unidades, peças de automação por tipo) —
  é o HTML que o buscador lê, e muda sozinho quando a base muda. Textos e
  tabelas em `lib/simulador-paginas.ts`; base de cada página em
  `lib/simulador-base.ts` (só as categorias que o motor lê); slugs em
  `SLUG_DO_FOCO`. **Mudar um slug quebra link indexado.** `/simulador` virou
  a porta de entrada com os oito cards e redireciona o endereço antigo
  `?projeto=ar` no navegador (`components/simulador-redireciona.tsx`). As oito
  estão no sitemap.

  **Air fryer no /simulador desde 29/09/2026.** Achado que vale para o guia da
  categoria: o manual da Mondial AFON-12L, de 12 litros, aceita 400 g de batata
  por vez — menos que a AFN-40, de 4 L (500 g) —, e Philco PAF65A (6,5 L),
  PAF95A (9,5 L) e Britânia BFR50 (5,5 L) têm a mesma tabela, com 800 g. Campos
  novos `batataMaxKg` e `pessoasDeclaradas`, com `contaTransparencia: false`
  para não mudar as contas já publicadas no guia.

  **A calculadora de ar-condicionado está no /simulador desde 29/09/2026**, como
  quarto projeto. Usa a conta da LG como fonte de fabricante — não é regra
  nossa, e por isso não leva o rótulo "regra do simulador". Split pelo menor
  tamanho que cobre a conta; dentro dele, menor consumo anual declarado.

  **Cada marca publica um terço, e um terço diferente.** Área: só Electrolux.
  IDRS, o índice sazonal oficial do INMETRO: só Midea, 4 de 15. Garantia do
  compressor: só Electrolux. Ruído: 5 Electrolux e 1 Elgin. Só dois campos são
  unânimes: faixa do INMETRO e vazão de ar. Não dá para comparar as quinze pelo
  mesmo critério, e isso é o guia.

  **A garantia aqui não é 12 meses.** Electrolux declara 5 anos no produto e 10 no
  compressor, em campos separados; Elgin, 3 anos; Midea preenche o campo com
  "90 dias (Prazo Legal)" e chega a 2 anos com a estendida. E a **foto oficial da
  Midea traz um adesivo de "10 anos de garantia no compressor"** que não existe em
  campo nenhum da tabela — registrado como divergência nas cinco fichas dela, sem
  adotar o prazo: ler garantia num adesivo seria trocar a fonte pela nossa leitura.

  **Campo preenchido com valor de outro campo, de novo.** A Electrolux tem
  "Eficiência EER: 80%" — EER é razão, não porcentagem — e o mesmo campo aparece
  no catálogo dela com "550 W", "350 W", "3,24" e a letra "A". A Midea põe o
  consumo anual no campo de IDRS no modelo de 12.000 e deixa o de consumo vazio.
  A Elgin declara os mesmos 600 m³/h de vazão em três capacidades diferentes.

  **Fontes:** Electrolux e Midea têm API VTEX rica (`loja.electrolux.com.br`,
  `www.midea.com.br`); Elgin também, com 25 campos. **LG e Samsung ficaram de
  fora**: a página brasileira da LG entrega quatro linhas de "Especificação chave"
  e o botão de ver todas não abre tabela legível; a loja da Samsung publica treze
  campos, quase todos de título e descrição. **Climatizador é outra categoria** —
  sete dos trinta mais vendidos do nó são climatizador, que não tem compressor,
  BTU nem etiqueta de condicionador de ar. Mesmo caso da escova alisadora.

- **Kärcher e Philips Walita entraram em 26/09/2026, e as duas surpreenderam.**

  A **Kärcher** é líder do segmento de lavadora de alta pressão e **publica
  menos que as marcas brasileiras**: a Prática Black não traz potência nem
  tensão na tabela, o aspirador VCL 2 não traz potência, e o VCL 1 Stick tem
  **uma única linha** de dados técnicos — por isso ficou de fora. O prazo de
  garantia não está em página de produto nenhuma; está só nos termos
  (`/br/servicos/garantia.html`), que dizem "1 ano, sendo 3 meses de garantia
  total obrigatória e mais 9 meses de garantia complementar". As páginas
  carregam o aviso "Pode conter conteúdo gerado por inteligência artificial".

  Duas fichas da Kärcher declaram **"Cor: Amarelo"** enquanto a foto principal
  da mesma página e o anúncio na Amazon mostram preto — amarelo é a cor
  institucional da marca e parece ser o padrão do catálogo. Fica registrado como
  divergência porque **é por cor e tensão que se confere se o ASIN corresponde à
  ficha**, e foi assim que dois casamentos errados foram pegos neste dia.

  A **Philips Walita** publica em `walita.com.br`, que é VTEX com
  `window.__STATE__` e tem API de catálogo (`?ft=DST2020`, sem "+"). O modelo
  **mais caro documenta menos**: Série 5000 com 10 campos contra 15 do Série
  2000. O vapor contínuo de 25 g/min e o jato de 180 g estão no título do
  anúncio da própria marca e **não na tabela dela**.

- **Páginas de fabricante que morreram, ou publicam a ficha errada.** Levantado
  em 25/09/2026 ao reapurar aspiradores, e vale como aviso para qualquer
  categoria — fonte oficial não é permanente:

      britania-bas1010p   devolve o título genérico da loja
      electrolux-stk17    idem
      philco-pas1810      redireciona para a página de categoria
      philco-pas4000v     abre, mas não renderiza linha de capacidade
      midea-powerdust     a ficha traz "Capacidade BTU: 9.000 BTU" —
                          especificação de ar-condicionado numa página
                          de aspirador
      philips.com.br      as páginas de produto do Brasil carregam o título
                          certo e então redirecionam para /c-w/error-404.
                          A fonte que funciona é walita.com.br
      mondial AP-37       9º mais vendido do ranking e sem página no site
                          da Mondial — só os acessórios dele têm ficha

  Quando a fonte cai, o campo fica em branco e a lacuna fica escrita. Não se
  substitui por varejo: cinco lojas com o mesmo número são o texto do
  fabricante copiado cinco vezes.

- **Listas por recorte (`/listas`), 20 desde 18/10/2026.** Um recorte é uma
  fatia de categoria que corresponde a uma busca literal ("air fryer 12
  litros", "monitor 144hz", "melhor celular da samsung"), definido em
  `lib/recortes.ts` com filtro, critério visível e texto próprio. O
  `verificar()` quebra o build com menos de 5 fichas, com a categoria inteira
  ou com menos de 600 caracteres de texto — é o que separa recorte de
  página-porta. Os 7 primeiros (19/09) saíram das sugestões da busca da
  Amazon; os 12 de 17/10, do autocomplete do Google (`fonteSugestao`,
  `consultadaEm`; a página escreve fonte e data). Decisão de 17/10, depois de
  ler os concorrentes (`docs/concorrentes-2026-10-17.md`): quem ranqueia em
  "melhor air fryer" tem um guia por tamanho, marca e tipo, e nós tínhamos um
  por categoria. Os guias linkam os recortes da sua categoria em pílulas
  (`app/guias/[slug]/page.tsx`), e o rótulo é o título cortado nos dois
  pontos. **Título de recorte não leva número de fichas**: a contagem muda
  com a base e o `verificar()` não lê título. Ficaram de fora por falta de
  ficha: air fryer Mondial (4, mínimo 5) e tudo que é "celular até R$ X", que
  domina o autocomplete e não podemos atender sem preço.
- **"Perguntas que a ficha responde", nos guias, desde 17/10/2026.** Campo
  `perguntas:` (pergunta/resposta) no frontmatter do guia, renderizado por
  `components/perguntas.tsx` depois das lacunas e antes de "Onde comprar", com
  JSON-LD `FAQPage` (`schemaPerguntas`) — verdadeiro porque o par está visível
  na página. As perguntas saem do autocomplete do Google para a categoria
  (`suggestqueries.google.com`, `hl=pt-BR&gl=br`); as respostas, das fichas,
  com números, ou dizem que a ficha não responde. Sem link em markdown na
  resposta (`negrito()` só faz o negrito), sem preço, sem estimativa. O
  `verificarPerguntas()` em `lib/conteudo.ts` quebra o build com pergunta sem
  "?" ou resposta abaixo de 80 caracteres. Vinte e três guias têm o bloco
  (air fryers, monitores, ar-condicionado, nobreak, iPhone, purificadores,
  cooktops e, desde 18/10, geladeiras, liquidificadores, batedeiras,
  ventiladores, furadeiras, lavadoras de alta pressão, armazenamento,
  aspiradores, micro-ondas, cafeteiras, tablets, torradeiras, lavadoras,
  lava-louças, chaleiras e processadores), 5 a 7 perguntas cada, e **desde
  07/11/2026 os 36**: entraram secadores, escovas secadoras, ferros,
  sanduicheiras, mixers, espremedores, fones, smartwatches, periféricos, casa
  conectada, conectividade, DVR e energia. **Cada pergunta tem de existir no
  autocomplete** — a página diz que existe — e cada número da resposta se
  confere contra `dados/*.json` antes do commit: no lote de 18/10, a primeira
  versão errou a contagem de fichas Mondial em liquidificadores e o número de
  furadeiras de tomada com torque, pegos na conferência. **O corpo de cinco
  guias estava desatualizado em relação à base** (liquidificadores,
  cafeteiras e tablets falavam em dez fichas, com vinte na base; lavadoras
  citavam modelos que saíram; aspiradores, o WAP Turbo 1600) e foi corrigido
  em 07/11/2026, com os comparativos e análises das mesmas categorias. A
  causa é estrutural: **quando uma categoria cresce, todo número por extenso
  dos textos dela fica falso sem ninguém tocar no arquivo.** Ao mexer no
  tamanho de uma categoria, reler guia, comparativos e análises dela. Padrão copiado de
  Zoom, Promobit e Panelas e Cozinha, que fecham o guia com H2 em forma de
  pergunta (`docs/concorrentes-2026-10-17.md`).
- **A análise abre com o veredito, desde 17/10/2026.** (Desde 15/12/2026 o
  card não tem nota: veredito, selo de transparência, as duas listas e a
  foto. Onde o texto abaixo diz "nota", é histórico.) Até então: título,
  subtítulo, foto em largura inteira, selo, e só depois a nota com "compre
  se" e "não compre se" — a resposta ficava abaixo da dobra, enquanto
  TudoCelular e TechTudo abrem com a nota (`docs/concorrentes-2026-10-17.md`).
  Agora `VereditoRapido` (`components/veredito.tsx`) é um card com a foto
  menor ao lado, a nota, o selo de transparência, as duas listas e uma linha
  de rodapé que diz em uma frase o que o texto explica depois: nota pela
  documentação, ninguém usou o produto. O CTA continua depois do card.
  **No celular a ordem muda**: a foto vai para depois das listas e o
  subtítulo desce para depois do card (`order-*` no `page.tsx` e no
  componente), e o título fica em 1,65rem. Medido em 17/10: com a ordem de
  desktop, a nota começava a 1.002 px numa tela de 812; com a nova, a 486.
  **O botão de loja do veredito mora dentro do card**, abaixo das listas,
  desde 17/10/2026 — decisão do Allan ("pode ser mudado se achar que melhora
  a possibilidade de clique"). Continua depois da entrega de valor e continua
  sendo um dos dois blocos de CTA da análise; o que muda é que no celular ele
  fica junto do veredito (1.159 px) em vez de depois da foto (mais de 1.500).
  A `posicao` enviada à medição segue "veredito".
- **O guia abre com "Como esta lista foi feita" e a fileira das escolhas,
  desde 17/10/2026.** `components/como-foi-feita.tsx` monta a caixa do
  frontmatter, sem nada digitado: as fontes `fabricante` contam as fichas
  lidas e dão as datas; a fonte `varejo` cujo título ou URL fala em ranking
  ou mais vendidos vira "Seleção: <ranking>, consultado em D", com link; sem
  ela, "Seleção: entre as N fichas desta base" — "mais vendido" só onde o
  ranking está escrito com fonte e data (14 guias têm; 22 não). Abaixo, uma
  fileira de miniaturas (foto, perfil, nome) que leva por âncora aos cards
  completos (`id="escolha-N"` em `EscolhaDoGuia`), que seguem iguais. Sem
  botão de compra no topo: os CTAs do guia continuam juntos em "Onde comprar
  cada um". Antes, a primeira tela do guia era só texto e a foto só aparecia
  ao rolar — ver `docs/concorrentes-2026-10-17.md`.
- **Índice "Neste guia" e âncoras nos H2, desde 17/10/2026.** Todo `## ` do
  MDX (guia, comparativo, análise) ganha `id` gerado do próprio título pelo
  `h2` de `components/mdx.tsx`; o índice do guia (`app/guias/[slug]/page.tsx`)
  lê os `## ` do fonte e gera os mesmos ids com `lib/ancora.ts` — **a função é
  uma só de propósito**: se as duas saídas divergirem, o link aponta para o
  nada. As seções fixas têm id (`escolhas`, `lacunas`, `perguntas`,
  `onde-comprar`), e todas levam `scroll-mt-24` para o título não ficar sob o
  cabeçalho fixo. O índice fica antes do texto, que é o que ele indexa.
  Conferido no build: zero link quebrado nos 36 guias.
- **`/transparencia`** é o ranking por marca: média das notas de transparência
  dos produtos de cada fabricante, com os campos mais omitidos e uma tabela
  por categoria. Calculado no build a partir de `dados/*.json` — não tem
  texto editorial por marca, de propósito: a nota mede documentação, não
  produto, e a página repete isso. Linkado no trilho, no cabeçalho, no
  rodapé e no sitemap.
- **`/simulador`, desde 28/09/2026**: três perguntas (foco, tamanho, perfil)
  e uma indicação de Wi-Fi, automação ou câmera. A matriz mora em
  `lib/simulador.ts`, o formulário em `components/setup-simulator.tsx`
  (client) e os cards são montados no servidor, um por combinação.

  Nasceu de um roteiro pronto de "setup simulator" que o Allan colou, e **o
  roteiro não entrou como veio**, porque quebrava as regras da casa:
  recomendava produto sem ficha (Deco M4, UniFi U6, relés Zemismart, DVR, HD
  SkyHawk), justificava no indicativo ("elimine zonas mortas", "imune a
  inibidores de sinal") e apontava o botão para `href="#"`. O que ficou:

  - **Só recomenda produto da base com link de loja**, e o build quebra se
    uma indicação sair da base ou perder o link. Ao apagar produto de
    conectividade ou casa conectada, conferir a matriz.
  - **A justificativa lê os campos da ficha** ("a marca declara X"), não
    número digitado.
  - **O tamanho só é perguntado para Wi-Fi**, o único caso em que a
    documentação liga produto a área. Perguntar a metragem para escolher
    tomada seria personalização fingida.
  - **"Custo-benefício × Premium" virou "O essencial × Mais recursos
    declarados"**: sem preço em texto, o site não sabe o que é barato.
  - **Cobertura só conta se for a do kit à venda.** Deco X50 e BE22 declaram
    600 m² para o kit de três e o anúncio é o de duas; por isso o essencial
    acima de 150 m² é o Halo H80X (460 m² do kit anunciado).
  - O que o roteiro pedia e a base não tem fica escrito em "O que ficou de
    fora, e por quê" — Zigbee/relé/medidor DIN, DVR/bullet/HD de vigilância,
    e o BE65, que não declara cobertura.
  - O botão de gerar é `botao-secundario`: verde só no CTA de loja. Os cards
    formam **um** bloco de CTA, com uma linha de comissão.

  **Em 29/09/2026 virou montador de projeto, começando pelas câmeras.** O Allan
  achou a primeira versão pobre ("teve um que só apareceu uma tomada") e
  definiu: o simulador monta o projeto e **sugere tudo o que o cliente vai
  precisar comprar** — no caso das câmeras, além delas, gravador, HD, cabo,
  conectores, fonte. **A especificação inteira está em `docs/simulador.md`**:
  o questionário de cada frente, as regras de cálculo, o que está feito e a
  fila de fichas a apurar. Ler antes de mexer no simulador.

  O que não é óbvio e está decidido:

  - **Peça sem ficha entra na lista** com a especificação mínima e sem link
    ("opção A", 28/09). Hoje o sistema cabeado sai quase todo assim: a base
    não tem DVR, câmera HDCVI, HD, fonte nem conector. A fila de apuração está
    no documento, começando por DVR Intelbras.
  - **Três espécies de número:** do fabricante ("declara"), regra do simulador
    (rotulada e com o valor à vista — margem de 10% no cabo, folga de canal) e
    topologia (dois conectores por cabo). Nada que dependa de número não
    publicado é calculado: o HD não sai em terabytes enquanto nenhum gravador
    da base declarar a taxa de gravação.
  - **Wi-Fi ganhou o questionário completo em 29/09/2026** (`lib/simulador-wifi.ts`):
    mesh, repetidor ou roteador conforme o problema; cobertura por número de
    unidades como cada fabricante declara, e unidade avulsa na lista quando o
    kit do anúncio não basta. Só automação segue na matriz simples de
    `lib/simulador.ts`. A lista de compras é um componente só para as frentes
    (`components/simulador-lista.tsx`).
  - **Desde 29/09 o sistema com DVR escolhe peças da categoria CFTV**: DVR pelo
    menor tamanho que cabe e que grava 1920 × 1080, câmera pela de menor
    consumo que atende alcance e cor, HD pelo bit rate declarado do DVR
    (1 Mb/s o dia inteiro = 10,8 GB), fonte pela soma do consumo declarado
    (+20%, regra rotulada), e a distância informada contra o limite de cabo
    coaxial do manual. HD, fonte, cabo e conectores seguem sem ficha.
- **Lançamentos na home** vêm de `lib/lancamentos.ts`: produto da base em
  pré-venda, com datas declaradas pelo fabricante e a fonte escrita. Sem
  contagem regressiva. **O herói tem prazo, desde 17/10/2026**: `destaquesAtuais()`
  mostra só o que ainda não chegou às lojas (o mais próximo primeiro) ou
  chegou há no máximo `JANELA_DIAS` (30); sem nenhum, o herói da home é o
  simulador, com os oito projetos. O iPhone 18 Pro ficou um mês inteiro no
  herói depois de lançado porque nada o tirava de lá. A capa (og:image) da
  home segue a mesma função. O build diário das 06:00 UTC faz a troca sem
  ninguém mexer; a entrada antiga continua na lista para "Próximos
  lançamentos" e pode ser apagada quando a data de loja passar.
- **Fotos: imagem oficial do site do fabricante, hospedada em
  `public/produtos/`, decisão consciente do Allan.** Nunca da Amazon (contrato
  de Associados) nem do Google Imagens. Crédito visível sobre a imagem, página
  de origem em `imagem.origem`, remoção a pedido prometida em `/privacidade`.
  `npm run imagens` converte PNG/JPG para WebP (sharp) e reaponta as fichas —
  rodar sempre depois de baixar foto nova.
- Toda peça editorial (guia, comparativo, análise) precisa existir em pelo menos
  uma unidade: `output: export` recusa rota dinâmica vazia.
- **`divergencias` está em uso, e virou um dos melhores campos da base.** Em
  26/09/2026 são **206 registros em 31 categorias** — batedeiras 27,
  sanduicheiras 21, secadores 18, escovas secadoras 14, cozinha 12, mixers 12. Aparecem na ficha sob o título "Onde as
  fontes não batem", via `components/divergencias.tsx`.

  A regra que se firmou no uso: **o valor publicado pelo fabricante fica na
  ficha, e a contradição fica à vista ao lado dele.** Corrigir o fabricante a
  partir da nossa leitura — de uma foto, de outro trecho da página, do bom senso
  — seria substituir a fonte pela nossa interpretação. A exceção é número
  impossível, que não é dado: aí o campo fica vazio e a divergência explica por
  quê, para ninguém "preencher a lacuna" depois com o valor descartado. Os dois
  casos estão no `arno-mini-chef-400`, um de cada.
- `relatos` **está implementado e vazio**. O componente foi testado com dados
  temporários e renderiza certo, mas nenhum produto real tem o campo: Mercado
  Livre exige login para mostrar avaliações e a Anatel ainda não foi consultada.
  Preencher é pesquisa, não código.
- **Amazon Associates aprovado em 14/09/2026.** ID `guiaprodutona-20`, fixado
  como padrão em `lib/site.ts` (a variável de ambiente só sobrescreve).

  **O prazo foi cumprido.** O painel de ganhos em 25/09/2026 mostrava **3
  produtos pedidos e 3 enviados**, R$ 44,57 em comissão, 44 cliques e 6,82% de
  conversão no mês. As três vendas qualificadas que a conta precisava até
  13/03/2027 aconteceram em duas semanas, e a conta deixou de estar em risco.

  A taxa de 6,82% é alta para conteúdo de afiliado, mas 44 cliques é amostra
  pequena demais para cravar — a direção é boa, o número não é medida.

  **A Product Advertising API continua fechada.** São dois limiares diferentes:
  3 vendas para manter a conta (cumprido) e **10 vendas qualificadas nos
  últimos 30 dias** para liberar a API. Até lá, nada de preço em texto.

- **O botão diz "Comprar na Amazon", e não "Ver preço".** Decisão do Allan em
  25/09/2026, depois de olhar o Promobit. A cláusula da Amazon é sobre EXIBIR
  preço e sobre não se passar pela loja — não há regra sobre o verbo. A linha
  de divulgação abaixo do botão continua dizendo que o preço muda e que quem
  manda é o da loja; é ela que impede o botão de virar promessa. O motivo está
  escrito no docstring de `components/loja-cta.tsx`.
- O rodapé (`components/site-footer.tsx`, em toda página) carrega a declaração
  exigida pelas Políticas do Programa de Associados BR (Requisitos, cl. 3(b)):
  "Como participante do Programa de Associados da Amazon e do programa de
  afiliados do Mercado Livre, o Guia Produto na Lupa é remunerado pelas compras
  qualificadas." Desde 15/12/2026, texto único em template string (com
  `{site.nome}` no meio do JSX a frase saía partida no HTML). Não remover nem
  parafrasear; junto do botão continua a linha curta de `DivulgacaoComissao`.
- **Integração com a Creators API está pronta e desligada.**
  `scripts/amazon-sync.mjs` lê os ASINs de `dados/*.json`, chama `getItems`
  (OAuth via Login with Amazon, `x-marketplace: www.amazon.com.br`, lotes de
  10) e grava `dados/amazon/<ASIN>.json`; `lib/produtos.ts` anexa o resultado
  em `produto.amazon`, e mídia, card e ficha passam a mostrar foto licenciada
  (hotlink do CDN da Amazon) e preço com horário da consulta. O workflow chama
  o script antes do build e roda também todo dia às 06:00 UTC. **Para ligar:**
  criar os secrets `AMAZON_CLIENT_ID` e `AMAZON_CLIENT_SECRET` no GitHub.
  Sem eles, o script sai com 0 e nada muda. A pasta `dados/amazon/` é
  ignorada pelo git; `npm run amazon:simular` gera dados fictícios marcados
  para testar a interface, e o script recusa `--simular` em CI. Acesso à API
  exige 10 vendas qualificadas nos últimos 30 dias; cota inicial 1 req/s e
  8.640/dia.

  **Credencial conferida em 03/10/2026, e a conta ainda não é elegível.** O
  app `Guia_Produto_na_Lupa` tem duas credenciais no painel; a que funciona é
  a `amzn1.application-oa2-client.bb83e7a8…` (a `effd4837…`, mais antiga,
  não foi testada — excluir se não for usada). `npm run amazon:testar` pede o
  token e consulta um produto só, sem gravar nada, e diz em qual degrau
  parou. Resultado: **token emitido** (chave certa) e GetItems com **HTTP 403
  `AssociateNotEligible`** — faltam as 10 vendas em 30 dias. Quando a conta
  for liberada, o preço aparece sozinho, sem mexer em código.

  **A chave secreta nunca entra no repositório**, que é público: chave
  commitada fica no histórico para sempre e é varrida por robô em minutos. O
  lugar dela é *Settings → Secrets and variables → Actions*, com os nomes
  exatos `AMAZON_CLIENT_ID` e `AMAZON_CLIENT_SECRET`, e quem cadastra é o
  Allan. Cadastrar antes da elegibilidade é seguro: o script trata o 403 como
  "ainda não" e sai com 0, e o deploy publica normalmente. Para testar no
  computador, ler a chave do CSV que a Amazon baixa (ou digitá-la num
  `Read-Host -AsSecureString`), nunca colá-la no chat — e apagar o CSV da pasta
  Downloads, que fica no OneDrive.
- **Medição de audiência: Umami ligado em 05/12/2026** (site criado em
  `cloud.umami.is`, região US, ID na variável `NEXT_PUBLIC_UMAMI_ID` do
  repositório; a página de privacidade descreve). Antes disso a fiação estava
  pronta e desligada. `site.umami` em
  `lib/site.ts` lê `NEXT_PUBLIC_UMAMI_ID`; sem ele o layout não renderiza
  script nenhum e o site sobe sem medir nada. A variável já está declarada no
  workflow. Para ligar: criar o site em `cloud.umami.is` e pôr o ID em
  *Settings → Secrets and variables → Actions → Variables*.
  `components/loja-cta.tsx` dispara o clique de afiliado para Umami, Plausible
  e `dataLayer` ao mesmo tempo, e cada um só age se existir — trocar de
  ferramenta não exige mexer em componente.
  **~~Escolha sem cookie de propósito~~ — REVERTIDA em 02/10/2026.** A regra
  dizia: "com cookie, a LGPD exige banner de consentimento, e banner é a
  camada que aparece sozinha e interrompe, que é o que este site não faz nem
  quando é ele mesmo pedindo." O Allan decidiu nessa data pôr o **Google
  AdSense** no site, para monetizar com anúncio igual aos outros sites dele
  (Vestígio Oculto, Arquitetura do Impossível, Xadrez Bélico, viagemnalupa).
  O AdSense traz cookie de terceiro e, com ele, a faixa de consentimento —
  ver a seção **AdSense** abaixo. A preferência por ferramenta de medição
  **sem cookie** continua valendo para o Umami; o que caiu foi a premissa de
  que o site inteiro não teria cookie nem faixa.
  **O que o Search Console já resolve, não precisa de script:** impressão,
  clique, posição e termo de busca por página. A pergunta "qual categoria tem
  tráfego" se responde lá, de graça. O que ele não dá, e só a medição dá, é
  clique no botão de afiliado.
  **A Hostinger não serve:** ela é só registradora e DNS deste domínio; o
  tráfego vai direto para o GitHub Pages e não passa por ela.
- **O sitemap está cadastrado no Search Console**, na propriedade de domínio
  `sc-domain:guiaprodutonalupa.com.br`. Reenviado em 26/09/2026 depois do
  commit dos cooktops: **795 páginas encontradas**, status "Processado". O
  `robots.txt` também aponta para ele.

  **Reenviado de novo em 29/09/2026 pelo Allan**, depois de nobreaks, casa
  conectada (87 fichas) e dos oito projetos do /simulador — build com 1.024
  páginas.

  **E de novo no mesmo 29/09/2026**, depois do push das URLs próprias do
  simulador (`/simulador/<slug>`, oito páginas novas) — build com 1.032
  páginas.

  Reenviar o mesmo URL depois de um lote grande de páginas novas força uma
  releitura — antes do reenvio o painel ainda mostrava as 556 de uma leitura
  anterior do mesmo dia. Não é obrigatório (o Google relê sozinho), mas é
  barato e tira a dúvida.

  Havia uma segunda entrada, `.../sitemap.xm` sem o `l`, com status "Não foi
  possível buscar o sitemap" e 0 páginas — erro de digitação no envio.
  **Removida em 26/09/2026**, e a lista hoje tem uma linha só. Ao enviar
  sitemap, conferir o campo antes de clicar em enviar: foi assim que ela
  nasceu, e é a conferência de um segundo.
- **Relatório de indexação do Search Console, lido em 07/10/2026**: 756
  páginas indexadas e 501 não indexadas, com as impressões indo de 9 por dia
  (14/09) para cerca de 200. Quase tudo que aparece como "não indexada" é
  desenho do site, e **não se "conserta"**:

      Detectada, mas não indexada     355   fila do Google num site de 3 semanas;
                                            cai com o tempo e com link de fora
      Página com redirecionamento      95   http→https, www→sem www, sem barra
                                            final→com barra (301 do GitHub
                                            Pages) e os 40 produtos removidos
                                            (meta refresh para o guia)
      Excluída pela tag "noindex"      45   os 36 /comparar/* e os removidos
      Rastreada, mas não indexada       4   normal em número pequeno
      Alternativa com canônica          2   os endereços antigos ?projeto=

  **A validação de "Página com redirecionamento" vai sempre dar "Falha"**,
  porque essas páginas devem continuar redirecionando. Não pedir de novo.

  O que era nosso, e foi corrigido no mesmo dia: **link interno escrito em
  markdown sem a barra final** (`[guia](/guias/x)`) saía como `<a href>`
  cru, e o GitHub Pages respondia 301 a cada clique do robô. Desde
  07/10/2026 o `a` do MDX passa pelo `next/link` (`LinkDoTexto` em
  `components/mdx.tsx`), que põe a barra — vale também para texto futuro.
  Conferido no build: zero link interno sem barra.

- **Desempenho, medido em 17/10/2026 (Lighthouse, Moto G Power, 4G lento):
  66 na home, FCP 3,8 s, LCP 7,2 s, CLS 0.** A causa era a entrega, não a
  pintura: o HTML da home tinha 934 KB, e **280 KB em toda página eram o
  índice de busca**, serializado como prop do `<Busca>` dentro de cada um dos
  mil HTMLs (926 itens com o resumo de cada produto). Desde 17/10/2026 o
  índice é o arquivo `/busca.json` (`app/busca.json/route.ts`, `force-static`,
  270 KB), pedido no primeiro foco no campo e guardado no módulo para os dois
  campos do cabeçalho dividirem a carga. Resultado no build: home 934 → 656
  KB, /guias 368 → 90 KB, análise 394 → 111 KB. **Medido de novo em 18/10/2026, com o índice fora do
  HTML: 70 no celular, FCP 1,2 s, LCP 4,0 s, Speed Index 2,8 s; 97 no
  computador.** O que subiu foi o bloqueio da thread principal, de 80 para
  690 ms: com o HTML leve, o `adsbygoogle.js` (que puxa um segundo arquivo de
  165 KB e três iframes) passou a cair dentro da janela medida. Desde
  18/10/2026 ele entra no primeiro gesto do leitor ou 4 s depois do `load`,
  o que vier antes (`components/consentimento.tsx`, `ESPERA_MS`). Quem rola
  vê o anúncio; quem sai sem tocar não via de qualquer jeito. **Resultado,
  medido pelo Allan em 18/10/2026 às 10h: 96 no celular, FCP 1,2 s, LCP
  2,7 s, bloqueio 80 ms, Speed Index 2,3 s.** De 66 para 96 em duas mudanças:
  índice fora do HTML e anúncio depois do gesto. Antes de mexer em
  desempenho de novo, medir de novo — a home não é mais o gargalo. O que o relatório aponta e **não é nosso**: "ciclos
  de vida de cache" (373 KiB) é o `max-age=600` do GitHub Pages, sem como
  mudar. O que ainda sobra de nosso: a home tem 259 KB de HTML visível (36
  prateleiras, 261 SVGs inline de ícone, 117 KB só de `class=`) mais a cópia
  que o React Server Components carrega — se o LCP continuar alto depois
  desta rodada, o próximo corte é na quantidade de cards da home.
- **Rodada de buscas distantes, 18/10/2026**, a partir do Search Console
  (últimos 3 meses). Buscas que o site responde e em que aparecia longe:
  "calculadora para nobreak" (posição 51), "tamanhos de air fryer" e
  "dimensões air fryer" (70 a 92), "1ms mprt" (72), "monitor 1ms 75hz" (30),
  "peso de uma geladeira" (27). O que mudou: o `<title>` das calculadoras de
  nobreak e de air fryer passou a ter "Calculadora" e "Tamanhos" (o H1 já
  dizia, o título não); a de nobreak ganhou a tabela de autonomia declarada
  **com a carga escrita pelo fabricante**, e a de air fryer, as medidas P × L
  × A; entrou o recorte `monitores-1ms-mprt` (os oito cujo 1 ms não é GtG); e
  o guia de geladeiras ganhou seis perguntas (peso só Electrolux publica,
  watts nenhuma das nove — a média de 18 a 44 W é conta nossa, rotulada).
  **Análises e guias com zero clique não foram mexidos**: já seguem o formato
  de 08/10, e o volume (no máximo 94 impressões por página, posição 7 a 9) é
  amostra pequena demais para chamar de defeito. **Ficaram de fora**
  "chaleira elétrica philips walita" (uma ficha Walita na base) e
  "torradeira" (busca genérica demais para uma página nossa ganhar).
- **"127 V ou 220 V" não é bivolt — erro corrigido em 18/10/2026.** No campo
  `tensao`, "127 V ou 220 V" quer dizer que o modelo é vendido em duas versões
  e cada aparelho liga numa só; bivolt a base escreve "Bivolt" (escovas
  secadoras, parte das furadeiras e dos secadores). Conferido nos catálogos
  VTEX oficiais: Electrolux ETS10, TOP70 e EAF40, Philco PAF95A, a torradeira
  Oster e a WAP WTE1 aparecem como dois SKUs, "127V" e "220V", e a WAP escreve
  "escolher no momento da compra". Estava escrito "bivolt" para essas fichas
  em: a pergunta de tensão do guia de air fryers e cinco recortes de air fryer
  (escritos em 17/10), a pergunta de tensão do guia de cooktops, o guia de
  torradeiras ("8 das 12 declaram ser bivolt"), o comparativo TOP70 × WTE1 e a
  análise da WTE1. Em 18/10, no lote 3 de perguntas, apareceu mais uma no
  guia de chaleiras ("a mesma chaleira, tirada da mesma caixa, entrega uma
  coisa ou outra dependendo da tomada"); o catálogo da WAP confirma dois SKUs
  para a WCE1. Todos corrigidos, com nota de correção datada onde o erro
  era o argumento da seção. **Antes de escrever "bivolt", ler o campo: só vale
  se a ficha diz "Bivolt".** O erro é perigoso, não só impreciso: induz a
  ligar a versão de 127 V numa tomada de 220.
- **Garantia que só existe nos termos, fora da página do produto.** TP-Link e
  Mercusys publicam uma tabela de prazo por família, à parte da ficha
  (`tp-link.com/br/support/replacement-warranty/`,
  `mercusys.com.br/support/warranty-terms`): Tapo 2 anos; repetidor e
  adaptador TP-Link 3; roteador Wi-Fi TP-Link e Mercusys 5. Desde 07/11/2026 o
  prazo está em `garantiaMeses` das fichas cobertas, com a tabela como fonte.
  **Sistema mesh (Deco, Halo) fica sem número**: nenhuma das duas tabelas
  nomeia mesh, e enquadrar o Deco como "roteador Wi-Fi" seria leitura nossa.
  (Revogado em 15/12/2026 junto com a nota; o critério de garantia continua
  em texto.) Na nota editorial, prazo só nos termos vale o mesmo que doze meses na página
  (5,0): mais prazo, mas fora de onde o comprador lê. Ficha sem prazo nenhum
  fica entre 2,0 e 3,0 — o Soundcore P30i tinha 4,5 e desceu para 2,5 no
  mesmo dia. Antes de escrever "nenhum fabricante declara garantia", procurar
  a página de termos da marca.
- **Mercado Livre, desde 24/11/2026.** Os termos do programa
  (mercadolivre.com.br/ajuda/30228, lidos em 24/11/2026) dizem: a compra tem de
  ser fechada em **24 horas** depois do clique; o link não pode ser encurtado
  nem alterado e precisa deixar claro que leva ao Mercado Livre; venda vinda de
  site que não foi informado como "Mídia" no cadastro não é paga (o Allan
  confirmou em 24/11 que o site foi informado). O link é o `meli.la` que a barra
  de afiliados entrega, etiqueta `allangipa2008`, e entra em `lojas.mercadolivre`
  sem mudança nenhuma. Primeiro lote: seis lavadoras (LED13, LET13, Panasonic
  NA-F150B1T, LED17, LES11, Brastemp BWJ14AB). No anúncio do Mercado Livre a
  LED13 só aparece em 220 V e a LET13 só em 127 V. Conferência de 228 produtos
  de comparativos e guias em 24/11: 180 têm página de catálogo com o modelo.

## AdSense

Desde **02/10/2026**, decisão do Allan (ver a reversão da regra "sem cookie"
em "Medição de audiência", acima). Publisher **pub-4401770243539507**, a mesma
conta dos outros sites dele. O site foi cadastrado no AdSense antes destas
mudanças, com "Precisa de revisão" e ads.txt "Não encontrado".

- **`public/ads.txt`** — vira `/ads.txt` no export. Uma linha:
  `google.com, pub-4401770243539507, DIRECT, f08c47fec0942fa0`.
- **Meta de verificação** (`google-adsense-account`) e o `preconnect` para
  `pagead2.googlesyndication.com` ficam no `<head>` do `app/layout.tsx`, então
  saem em toda página. O publisher mora em `site.adsense.pub` (`lib/site.ts`).
- **A faixa é compacta desde 17/10/2026**: uma frase, texto de 0,78rem,
  botões menores, 89 px no celular (antes ~130, um quinto da tela, escondendo
  o segundo botão do herói) e 106 no desktop.
- **Faixa + carregador: `components/consentimento.tsx`**, montado no fim do
  `<body>` do layout. O `adsbygoogle.js` nunca vai escrito no HTML: o
  componente injeta por JS. Sem escolha gravada, carrega na hora
  (`BLOQUEIA = false`) e mostra a faixa; "Entendi" grava `aceitar`; "Recusar
  anúncios" grava `recusar` e remove o script. Chave de localStorage
  **`gp-consentimento`**. Se a mensagem GDPR do Google (`__tcfapi`) aparecer e
  disser que o GDPR se aplica, a faixa some. Mesmo comportamento da referência
  do site do Arquitetura do Impossível.
- O botão "Entendi" é sólido em **tinta**, não em cor de ação: o verde
  continua exclusivo do botão de loja.
- **Para desligar:** esvaziar `site.adsense.pub` tira a meta e impede o
  script de carregar; para tirar também a faixa, remover `<Consentimento />`
  do layout. Para só exigir o "Entendi" antes de carregar, `BLOQUEIA = true`
  no componente. Desligando, revisar `/privacidade`, `/sobre` e
  `/metodologia`, que passaram a citar os anúncios.
- `/privacidade` foi reescrita na parte de cookies (AdSense, cookie DART,
  links de opt-out, chave da faixa, LGPD). Ela dizia que as fontes vinham do
  Google Fonts; corrigido junto, porque desde a troca para `next/font` elas
  são servidas do próprio domínio.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Página /links, 14/12/2026

`/links` é o "link da bio" do Instagram e a lista dos itens dos pins de
decoração. Pedido do Allan em 14/12/2026, depois de o Pinterest bloquear o
domínio: "criar a parte link do site para conter os produtos que estão sendo
oferecidos no Pinterest e Instagram".

- **Nada é escrito à mão na página.** Os vídeos vêm de `ig/agenda.json` (só
  `publicado`) com o destino em `ig/destinos.json`; os itens vêm de
  `scripts/pins-decoracao-dados.mjs`, o mesmo arquivo dos pins. Link de
  afiliado não se redigita.
- **Reel novo precisa de uma linha em `ig/destinos.json`** (pasta → página do
  site). Sem a linha ele não aparece; com destino que não existe, o build para.
- **Miniaturas:** `npm run links` gera `public/links/`. Sem miniatura o item
  sai só com texto.
- **Sazonal sai sozinho:** `VALE_ATE` em `app/links/page.tsx` tira os itens de
  Natal depois de 25/12 e os de Réveillon depois de 31/12, no build seguinte.
- **Exceção à regra dos três blocos de compra:** aqui há um link por item,
  porque a página é a lista. Em troca: cartão de texto, sem botão cheio, e a
  divulgação de afiliado e o aviso de imagem de IA antes da lista.
- **`noindex` e fora do sitemap.**
- **Não serve ao Pinterest enquanto o domínio estiver bloqueado**: qualquer
  endereço do site é recusado lá, este também. Não criar espelho da página em
  outro domínio para contornar o bloqueio.
