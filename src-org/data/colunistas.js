/*
 * Colunistas — lista estática, provisória.
 *
 * A API ainda não tem rota de colunistas. Enquanto isso, eles ficam aqui.
 * Quando GET /colunistas/publicos existir, a página de Notícias passa a ler
 * da API e este arquivo pode ser apagado.
 *
 * SUBSTITUA OS EXEMPLOS ANTES DE PUBLICAR.
 *
 * Campos:
 *   nome       nome exibido
 *   tema       vira a etiqueta (ex.: "Sertanejo", "Esporte")
 *   foto       arquivo em public/ (ex.: "/colunistas/wendel.jpg"), quadrado,
 *              mínimo 400x400. Deixe "" para mostrar as iniciais.
 *   bio        uma ou duas frases sobre o colunista ou a coluna
 *   instagram  link completo do perfil (opcional, "" para esconder)
 *
 * Opcional — ligar a uma coluna publicada:
 *   categoria  nome de uma categoria de notícia no admin. Se existir notícia
 *              nessa categoria, o card mostra a mais recente no lugar da bio.
 */
export const COLUNISTAS_ESTATICOS = [
  {
    nome: "Nome do Colunista",
    tema: "Sertanejo",
    foto: "",
    bio: "Lançamentos, bastidores dos shows e as histórias por trás das músicas que tocam na Top.",
    instagram: "",
  },
  {
    nome: "Nome da Colunista",
    tema: "Cidade",
    foto: "",
    bio: "O que muda na vida de quem mora em Bauru e região, explicado sem rodeio.",
    instagram: "",
  },
  {
    nome: "Nome do Colunista",
    tema: "Esporte",
    foto: "",
    bio: "Noroeste, basquete, vôlei e o esporte amador da região, toda semana.",
    instagram: "",
  },
];