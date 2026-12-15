# Pinterest — como o site anuncia lá

Começado em 02/11/2026. Não há conector do Pinterest: a conta, a verificação e
a publicação são do Allan, à mão. Daqui saem os pins e os textos
(`npm run pins` → `social/pinterest/`).

## O que vale pin

- **Só análise (`/reviews/<slug>/`), por enquanto.** É onde o leitor chega
  decidido e onde está o botão da Amazon. Guia e comparativo podem virar pin
  depois, se os de análise trouxerem clique.
- **Programa de afiliado em uso: só a Amazon** (752 de 752 produtos da base com
  link, nenhum de outra loja). O curso da Hotmart (`lib/cursos.ts`) não vira pin
  sozinho: ele aparece dentro do guia.
- **Casa e cozinha primeiro.** É o que o público do Pinterest procura; celular e
  informática entram para comparar resultado.

## As regras que pesam

| regra | de onde | o que fazemos |
|---|---|---|
| Link de afiliado é permitido, com transparência sobre o caráter comercial do link | Pinterest, Commercial and Branded Content Guidelines (abr/2025; nova versão vale a partir de 12/11/2026 — reler) | o pin leva à análise; a descrição termina com a divulgação; a peça diz "Contém link de afiliado" |
| Pin de afiliado "em moderação", sem volume repetitivo; uma conta só | idem | poucos pins por dia, nunca o mesmo produto em série |
| Encurtador de link pode ser bloqueado | idem | link direto do site, com UTM |
| Imagem da Amazon só no Site | Licença do Programa de Associados | o pin não usa foto de produto |
| Foto de fabricante sem licença para rede social | `docs/imagens-marcas.md` | o pin é tipográfico, como os Reels |
| Sem preço em texto | CLAUDE.md, regras editoriais | nenhum pin cita preço |
| Nunca afirmar uso ou teste | CLAUDE.md | "a marca declara", "a ficha não diz" |

Por que **não** pôr o link da Amazon direto no pin: a divulgação e a fonte de
cada número estão na página; o domínio verificado só ganha atribuição pelo
próprio link; e a página é o fluxo do site inteiro. Se um dia valer testar o
link direto, antes cadastre o perfil do Pinterest como site no painel de
Associados.

## Orgânico × anúncio pago

- **Orgânico** (o que estes pins são): de graça, demora semanas para o
  Pinterest distribuir, e um pin continua trazendo clique por meses.
- **Anúncio** (Pinterest Ads, no gerenciador de anúncios da conta comercial):
  impulsiona um pin que já existe; paga por clique ou impressão. Só depois de
  4 a 6 semanas de orgânico, e só no pin que já teve clique — anúncio em pin
  que ninguém salvou é dinheiro jogado. O pin pago continua precisando da
  divulgação de afiliado.

## Passo a passo do Allan

### 1. Conta comercial (uma vez)
1. Em pinterest.com.br, crie a conta com o e-mail do site (ou converta a
   pessoal: Configurações → Configurações da conta → Converter em conta
   comercial). Nome: **Guia Produto na Lupa**. Usuário: `guiaprodutonalupa`, se
   estiver livre — o mesmo do Instagram.
2. Foto do perfil: `public/marca/emblema-1080.png` (no ar em
   guiaprodutonalupa.com.br/marca/emblema-1080.png).
3. Bio sugerida: "Fichas técnicas oficiais lidas com lupa: o que o fabricante
   declara e o que deixa de fora. Contém links de afiliado."

### 2. Verificar o domínio (uma vez)
Configurações → **Vincular ao Pinterest** → **Reivindicar** ao lado de
Sites → escolha **Adicionar registro TXT**. Copie o texto e crie o registro
TXT no DNS da **Hostinger** (zona do guiaprodutonalupa.com.br, Host `@`).
Pode levar até 72 h; depois volte e clique **Verificar**.

Por que TXT e não a tag HTML: o site sobe pelo GitHub Pages, e a tag exigiria
mudar o `<head>` e publicar. O TXT não mexe no site. (Se preferir a tag, me
peça e eu ponho no `app/layout.tsx`.)

### 3. Criar as pastas
As da coluna `pasta` da planilha: "Cozinha: air fryer e forno elétrico",
"Café em casa: cafeteiras", "Confeitaria e pães: batedeiras",
"Celulares: ficha técnica", "Casa e lavanderia: lava-louças".

### 4. Publicar cada pin
Criar → **Pin** → arraste o PNG de `social/pinterest/`. Da planilha
`pins.csv`, cole **título**, **descrição**, **link** (o de destino, com UTM),
escolha a **pasta** e, em "Mais opções", o **texto alternativo**. As
palavras-chave da planilha já estão na descrição; se o Pinterest oferecer
"tópicos marcados", escolha os que batem com elas.

