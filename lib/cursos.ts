/**
 * CURSOS E E-BOOKS DE AFILIADO (HOTMART)
 *
 * Decisão do Allan em 23/10/2026: curso também é produto, e entra no site com
 * o mesmo método da ficha — o que a página de venda publica, com a fonte, e o
 * que ela deixa de fora. A página de venda faz o papel da documentação do
 * fabricante; o produtor, o do fabricante.
 *
 * O curso não tem nota (a nota de cinco critérios é de aparelho). Até
 * 29/11/2026 ele também não tinha página própria: aparecia só como passo
 * seguinte de um guia ou do simulador. Nessa data o Allan pediu uma parte do
 * site para infoproduto, e cada curso passou a ter a sua ficha em
 * /cursos/[id], com o índice em /cursos. O bloco dentro do guia e do
 * simulador continua.
 *
 * Só entra curso com afiliação ativa: sem o hotlink do painel não há comissão.
 * Ninguém aqui leu o guia nem fez o curso, e o texto não pode sugerir que sim.
 *
 * Critério de entrada, por extenso, em docs/hotmart.md.
 */
export type Curso = {
  /** Também é o slug da página /cursos/[id]. */
  id: string;
  nome: string;
  /** Título da aba e da busca, em /cursos/[id]. Até 60 caracteres. */
  tituloBusca: string;
  /** Meta description de /cursos/[id]. Até 160 caracteres. */
  descricao: string;
  /** Uma ou duas frases para o índice e o topo da ficha. Sem preço. */
  resumo: string;
  /** Slug de lib/categorias.ts a que o curso se liga. */
  categoria: string;
  produtor: string;
  /** Quem é o produtor, conferível fora da página de venda. */
  produtorQuem: string;
  /** Decide as frases do bloco: "leu este guia" ou "fez este curso". */
  tipo: "guia" | "curso";
  formato: string;
  /** O que a página de venda publica, campo a campo. */
  publica: { campo: string; valor: string }[];
  /** O que a página de venda não informa. Nunca preencher com estimativa. */
  lacunas: string[];
  /** Hotlink da Hotmart, copiado do painel de afiliado. Passa intacto. */
  hotmart: string;
  fonte: { titulo: string; url: string; consultadaEm: string };
  /** Peças do site em que o curso aparece ou a que ele se liga. */
  aparece: { titulo: string; href: string }[];
};

const CLAUDEMIR =
  "Começou como técnico eletricista e foi gerente de treinamento da Samsung Techwin para a América Latina, segundo a página de venda do volume 1 e as revistas do setor que ela cita. Vende pela Hotmart desde 2014.";

