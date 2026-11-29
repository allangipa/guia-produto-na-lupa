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
  /** Slug de lib/categorias.ts a que o curso se liga. Ausente quando não liga com nenhuma. */
  categoria?: string;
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
  /**
   * Capa do produto, como o produtor a publica na Hotmart, em public/cursos/.
   * É material de divulgação dele: a legenda diz isso, e o texto da capa não
   * é afirmação do site.
   */
  capa: { src: string; largura: number; altura: number };
  /** Peças do site em que o curso aparece ou a que ele se liga. */
  aparece: { titulo: string; href: string }[];
};

const CLAUDEMIR =
  "Começou como técnico eletricista e foi gerente de treinamento da Samsung Techwin para a América Latina, segundo a página de venda do volume 1 e as revistas do setor que ela cita. Vende pela Hotmart desde 2014.";

export const CURSOS: Record<string, Curso> = {
  "guia-definitivo-cftv-v1": {
    id: "guia-definitivo-cftv-v1",
    capa: { src: "/cursos/guia-definitivo-cftv-v1.webp", largura: 600, altura: 600 },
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
    capa: { src: "/cursos/guia-definitivo-cftv-v3.webp", largura: 600, altura: 600 },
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
    capa: { src: "/cursos/sua-casa-mais-inteligente.webp", largura: 640, altura: 640 },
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
  // Os dois abaixo entraram em 29/11/2026 por decisão do Allan, que já estava
  // afiliado, mesmo sem cumprir o critério inteiro de docs/hotmart.md. O que
  // falta em cada um está escrito na ficha, em `lacunas` e em `produtorQuem`.
  "guia-instalar-cameras-vigilancia": {
    id: "guia-instalar-cameras-vigilancia",
    capa: { src: "/cursos/guia-instalar-cameras-vigilancia.webp", largura: 640, altura: 360 },
    nome: "Guia Completo para Instalar Câmeras de Vigilância",
    tituloBusca: "Guia para Instalar Câmeras de Vigilância: o que publica",
    descricao:
      "Guia Completo para Instalar Câmeras de Vigilância, e-book vendido na Hotmart: o que a página do produto publica, a garantia e o muito que ela não informa.",
    resumo:
      "E-book sobre instalação de câmeras com DVR. A página do produto o descreve em uma frase e não lista os capítulos: quase tudo sobre ele está na lista do que a página não informa.",
    categoria: "cftv",
    produtor: "Deucler José Pedroso Viana Junior",
    produtorQuem:
      "A página do produto traz o nome dele, a descrição \"Tec ..ti\" e a marca de 6 anos de venda na Hotmart. Não diz mais nada sobre quem ele é.",
    tipo: "guia",
    formato: "E-book",
    publica: [
      { campo: "Conteúdo", valor: "Conceitos de instalação de câmeras de vigilância e escolha de equipamento: DVR, câmera, fonte, conectores e cabos, com fórmulas e passo a passo. É a descrição inteira da página." },
      { campo: "Garantia", valor: "7 dias" },
      { campo: "Onde é vendido", valor: "Só na página do produto na Hotmart. Não há página de venda própria." },
    ],
    lacunas: [
      "O sumário. A página não lista capítulos.",
      "Quantas páginas o e-book tem e em que formato de arquivo ele vem.",
      "Se cobre câmera IP e NVR. A descrição só cita DVR.",
      "A data e a versão do material.",
      "A formação e a experiência do autor.",
      "Avaliações de compradores. A página não exibe nenhuma.",
      "CNPJ ou razão social do vendedor.",
    ],
    hotmart: "https://go.hotmart.com/S108723178K",
    fonte: {
      titulo: "Página do produto na Hotmart",
      url: "https://hotmart.com/pt-br/marketplace/produtos/conceitos-basicos-de-como-saber-que-camera-de-vigilancia-usar-e-como-instalar/P86795341S",
      consultadaEm: "2026-11-29",
    },
    aparece: [
      { titulo: "Câmeras e gravadores: fichas, guias e comparativos", href: "/categorias/cftv" },
      { titulo: "Simulador de câmeras de segurança", href: "/simulador/cameras-de-seguranca" },
    ],
  },
  "design-canva-profissional": {
    id: "design-canva-profissional",
    capa: { src: "/cursos/design-canva-profissional.webp", largura: 640, altura: 640 },
    nome: "Design Canva Profissional",
    tituloBusca: "Curso Design Canva Profissional: o que a página publica",
    descricao:
      "Design Canva Profissional, curso em vídeo da MR Virtus: os 17 módulos, o certificado, o acesso, a garantia e o que a página de venda não informa.",
    resumo:
      "Curso em vídeo sobre o Canva, do cadastro às artes para redes sociais, logo, e-book e vídeo. A página lista as aulas uma a uma, mas não diz quem é o professor.",
    produtor: "MR Virtus Cursos Online",
    produtorQuem:
      "É nome de fantasia. A página de venda traz o CNPJ 34.215.398/0001-03 e um e-mail de contato, e não diz quem dá as aulas.",
    tipo: "curso",
    formato: "Curso online em vídeo",
    publica: [
      { campo: "Para quem", valor: "Iniciantes em design, empreendedores e autônomos que fazem a própria divulgação, e quem trabalha com marketing, vendas ou comunicação." },
      { campo: "Conteúdo", valor: "17 módulos, com as aulas listadas uma a uma: fotos e imagens, mockups, elementos, vídeos e animações, logo, e-book, artes para YouTube, Facebook e Instagram, feed organizado, material para empresa (panfleto, cardápio, cartão de visita, proposta), cartão virtual, figurinhas de WhatsApp, Canva no celular e as funções do Canva Pro." },
      { campo: "Bônus", valor: "WhatsApp Business, Facebook Ads, um pacote de imagens PNG, modelos de post e suporte para dúvidas. O módulo 17 e dois dos bônus tratam de ganhar dinheiro com design e com a revenda do próprio curso; promessa de renda não é repetida aqui." },
      { campo: "Canva", valor: "A assinatura do Canva Pro não faz parte do curso. A página diz que as aulas servem à versão gratuita e à paga." },
      { campo: "Certificado", valor: "De conclusão, com carga horária e CNPJ, segundo a página" },
      { campo: "Acesso", valor: "Por tempo ilimitado, segundo a página" },
      { campo: "Garantia", valor: "7 dias" },
    ],
    lacunas: [
      "Quem é o professor. A página não traz nome nem currículo.",
      "A carga horária em horas. A página diz que o certificado a informa, sem dar o número.",
      "A data da última atualização. A página diz que inclui aulas novas, sem dizer quando.",
      "O número de módulos não bate: 17 na página de venda, 20 na página do produto na Hotmart, consultada no mesmo dia.",
    ],
    hotmart: "https://go.hotmart.com/H71009715C",
    fonte: {
      titulo: "Página de venda do Curso de Canva Profissional (designercomferramentaweb.com.br)",
      url: "https://designercomferramentaweb.com.br/",
      consultadaEm: "2026-11-29",
    },
    aparece: [],
  },
};

export function curso(id: string): Curso | undefined {
  return CURSOS[id];
}

export function todosOsCursos(): Curso[] {
  return Object.values(CURSOS);
}