Um pin por dia, não os cinco de uma vez.

### 5. Medir
Em 30 dias: Analytics do Pinterest (impressões, salvamentos, cliques de saída)
e, no site, as visitas com `utm_source=pinterest`. O que tiver clique vira
modelo para a próxima leva e candidato a anúncio.

## Para gerar mais pins

Acrescente um item em `PINS` (`scripts/pins.mjs`) e rode `npm run pins`. O
script para se um número do gancho, das pastilhas, do título ou da descrição
não estiver no MDX da análise, e se o título passar de 100 caracteres ou a
descrição de 500.

## Pins de decoração (desde 29/11/2026)

Outra linha, com regras próprias, em `scripts/pins-decoracao.mjs`: cena de
ambiente gerada por IA (gpt_image_2_6 no Higgsfield, ~2 créditos cada) e um
produto real do Mercado Livre, de loja oficial, no link do pin.

- A peça diz "Imagem gerada por IA · ilustrativa" e "Item parecido"; na
  publicação, "Marcar como modificado por IA" ligado e "Mostrar produtos
  parecidos" desligado (senão o Pinterest oferece outras lojas em cima da
  imagem).
- Produto descrito pelo que a ficha do anúncio declara. Anúncio que se
  contradiz (título "100% algodão", ficha "poliéster") não entra.
- Link de afiliado gerado na barra de Afiliados do Mercado Livre (etiqueta
  `allangipa2008`), intacto, e aberto uma vez para conferir o destino — o
  `meli.la` leva ao perfil social do afiliado com o produto em destaque.
- Pastas: "Ideias de decoração: sala", "Ideias de decoração: quarto",
  "Decoração de Natal". Ritmo: 2 por dia, 12:00 e 20:00, agendados no
  próprio Pinterest ("Publicar em outra data" + confirmar no aviso).

Primeira leva: sala-01 (29/11), natal-01 e natal-02 (29/11), natal-03 e
sala-02 (30/11), sala-03 e quarto-01 (01/12), quarto-02 e quarto-03 (02/12).
Medir em meados de dezembro: cliques de saída no Pinterest e, no painel de
Métricas do afiliado do Mercado Livre, cliques e vendas.

Segunda leva (cozinha e banheiro, pastas "Ideias de decoração: cozinha" e
"Ideias de decoração: banheiro"): cozinha-01 e banheiro-01 (03/12),
cozinha-02 e banheiro-02 (04/12), cozinha-03 e banheiro-03 (05/12), sempre
cozinha às 12:00 e banheiro às 20:00. Anúncio em "cores sortidas" não entra:
a cena mostraria uma cor que talvez não chegue.

Terceira leva (varanda e home office, pastas "Ideias de decoração: varanda"
e "Ideias de decoração: home office"): varanda-01 e office-01 (06/12),
varanda-02 e office-02 (07/12), varanda-03 e office-03 (08/12), varanda às
12:00 e home office às 20:00. Com ela, 18 pins na fila do Pinterest até
08/12.