export const CURSOS: Record<string, Curso> = {
  "guia-definitivo-cftv-v1": {
    id: "guia-definitivo-cftv-v1",
    nome: "Guia Definitivo do CFTV — Volume 1: Sistemas Analógicos",
    tituloBusca: "Guia Definitivo do CFTV vol. 1: o que a página publica",
    descricao:
      "Guia Definitivo do CFTV vol. 1, e-book de Claudemir Martins sobre DVR e câmeras analógicas: o que a página de venda publica, a garantia e o que ela não informa.",
    resumo:
      "E-book sobre CFTV analógico: DVR, câmeras AHD, TVI e CVI, cabo coaxial, fonte e aterramento. A própria página diz que ele não cobre câmera IP.",
    categoria: "cftv",
    produtor: "Claudemir Martins",
    produtorQuem: CLAUDEMIR,
    tipo: "guia",
    formato: "E-book em PDF",
    publica: [
      { campo: "Escopo", valor: "Só CFTV analógico: DVR e câmeras AHD, TVI, CVI, CVBS e SDI. A própria página diz que não cobre câmera IP nem acesso remoto." },
      { campo: "Conteúdo", valor: "Cabos e distâncias, coaxial e crimpagem, fontes e corrente, aterramento e loop de terra, tipos de câmera, lentes, resolução, DVR (configuração, reset e senha), WDR e BLC, quadros por segundo e um projeto de exemplo." },
      { campo: "Garantia", valor: "7 dias" },
      { campo: "Acesso", valor: "Download, com as versões novas na mesma página" },
    ],
    lacunas: [
      "Quantas páginas o guia tem. A página diz \"centenas\".",
      "A data e o número da versão atual. A página diz que há atualizações, mas não diz quando saiu a última.",
      "CNPJ ou razão social do vendedor.",
    ],
    hotmart: "https://go.hotmart.com/R108162981L",
    fonte: {
      titulo: "Página de venda do Guia Definitivo do CFTV vol. 1 (aprendacftv.com)",
      url: "https://aprendacftv.com/guia-definitivo-do-cftv-v1/",
      consultadaEm: "2026-10-23",
    },
    aparece: [
      { titulo: "Guia: o 1080p do DVR tem metade da largura da sua câmera", href: "/guias/dvr-para-casa" },
      { titulo: "Simulador de câmeras, quando o projeto sai com DVR", href: "/simulador/cameras-de-seguranca" },
    ],
  },
  "guia-definitivo-cftv-v3": {
    id: "guia-definitivo-cftv-v3",
    nome: "Guia Definitivo do CFTV — Volume 3: Sistemas IP",
    tituloBusca: "Guia Definitivo do CFTV vol. 3: o que a página publica",
    descricao:
      "Guia Definitivo do CFTV vol. 3, e-book de Claudemir Martins sobre câmeras IP, rede e NVR: o que a página de venda publica, a garantia e o que ela não informa.",
    resumo:
      "E-book sobre CFTV IP: cabo de rede, endereços IP, switches, VLAN, codecs, ONVIF, RTSP, NVR e gravação em nuvem. A página o dirige a técnicos, instaladores e projetistas.",
    categoria: "cftv",
    produtor: "Claudemir Martins",
    produtorQuem: CLAUDEMIR,
    tipo: "guia",
    formato: "E-book em PDF",
    publica: [
      { campo: "Escopo", valor: "CFTV IP. A página o apresenta como material para técnico, instalador ou projetista, e diz que serve a quem começa do zero." },
      { campo: "Conteúdo", valor: "Cabos UTP e crimpagem, redes locais e WAN, endereços IP, máscara e gateway, link de internet, câmeras IP, áudio bidirecional, switches, VLAN, codecs (MJPEG, MPEG-4, H.264 e H.265), ONVIF, RTSP, software de monitoramento e CMS, armazenamento em rede (NAS), NVR, redes sem fio, gravação em nuvem e câmera olho de peixe." },
      { campo: "Tamanho", valor: "\"Mais de 200 páginas\", com diagramas, tabelas e fotos" },
      { campo: "Garantia", valor: "7 dias, pela página do produto na Hotmart. A página de venda não cita o prazo." },
      { campo: "Acesso", valor: "Download em PDF, para computador, tablet ou celular" },
    ],
    lacunas: [
      "O número exato de páginas. A página diz \"mais de 200\".",
      "A data e a versão do guia. A página não diz quando ele foi escrito nem atualizado.",
      "As marcas e os modelos de NVR e de câmera que os exemplos usam.",
      "CNPJ ou razão social do vendedor.",
    ],
    hotmart: "https://go.hotmart.com/E108723124F",
    fonte: {
      titulo: "Página de venda do Guia Definitivo do CFTV vol. 3 (aprendacftv.com)",
      url: "https://aprendacftv.com/guia-definitivo-do-cftv-volume-3-lancamento/",
      consultadaEm: "2026-11-29",
    },
    aparece: [
      { titulo: "Câmeras e gravadores: fichas, guias e comparativos", href: "/categorias/cftv" },
      { titulo: "Simulador de câmeras", href: "/simulador/cameras-de-seguranca" },
    ],
  },
  "sua-casa-mais-inteligente": {
    id: "sua-casa-mais-inteligente",
    nome: "Sua Casa Mais Inteligente 2.0 — Formação em Automação Residencial",
    tituloBusca: "Curso Sua Casa Mais Inteligente 2.0: o que a página publica",
    descricao:
      "Sua Casa Mais Inteligente 2.0, curso de automação residencial de Guilherme Oliveira: módulos, acesso, garantia e o que a página de venda não informa.",
    resumo:
      "Curso em vídeo sobre automação residencial: planejamento, rede Wi-Fi, Zigbee e Matter, dispositivos Tuya e Sonoff, Alexa, cenas e rotinas. A página o dirige a quem vai automatizar a própria casa e a quem quer trabalhar com isso.",
    categoria: "casa-conectada",
    produtor: "Guilherme Oliveira",
    produtorQuem:
      "Apresenta-se como criador do canal Gui Casa Inteligente e diz atuar em projetos de automação, de apartamentos a casas de grande porte. Vende pela Hotmart há 3 anos, pela página do produto.",
    tipo: "curso",
    formato: "Curso online em vídeo",
    publica: [
      { campo: "Para quem", valor: "Quem quer automatizar a própria casa e quem quer trabalhar com automação: a página de venda cita os dois públicos. A página do produto na Hotmart lista proprietários, eletricistas e instaladores." },
      { campo: "Conteúdo", valor: "Fundamentos e planejamento, rede Wi-Fi e infraestrutura, Zigbee, Wi-Fi e Matter, dispositivos Tuya, Smart Life e Sonoff, interruptores, relés, sensores, iluminação e fechaduras, integração com Alexa, cenas e automações, casas prontas, obras e reformas, e um projeto real." },
      { campo: "Tamanho", valor: "12 módulos e \"mais de 120 aulas\", pela página do produto na Hotmart" },
      { campo: "Acesso", valor: "12 meses a partir da compra, com pagamento único e sem renovação automática" },
      { campo: "Garantia", valor: "7 dias, pela página do produto na Hotmart. A página de venda não cita o prazo." },
    ],
    lacunas: [
      "A carga horária em horas. A página dá o número de módulos e de aulas.",
      "A lista de aulas, módulo a módulo. A página de venda descreve quatro blocos de conteúdo.",
      "A data da última atualização. O nome traz \"2.0\", sem dizer de quando é a versão.",
      "Se há certificado.",
      "CNPJ ou razão social do vendedor.",
    ],
    hotmart: "https://go.hotmart.com/R108723152J",
    fonte: {
      titulo: "Página de venda do curso Sua Casa + Inteligente (guicasainteligente.com.br)",
      url: "https://www.guicasainteligente.com.br/curso",
      consultadaEm: "2026-11-29",
    },
    aparece: [
      { titulo: "Casa conectada: fichas, guias e comparativos", href: "/categorias/casa-conectada" },
      { titulo: "Simulador de automação residencial", href: "/simulador/automacao-residencial" },
    ],
  },
};

export function curso(id: string): Curso | undefined {
  return CURSOS[id];
}

export function todosOsCursos(): Curso[] {
  return Object.values(CURSOS);
}
