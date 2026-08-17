import { useMemo, useState } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import {
  pick,
  pickImagem,
  formatDate,
  nomeCategoria,
  mapaCategorias,
} from "../../utils/format";
import NewsCard from "../../components/NewsCard/NewsCard";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Noticias.css";

export default function Noticias() {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todas");

  const catMap = useMemo(
    () => mapaCategorias(categorias.data),
    [categorias.data]
  );

  const mappedNews = useMemo(
    () =>
      (noticias.data || []).map((n) => ({
        id: pick(n, ["id", "_id"]),
        titulo: pick(n, ["titulo", "nome"], "Sem título"),
        resumo: pick(n, ["resumo", "descricaoCurta", "subtitulo"], ""),
        categoria: nomeCategoria(n, catMap),
        imagem: pickImagem(n),
        data: formatDate(pick(n, ["dataPublicacao", "createdAt", "data"], "")),
      })),
    [noticias.data, catMap]
  );

  const filtered = mappedNews.filter((n) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term || (n.titulo + " " + n.resumo).toLowerCase().includes(term);
    const matchesCat = category === "todas" || n.categoria === category;
    return matchesSearch && matchesCat;
  });

  // Filtros: nomes vindos de GET /categorias mais as categorias que realmente
  // aparecem nas notícias. Sem vazios e sem repetidos (antes gerava chaves
  // duplicadas em React quando uma categoria vinha sem nome).
  const categoryFilters = useMemo(() => {
    const nomes = new Set();
    (categorias.data || []).forEach((c) => {
      const nome = pick(c, ["nome", "titulo"], "");
      if (nome) nomes.add(nome);
    });
    mappedNews.forEach((n) => n.categoria && nomes.add(n.categoria));
    return ["todas", ...Array.from(nomes)];
  }, [categorias.data, mappedNews]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  const filtrando = search.trim() !== "" || category !== "todas";

  const limpar = () => {
    setSearch("");
    setCategory("todas");
  };

  return (
    <>
      {/* ==========================================================
          CABEÇALHO DA PÁGINA
          Sem foto de arquivo: o assunto da página é o texto, e a
          manchete logo abaixo já entra com imagem grande.
      ========================================================== */}

      <section className="tfm-page-hero">
        <div className="tfm-page-hero-inner">
          <span className="tfm-page-hero-eyebrow">Portal Top FM</span>
          <h1 className="tfm-page-hero-title">Notícias</h1>
          <p className="tfm-page-hero-lead">
            Bauru e região, cultura, esporte e o que acontece no ar da 101,3.
          </p>
        </div>
      </section>

      <section className="tfm-noticias-page">
        <div className="tfm-noticias-inner">
          {/* ---- Busca e filtros ---- */}
          <div className="tfm-noticias-toolbar">
            <div className="tfm-noticias-busca">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.2-3.2" />
              </svg>

              <input
                type="search"
                placeholder="Buscar notícias…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="tfm-noticias-search"
                aria-label="Buscar notícias"
              />
            </div>

            <div
              className="tfm-noticias-filters"
              role="group"
              aria-label="Filtrar por categoria"
            >
              {categoryFilters.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={category === cat}
                  className={`tfm-noticias-filter-btn ${
                    category === cat ? "active" : ""
                  }`}
                >
                  {cat === "todas" ? "Todas" : cat}
                </button>
              ))}
            </div>
          </div>

          {/* ---- Contagem ---- */}
          {!noticias.loading && !noticias.error && (
            <div className="tfm-noticias-contagem">
              <span className="tfm-num">{filtered.length}</span>
              {filtered.length === 1 ? " matéria" : " matérias"}
              {filtrando && (
                <button
                  type="button"
                  onClick={limpar}
                  className="tfm-noticias-limpar"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          )}

          {noticias.loading && <Loading label="Carregando notícias…" />}

          {!noticias.loading && noticias.error && (
            <ErrorMessage
              light
              message={noticias.error}
              onRetry={noticias.refetch}
            />
          )}

          {!noticias.loading && !noticias.error && filtered.length === 0 && (
            <ErrorMessage light message="Nenhuma notícia encontrada." />
          )}

          {!noticias.loading && !noticias.error && featured && (
            <>
              <Reveal className="tfm-noticias-destaque">
                <NewsCard item={featured} variant="featured" />
              </Reveal>

              {rest.length > 0 && (
                <>
                  <div className="tfm-noticias-sep">
                    <h2 className="tfm-noticias-sep-titulo">
                      Todas as matérias
                    </h2>
                    <span className="tfm-dial-rule" aria-hidden="true" />
                  </div>

                  <div className="tfm-noticias-grid">
                    {rest.map((item, i) => (
                      <Reveal key={item.id} delay={Math.min(i, 5) * 60}>
                        <NewsCard item={item} compact />
                      </Reveal>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}