Quarta leva, **mesa posta de Natal e Ano-Novo** (07/12/2026, pasta "Mesa
posta: Natal e Ano-Novo"): taças, talheres e pratos tirados dos mais vendidos
do Mercado Livre (Louça e Faqueiros), só de loja oficial. mesa-01 e mesa-02
(09/12), mesa-03 e mesa-04 (10/12), mesa-05 e mesa-06 (11/12), 12:00 e
20:00. A taça Pítia ficou de fora: a ficha do anúncio se contradiz.

Com as mesmas cenas, dois Reels de 16 s para o Instagram
(`scripts/reels-mesa.mjs` → `social/reels/<id>/`): "reel-mesa-natal"
(mesa-01, 03, 05) e "reel-mesa-reveillon" (02, 04, 06), sem áudio. Legenda em
`legenda.txt`. No Instagram o link na legenda não é clicável: os três links
vão na bio ou nos Stories.

Publicados pela agenda do Instagram (`ig/agenda.json`, a rotina na nuvem que
posta pelo Composio): `public/ig/2026-12-10-mesa-natal-reel/` (10/12, 19:00) e
`public/ig/2026-12-14-mesa-reveillon-reel/` (14/12, 19:00), dias sem outro
Reel. Pela API não se escolhe música da biblioteca do Instagram, então cada
um ganhou uma trilha instrumental original de 16 s do Eleven Music
(ElevenLabs), sem reivindicação de direitos, mixada a cerca de −14 LUFS.

## Anúncio pago (desde 05/12/2026)

Campanha "Venda dez/2026 | cliques para afiliado" (Consideração,
Performance+, R$ 10 por dia, saldo pré-pago por Pix), com dois grupos:
"Natal: decoração (Mercado Livre)" e "Já provados: Oster e Philco (site)".
"Aplicar parâmetros de URL" desligado: os links já levam UTM. Nos dois
primeiros dias, clique de saída a cerca de R$ 0,35, quase todo no Natal.

Em 14/12/2026: o grupo "Já provados" teve os três anúncios pausados (domínio do
site bloqueado; o grupo gastou R$ 4,13, 15 cliques) e entrou o grupo
"Réveillon: mesa posta (Mercado Livre)" (ID 2680093417508), cópia do de Natal
com mesa-02, mesa-04 e mesa-06, interesse "Véspera de Ano Novo" e palavras-chave
mesa de réveillon, mesa posta ano novo, decoração de ano novo, taças de
champanhe. O de Natal (R$ 80,23, 259 cliques, ~R$ 0,31) fica até 20/12, quando
a entrega do Mercado Livre deixa de chegar antes do Natal; aí se pausa à mão. O anúncio da árvore ("Sala de Natal com árvore", ID 687326039438, R$ 55,05 no mês) foi pausado em 14/12; o grupo de Natal segue com a decoração simples e a cortina de LED.

Anúncio Performance+ não se edita nem se troca um a um: pausa-se na lista de
anúncios, e o novo entra pela edição do grupo (Anúncios → Selecionar Pins →
Salvar edições).

## Domínio bloqueado como spam (desde 14/12/2026)

Em 14/12/2026 o Pinterest passou a recusar todo link para
guiaprodutonalupa.com.br ("Este link foi bloqueado porque pode levar a um
spam"), no pin da Philco e no da Oster. O site estava normal: 200, sem
redirecionamento, e respondendo ao robô do Pinterest. Não se corrige pelo site;
o caminho oficial é o recurso no suporte do Pinterest
(help.pinterest.com/contact, motivo "site bloqueado"), que fica com o Allan.
Enviado em 14/12/2026 ("Um Pin do meu site foi bloqueado como spam", link da
home); a resposta vem por e-mail. Se for negado com resposta automática,
reenviar pedindo revisão manual. **Negado em 14/12/2026, 16:03** (pinbot@legal.pinterest.com, "viola as Diretrizes da Comunidade", sem dizer qual). Daqui em diante o Pinterest trabalha só com link direto para Amazon e Mercado Livre; nenhum pin novo aponta para o site.

Enquanto isso, os três pins que levavam ao site (dos 71 do perfil; os outros
levam ao Mercado Livre ou ao Instagram) passaram a levar direto à Amazon, com a
etiqueta `guiaprodutona-20`, link inteiro e sem encurtador:

| pin | destino |
|---|---|
| 817684876141231602, Oster OCAF300 (cena) | amazon.com.br/dp/B093HGNHR2 |
| 817684876140920219, Oster OCAF300 (ficha) | amazon.com.br/dp/B093HGNHR2 |
| 817684876140666016, Philco PFR2200P (ficha) | amazon.com.br/dp/B08R93TVRG |

Trocar o link apaga as métricas antigas do pin (o Pinterest avisa). A descrição
trocou "comprando pela análise" por "Link de afiliado da Amazon: comprando por
ele, você paga o mesmo preço. Como Associado da Amazon, o Guia Produto na Lupa
ganha com compras qualificadas." A imagem continua dizendo "Análise completa em
guiaprodutonalupa.com.br" (imagem de pin publicado não se troca). Condição da
Amazon: o perfil do Pinterest tem de estar na lista de sites do painel de
Associados — cadastrado pelo Allan em 14/12/2026 (`https://br.pinterest.com/allangipa`,
ao lado do site, do Instagram e do YouTube). Pin novo não leva link do site até o domínio ser liberado.

## Pins de cena para análise (desde 06/12/2026)

`scripts/pins-cena.mjs`: cena gerada por IA mostrando o uso (o café na
caneca, não a ficha) e, por cima, as informações úteis da análise, com link
para a própria análise. Nasceu do pin pago da Oster, um vídeo sobre o
"consumo" da cafeteira que o Allan achou que "não vende": "uma cafeteira se
vende mostrando um bom café e informando coisas úteis". O script para se um
número das linhas não estiver no MDX da análise.

Primeiro: `oster-ocaf300-cafe` (cena "c", escolhida entre três), publicado em
06/12 na pasta "Café em casa: cafeteiras" e posto no lugar do vídeo, que foi
pausado.

## Página /links (desde 14/12/2026)

Os itens de decoração e mesa posta dos pins estão também em
guiaprodutonalupa.com.br/links, lidos de `scripts/pins-decoracao-dados.mjs`
(os dados saíram de dentro de `pins-decoracao.mjs` para os dois usarem o
mesmo link). Serve à bio do Instagram. **No Pinterest ela não entra**: com o
domínio bloqueado, o endereço é recusado como qualquer outro do site; os pins
seguem com link direto da loja.
