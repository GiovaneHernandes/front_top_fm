import { useMemo, useRef, useState } from "react";
import NoticiasHome, { Materia } from "../Home/NoticiasHome";
import { useApiResource } from "../../hooks/useApiResource";
import {
  pick,
  pickImagem,
  formatDate,
  nomeCategoria,
  mapaCategorias,
} from "../../utils/format";
  
import { COLUNISTAS_ESTATICOS } from "../../data/colunistas";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import ColunistasPublicos from "../../components/Colunistas/ColunistasPublicos";

import "./Noticias.css";
import "./NoticiasIndice.css";

const POR_PAGINA = 9;
const TOTAL_DESTAQUES = 5;
const COLUNISTAS = COLUNISTAS_ESTATICOS;

function normaliza(valor) {
  return String(valor || "").trim().toLowerCase();
}

function carimbo(valor) {
  if (!valor) return 0;

  const soData = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})$/);

  const data = soData
    ? new Date(Number(soData[1]), Number(soData[2]) - 1, Number(soData[3]))
    : new Date(valor);

  return Number.isNaN(data.getTime()) ? 0 : data.getTime();
}

function hojeExtenso() {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

export default function Noticias() {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todas");
  const [limite, setLimite] = useState(POR_PAGINA);
  const buscaRef = useRef(null);

  const catMap = useMemo(
    () => mapaCategorias(categorias.data),
    [categorias.data]
  );

  const mappedNews = useMemo(() => {
    return (noticias.data || [])
      .map((noticia) => {
        const dataPublicacao = pick(
          noticia,
          ["dataPublicacao", "createdAt", "data"],
          ""
        );

        return {
          id: pick(noticia, ["id", "_id"]),
          titulo: pick(noticia, ["titulo", "nome"], "Sem título"),
          resumo: pick(noticia, ["resumo", "descricaoCurta", "subtitulo"], ""),
          conteudo: pick(noticia, ["conteudo", "texto", "corpo"], ""),
          categoria: nomeCategoria(noticia, catMap),
          imagem: pickImagem(noticia),
          data: formatDate(dataPublicacao),
          ts: carimbo(dataPublicacao),
        };
      })
      .sort((a, b) => b.ts - a.ts);
  }, [noticias.data, catMap]);

  const categoriasDeColuna = useMemo(
    () =>
      new Set(
        COLUNISTAS.map((colunista) => normaliza(colunista.categoria))
          .filter(Boolean)
      ),
    []
  );

  const feed = useMemo(
    () =>
      mappedNews.filter(
        (noticia) => !categoriasDeColuna.has(normaliza(noticia.categoria))
      ),
    [mappedNews, categoriasDeColuna]
  );

  const categoryFilters = useMemo(() => {
    const nomes = new Set();

    (categorias.data || []).forEach((categoria) => {
      const nome = pick(categoria, ["nome", "titulo"], "");

      if (nome && !categoriasDeColuna.has(normaliza(nome))) {
        nomes.add(nome);
      }
    });

    feed.forEach((noticia) => {
      if (noticia.categoria) nomes.add(noticia.categoria);
    });

    return ["todas", ...nomes];
  }, [categorias.data, feed, categoriasDeColuna]);

  const termo = normaliza(search);
  const filtrando = termo !== "" || category !== "todas";
  const carregado = !noticias.loading && !noticias.error;

  // Na capa, a lista continua depois das cinco notícias da abertura.
  // Durante uma pesquisa, considera todas as notícias do feed.
  const lista = filtrando
    ? feed.filter((noticia) => {
        const texto = normaliza(`${noticia.titulo} ${noticia.resumo}`);
        const bateBusca = !termo || texto.includes(termo);
        const bateCategoria =
          category === "todas" || noticia.categoria === category;

        return bateBusca && bateCategoria;
      })
    : feed.slice(TOTAL_DESTAQUES);

  const visiveis = filtrando ? lista : lista.slice(0, limite);

  const tituloLista = filtrando
    ? category === "todas" ? "Resultados da busca" : category
    : "Mais notícias";

  function escolherCategoria(categoria) {
    setCategory(categoria);
    setLimite(POR_PAGINA);
  }

  function limparPesquisa() {
    setSearch("");
    buscaRef.current?.focus();
  }

  function limparFiltros() {
    setCategory("todas");
    setLimite(POR_PAGINA);
    limparPesquisa();
  }

  return (
    <div className="tfm-nw tfm-indice">
      <div className="tfm-indice-inner">
        <nav className="tfm-editorias-topo" aria-label="Editorias">
          {categoryFilters.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => escolherCategoria(cat)}
            >
              {cat === "todas" ? "Todas" : cat}
            </button>
          ))}
        </nav>

        <header className="tfm-indice-header tfm-noticias-topo">
          <div>
            <h1>Notícias</h1>
            <p>Bauru, {hojeExtenso()}</p>
          </div>

          <form
            className="tfm-noticias-busca"
            role="search"
            aria-label="Pesquisa de notícias"
            onSubmit={(event) => event.preventDefault()}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 5 5" />
            </svg>

            <input
              ref={buscaRef}
              name="busca"
              type="search"
              aria-label="Buscar notícias"
              placeholder="Buscar notícias"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                aria-label="Limpar pesquisa"
                title="Limpar pesquisa"
                onClick={limparPesquisa}
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </form>
        </header>

        {noticias.loading && (
          <Loading light label="Carregando notícias…" />
        )}

        {!noticias.loading && noticias.error && (
          <ErrorMessage
            light
            message={noticias.error}
            onRetry={noticias.refetch}
          />
        )}

        {carregado && !filtrando && (
          <>
            {feed.length > 0 ? (
              <section aria-label="Destaques">
                <NoticiasHome itens={feed} />
              </section>
            ) : (
              <p>Nenhuma notícia publicada no momento.</p>
            )}
            <div className="tfm-indice-bloco">
              <ColunistasPublicos />
            </div>
          </>
        )}

        {carregado && (filtrando || lista.length > 0) && (
          <section
            className="tfm-indice-bloco"
            aria-labelledby="indice-lista-titulo"
          >
            <div className="tfm-indice-lista-topo">
              <h2 id="indice-lista-titulo">{tituloLista}</h2>

              {filtrando && (
                <button type="button" onClick={limparFiltros}>
                  Limpar filtros
                </button>
              )}
            </div>

            {filtrando && (
              <p role="status" className="tfm-indice-contagem">
                {lista.length === 0
                  ? "Nenhuma notícia encontrada."
                  : `${lista.length} ${
                      lista.length === 1
                        ? "matéria encontrada"
                        : "matérias encontradas"
                    }`}
              </p>
            )}

            {visiveis.length > 0 && (
              <div className="tfm-discover tfm-noticias-sequencia">
                {visiveis.map((item, indice) => (
                  <Materia
                    key={item.id}
                    item={item}
                    formato={!filtrando && indice === 0 ? "fecho" : "breve"}
                  />
                ))}
              </div>
            )}

            {!filtrando && lista.length > limite && (
              <button
                type="button"
                className="tfm-indice-mais"
                onClick={() => setLimite((atual) => atual + POR_PAGINA)}
              >
                Carregar mais
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  );
}