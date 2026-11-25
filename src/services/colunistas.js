import api from "./api";

const ENDPOINT = "/colunistas/publicos";

export async function buscarColunistas(slug, signal) {
  const perfil = slug !== undefined;

  if (perfil && (typeof slug !== "string" || !slug.trim())) {
    throw new Error("O endereço do colunista está incompleto.");
  }

  const url = perfil
    ? `${ENDPOINT}/${encodeURIComponent(slug)}`
    : ENDPOINT;

  const { data } = await api.get(url, { signal });

  const valido = perfil
    ? data &&
      typeof data.nome === "string" &&
      typeof data.slug === "string" &&
      Array.isArray(data.noticias)
    : Array.isArray(data) &&
      data.every(
        (autor) => autor && typeof autor.nome === "string"
      );

  if (!valido) {
    throw new Error(
      "A API retornou os colunistas em um formato inesperado."
    );
  }

  return data;
}