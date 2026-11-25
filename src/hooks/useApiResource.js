import { useCallback, useEffect, useRef, useState } from "react";
import api, { ROUTES, descreverErro } from "../services/api";

import { buscarColunistas } from "../services/colunistas.js";

// Aceita array puro ou envelopado ({ data }, { items }, { results }...).
function extrairLista(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const chave of ["data", "items", "results", "rows", "content", "registros"]) {
    if (Array.isArray(payload[chave])) return payload[chave];
  }
  return [];
}

// Busca um recurso público (chave em ROUTES) com loading, erro real e
// cancelamento. Sem fallback para dados fictícios: se a API falhar, a tela
// mostra o erro — é assim que a integração fica depurável.
export function useApiResource(key) {
  const [state, setState] = useState({ loading: true, error: null, data: [] });
  const cancelledRef = useRef(false);
  const [tentativa, setTentativa] = useState(0);

  const refetch = useCallback(() => setTentativa((n) => n + 1), []);

  useEffect(() => {
    cancelledRef.current = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    api
      .get(ROUTES[key])
      .then((res) => {
        if (cancelledRef.current) return;
        setState({ loading: false, error: null, data: extrairLista(res.data) });
      })
      .catch((err) => {
        if (cancelledRef.current) return;
        console.error("[API] falha em " + ROUTES[key], err);
        setState({ loading: false, error: descreverErro(err), data: [] });
      });

    return () => {
      cancelledRef.current = true;
    };
  }, [key, tentativa]);

  return { ...state, refetch };
}

// GET /programacao/agora pode devolver o programa direto, envelopado, ou nada
// quando não há programa no horário. Normaliza tudo para objeto ou null.
function extrairAgora(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const candidato = payload.programa ?? payload.data ?? payload;
  if (!candidato || typeof candidato !== "object" || Array.isArray(candidato)) return null;
  const temNome = candidato.titulo || candidato.nome;
  return temNome ? candidato : null;
}

// Programa no ar: atualiza sozinho a cada 45s, sem tocar no áudio.
// O `loading` só é verdadeiro na primeira carga — nas atualizações seguintes
// a tela mantém o programa anterior em vez de piscar "Carregando…".
export function useAgora(intervaloMs = 45000) {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const cancelledRef = useRef(false);
  const primeiraCargaRef = useRef(true);

  useEffect(() => {
    cancelledRef.current = false;

    function buscarAgora() {
      api
        .get(ROUTES.agora)
        .then((res) => {
          if (cancelledRef.current) return;
          primeiraCargaRef.current = false;
          setState({ loading: false, error: null, data: extrairAgora(res.data) });
        })
        .catch((err) => {
          if (cancelledRef.current) return;
          const semProgramaNoAr = err?.response?.status === 404 || err?.response?.status === 204;
          primeiraCargaRef.current = false;
          if (semProgramaNoAr) {
            // Nenhum programa nesse horário não é erro: cai na programação musical.
            setState({ loading: false, error: null, data: null });
            return;
          }
          console.error("[API] falha em " + ROUTES.agora, err);
          setState((s) => ({ loading: false, error: descreverErro(err), data: s.data }));
        });
    }

    buscarAgora();
    const intervalo = setInterval(buscarAgora, intervaloMs);
    return () => {
      cancelledRef.current = true;
      clearInterval(intervalo);
    };
  }, [intervaloMs]);

  return state;
}
