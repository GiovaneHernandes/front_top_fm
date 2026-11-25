// URL do stream de áudio ao vivo. Centralizada aqui para não reiniciar
// o player quando outras partes do app (ex: dados do programa) atualizam.
export const RADIO_STREAM_URL = "https://e-spo-104.fabricahost.com.br/topfmbauru?f=1795478603N01M85DTJ2M7MY2RCW8ZJZQC4X9&tid=01M85DTJ2M2NYAXWEDER54APF9";

export const CONTATOS_COMERCIAL = [
  { nome: "Amélia", tel: "5514996207325", telFormatado: "(14) 99620-7325" },
  { nome: "Sueli Sanches", tel: "5514996763536", telFormatado: "(14) 99676-3536" },
  { nome: "Wendel Simas", tel: "5514991811657", telFormatado: "(14) 99181-1657" },
  { nome: "Célio Marcos", tel: "5514935008771", telFormatado: "(14) 93500-8771" },
];

export const CONTATO_EVENTOS = {
  nome: "Hubiratan Marques",
  tel: "5514991109288",
  telFormatado: "(14) 99110-9288",
};

export const EMAIL_COMERCIAL = "comercial@topfmbauru.com.br";
export const ENDERECO = "Rua Araújo Leite, 36-63 — Bauru/SP";
export const TELEFONES_FIXOS = "(14) 3222-1155 · (14) 3227-0855";
export const INSTAGRAM_URL = "https://instagram.com/topfmbauru";
export const SITE_URL = "https://www.topfmbauru.com.br";

export const DIAS_SEMANA = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export const DIAS_CURTO = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/* ---------------------------------------------------------------------------
   Redes sociais
   ---------------------------------------------------------------------------
   Preencha as URLs abaixo quando os perfis estiverem confirmados. O componente
   SocialBand ignora qualquer entrada com href vazio, então nada aparece
   quebrado no ar enquanto isso — basta colar o endereço aqui para o card
   surgir na faixa.
   --------------------------------------------------------------------------- */
export const TIKTOK_URL = "";
export const YOUTUBE_URL = "";
export const WHATSAPP_URL = "";

export const REDES_SOCIAIS = [
  {
    id: "instagram",
    nome: "Instagram",
    handle: "@topfmbauru",
    descricao: "Bastidores, flashes e promoções",
    href: INSTAGRAM_URL,
  },
  {
    id: "tiktok",
    nome: "TikTok",
    handle: "@topfmbauru",
    descricao: "Os melhores momentos do estúdio",
    href: TIKTOK_URL,
  },
  {
    id: "youtube",
    nome: "YouTube",
    handle: "Top FM Bauru",
    descricao: "Entrevistas e programas na íntegra",
    href: YOUTUBE_URL,
  },
  {
    id: "whatsapp",
    nome: "WhatsApp",
    handle: "Fale com o estúdio",
    descricao: "Peça sua música e mande recado",
    href: WHATSAPP_URL,
  },
  {
    id: "site",
    nome: "Site oficial",
    handle: "topfmbauru.com.br",
    descricao: "Tudo da Top FM em um lugar só",
    href: SITE_URL,
  },
];

/* ---------------------------------------------------------------------------
   Promoção / campanha da home
   ---------------------------------------------------------------------------
   Conteúdo estático por enquanto. O componente PromoBand aceita as mesmas
   chaves como props, então trocar por dados de API depois é só passar o
   objeto vindo do backend no lugar deste — sem mexer no layout.
   --------------------------------------------------------------------------- */
export const PROMOCAO = {
  etiqueta: "Promoção Top FM",
  titulo: "Ingressos, brindes e experiências exclusivas",
  texto:
    "Toda semana a Top FM sorteia ingressos de shows, kits de parceiros e convites para os bastidores do estúdio. Fique de olho na programação e participe pelo Instagram.",
  cta: "Quero participar",
  href: INSTAGRAM_URL,
  imagem: "/estudio.jpg",
};
