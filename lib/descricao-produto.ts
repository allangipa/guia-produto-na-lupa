import { camposDa, destaquesDa, rotuloCurto, transparencia, valorLegivel, type Campo, type Produto } from "./specs";

/**
 * Meta description da ficha de produto, desde 18/10/2026.
 *
 * Até ali a description era o `resumo`, a frase crítica do topo da ficha
 * ("A mesma página publica 'Vácuo (Pa): 2400' e 'Vácuo (mbar): 2400'"). Boa
 * para quem já está na página, ruim no Google: o Search Console de 18/10
 * mostrou as fichas com 76% das impressões do site (4.257 de 5.634), posição
 * média perto de 9 e CTR de 0,47%, contra 2,1% dos comparativos — cuja
 * description segue a regra de 08/10 (números da ficha na frente, depois o
 * que a página entrega). Quem buscou "moto g35 ficha técnica" lia no
 * resultado uma crítica sobre medidas, e não os números que pediu.
 *
 * Agora: o nome, até três números que o fabricante publicou (os destaques da
 * categoria primeiro, como no topo da ficha), e a entrega do site — quantos
 * campos a marca publica e a promessa de mostrar o que ela não informa. Tudo
 * sai da base; nada é digitado. O `resumo` continua no topo da página e no
 * cartão de compartilhamento.
 */

const LIMITE = 155;

/**
 * Rótulo para o resultado de busca, desde 05/12/2026.
 *
 * O `rotuloCurto` foi escrito para o card, onde a categoria e o ícone dão o
 * contexto. Solto na linha do Google, "total 6,2 L", "noturna 10 m" e "uso
 * típico 14 dias" não dizem do que se fala. Aqui o rótulo vira a expressão
 * inteira. Texto vazio quer dizer "só o valor": "câmera Wi-Fi interna" no
 * lugar de "tipo Câmera Wi-Fi interna".
 */
const ROTULO_BUSCA: Record<string, string> = {
  tipo: "",
  chip: "processador",
  capacidadeTotalL: "capacidade total",
  capacidadeUtilL: "capacidade útil",
  capacidadeUtilLiquidosL: "capacidade útil para líquidos",
  capacidadeGeladeiraL: "refrigerador",
  capacidadeReal: "capacidade real",
  taxaHz: "taxa de atualização",
  tempoRespostaMs: "tempo de resposta",
  visaoNoturnaM: "visão noturna",
  autonomiaTipicaDias: "bateria em uso típico",
  autonomiaIntensaDias: "bateria em uso intenso",
  horasVideo: "bateria em vídeo",
  horasTotal: "bateria com estojo",
  temperaturaMaxEntradaC: "água de entrada até",
  temperaturaMaxC: "temperatura máxima",
  temperaturaMinC: "temperatura mínima",
  consumoAguaL: "água por ciclo",
  consumoEnergiaKwh: "energia por ciclo",
  consumoKwhMes: "consumo por mês",
  rotacaoRpm: "centrifugação",
  velocidadeNominalMbps: "velocidade nominal",
  bitrateMbps: "taxa por canal",
  cargaTrabalhoTbAno: "carga de trabalho",
  cargaMaxW: "carga máxima",
  potenciaMaxSaida: "saída de",
  potenciaMaxEntrada: "entrada de",
  sanduichesPorVez: "sanduíches por vez",
  cameraPrincipalMp: "câmera principal",
  cameraFrontalMp: "câmera frontal",
  vazaoExtraGMin: "jato de vapor",
  fluxoLumens: "fluxo de luz",
  protecaoAgua: "proteção",
  resistenciaAgua: "resistência à água",
  diametroHeliceCm: "hélice de",
  mlPorXicara: "xícara de",
  tempoCargaH: "recarga em",
  armazenamento: "armazenamento",
};

/**
 * Ordem própria da descrição, quando a do card não serve à busca. Celular:
 * as buscas visíveis no Search Console pedem processador, tela e bateria.
 */
