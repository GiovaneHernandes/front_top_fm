import { useCallback, useEffect, useState } from "react";
import { buscarColunistas } from "../services/colunistas";

export default function useColunistasPublicos(slug) {
  const [tentativa, setTentativa] = useState(0);
  const [resposta, setResposta] = useState(null);

  const refetch = useCallback(() => {
    setTentativa((valor) => valor + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function carregar() {
      try {
        const data = await buscarColunistas(
          slug,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setResposta({
            slug,
            tentativa,
            data,
            error: null,
            notFound: false,
          });
        }
      } catch (erro) {
        if (controller.signal.aborted) return;

        const status = erro.response?.status;
        const notFound = slug !== undefined && status === 404;

        let mensagem =
          "Não foi possível carregar os colunistas. Tente novamente.";

        if (notFound) {
          mensagem =
            "Colunista não encontrado ou indisponível para consulta pública.";
        } else if (status === 401 || status === 403) {
          mensagem =
            "A API não liberou o acesso público aos colunistas.";
        } else if (status === 404) {
          mensagem =
            "A lista pública de colunistas não está disponível neste endereço da API.";
        } else if (
          !erro.response &&
          !erro.request &&
          erro.message
        ) {
          mensagem = erro.message;
        }

        setResposta({
          slug,
          tentativa,
          data: null,
          error: mensagem,
          notFound,
        });
      }
    }

    carregar();

    return () => controller.abort();
  }, [slug, tentativa]);

  // Evita mostrar o perfil anterior durante a troca de slug.
  const atual =
    resposta?.slug === slug &&
    resposta?.tentativa === tentativa;

  return {
    data: atual ? resposta.data : null,
    loading: !atual,
    error: atual ? resposta.error : null,
    notFound: atual ? resposta.notFound : false,
    refetch,
  };
}