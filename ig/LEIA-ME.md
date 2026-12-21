# ig/ — agenda do Instagram (@guiaprodutonalupa)

Única parte do repositório que o Instagram escreve. As mídias de cada post ficam em
`public/ig/<pasta>/` (servidas em https://guiaprodutonalupa.com.br/ig/<pasta>/): carrossel
em `01.jpg`…`NN.jpg`, Reel em `reel.mp4` + `capa.jpg`, e `legenda.txt` nos dois.

`agenda.json` lista os posts. A rotina na nuvem "Guia Produto na Lupa: publicar no
Instagram" roda todo dia às 12h e às 19h de Brasília, publica pelo Composio (conta
`instagram_acne-capote`) o item de hoje com `estado: pronto` cuja hora já chegou, marca
`publicado` com o permalink e faz push. Para cancelar um post: `estado: cancelado`.

## respostas.json: respostas automáticas aos comentários

Na mesma rotina, depois de publicar, os comentários dos posts dos últimos 30 dias são lidos.
Quem pergunta preço ou pede o link recebe o texto aprovado da regra (`regras`), uma vez só
por comentário; o id vai para `respondidos`. Os outros comentários vão para `para_o_dono`,
para o Allan ler. Os textos só mudam com o ok do Allan. Nunca se escreve valor em R$.

## destinos.json: o "link da bio"

A bio do Instagram aponta para https://guiaprodutonalupa.com.br/links/. Essa página lista os
posts `publicado` de `agenda.json` e leva cada um à página do site indicada em
`destinos.json` (chave: a pasta do post; `href`: o caminho no site; `tipo`: análise,
comparativo, guia, simulador, ficha ou lista). **Todo post novo ganha uma linha em
`destinos.json`**: sem ela o post não aparece em /links, e destino que não existe para o
build. A rotina que publica não precisa mexer nesse arquivo.