const ORDEM_BUSCA: Record<string, string[]> = {
  celular: ["telaPol", "bateriaMah", "chip"],
};

/** Valor curto o bastante para caber numa linha de resultado de busca. */
function trecho(p: Produto, c: Campo): string | null {
  const v = p.specs[c.chave];
  if (v === null || v === undefined || typeof v === "boolean") return null;
  // O chip vem com o detalhe entre parênteses ("Helio G99 (6 nm, ...)"); na
  // linha de busca fica só o nome, que é o que a pessoa digitou.
  const texto = c.chave === "chip" ? valorLegivel(v, c).replace(/\s*\([^)]*\)\s*$/, "") : valorLegivel(v, c);
  if (texto.length > 26) return null;
  const rotulo = ROTULO_BUSCA[c.chave] ?? rotuloCurto(c);
  // Rótulo vazio: só o valor ("câmera Wi-Fi interna").
  if (rotulo === "") return /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]/.test(texto) ? texto[0].toLowerCase() + texto.slice(1) : texto;
  // "Tela" vira "tela", mas "PFC ativo" e "IP" ficam como estão.
  const r = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]/.test(rotulo) ? rotulo[0].toLowerCase() + rotulo.slice(1) : rotulo;
  // Número sem unidade lê melhor antes do rótulo: "16 canais", "14 serviços".
  if (typeof v === "number" && !c.unidade) return `${texto} ${r}`;
  return `${r} ${texto}`;
}

function juntar(itens: string[]): string {
  if (itens.length <= 1) return itens.join("");
  return `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`;
}

export function descricaoProduto(p: Produto): string {
  const campos = camposDa(p.categoria);
  const t = transparencia(p, campos);

  const chaves = [
    ...(ORDEM_BUSCA[p.categoria] ?? []),
    ...destaquesDa(p.categoria),
    ...campos.filter((c) => c.contaTransparencia).map((c) => c.chave),
  ].filter((k, i, todas) => todas.indexOf(k) === i && !p.naoSeAplica?.includes(k));

  // Número antes de texto: "bateria 5.000 mAh" diz mais na busca que
  // "formato Barra". A ordem da categoria vale dentro de cada grupo.
  const naOrdem = (c: Campo) => (ORDEM_BUSCA[p.categoria] ?? []).includes(c.chave);
  const numerico = (c: Campo) => typeof p.specs[c.chave] === "number";
  const numeros = chaves
    .map((k) => campos.find((c) => c.chave === k))
    .filter((c): c is Campo => Boolean(c))
    // A ordem de busca da categoria vem antes da regra do número.
    .sort((a, b) => Number(naOrdem(b)) - Number(naOrdem(a)) || Number(numerico(b)) - Number(numerico(a)))
    .map((c) => trecho(p, c))
    .filter((s): s is string => Boolean(s))
    .slice(0, 3);

  const caudas = [
    `Ficha oficial com ${t.preenchidos} de ${t.total} campos publicados pela ${p.marca}, a fonte de cada número e o que ela não informa.`,
    `Ficha oficial: ${t.preenchidos} de ${t.total} campos, com fonte, e o que a ${p.marca} não informa.`,
    `Ficha oficial: ${t.preenchidos} de ${t.total} campos, com fonte.`,
  ];

  // Números antes da cauda longa: com pouco espaço, encurta-se a frase do
  // site primeiro e só depois se perde um número da ficha.
  for (let n = numeros.length; n >= 0; n--) {
    for (const cauda of caudas) {
      const abertura = n ? `${p.nome}: ${juntar(numeros.slice(0, n))}.` : `${p.nome}.`;
      const d = `${abertura} ${cauda}`;
      if (d.length <= LIMITE) return d;
    }
  }
  return p.resumo.length <= LIMITE ? p.resumo : `${p.resumo.slice(0, LIMITE - 1).replace(/\s+\S*$/, "")}…`;
}
