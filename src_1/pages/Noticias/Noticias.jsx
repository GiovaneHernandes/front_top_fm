import { useMemo, useState } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem, formatDate, nomeCategoria, mapaCategorias } from "../../utils/format";
import NewsCard from "../../components/NewsCard/NewsCard";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Noticias.css";

export default function Noticias() {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todas");

  const catMap = useMemo(() => mapaCategorias(categorias.data), [categorias.data]);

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
    const matchesSearch = !term || (n.titulo + " " + n.resumo).toLowerCase().includes(term);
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

  return (
    <>
      <section className="tfm-page-hero">
        <h1 className="tfm-page-hero-title">Notícias</h1>
      </section>
      <section className="tfm-noticias-page">
        <div className="tfm-noticias-inner">
          <input
            type="text"
            placeholder="Buscar notícias…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="tfm-noticias-search"
            aria-label="Buscar notícias"
          />
          <div className="tfm-noticias-filters">
            {categoryFilters.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`tfm-noticias-filter-btn ${category === cat ? "active" : ""}`}
              >
                {cat === "todas" ? "Todas" : cat}
              </button>
            ))}
          </div>

          {noticias.loading && <Loading label="Carregando notícias…" />}
          {!noticias.loading && noticias.error && (
            <ErrorMessage light message={noticias.error} onRetry={noticias.refetch} />
          )}
          {!noticias.loading && !noticias.error && filtered.length === 0 && (
            <ErrorMessage light message="Nenhuma notícia encontrada." />
          )}
          {!noticias.loading && !noticias.error && featured && (
            <>
              <div style={{ marginBottom: 32 }}>
                <NewsCard item={featured} featured />
              </div>
              <div className="tfm-noticias-grid">
                {rest.map((item) => (
                  <NewsCard key={item.id} item={item} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
