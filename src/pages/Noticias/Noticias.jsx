import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApiResource } from "../../hooks/useApiResource";
import { pick, mapaCategorias, mapearNoticia, maisRecentes } from "../../utils/format";
import NewsCard from "../../components/NewsCard/NewsCard";
import Destaques from "../../components/Destaques/Destaques";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Noticias.css";

/*
 * Página de Notícias
 *
 *   cabeçalho      o mesmo .tfm-page-hero das outras páginas
 *   filtros        editorias em pílula + busca
 *   destaques      manchete + cinco (o mesmo bloco da home)
 *   últimas        as seis seguintes numa linha do tempo, no desenho da
 *                  grade de programação: horário em mono, trilho e ponto
 *   mais notícias  grade de cards com "Carregar mais"
 *
 * Saíram o título-bandeira em serifa, o mosaico de sete formatos, os blocos
 * recortados, as editorias repetidas e a faixa de colunistas (só tinha
 * dados de exemplo). Com filtro ativo, tudo vira uma grade de resultados.
 */

const POR_PAGINA = 8;

function hojeExtenso() {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

function Grade({ itens }) {
  return (
    <div className="tfm-nw-grade">
      {itens.map((item, i) => (
        <Reveal key={item.id} delay={Math.min(i % POR_PAGINA, 5) * 50}>
          <NewsCard item={item} variant="card" />
        </Reveal>
      ))}
    </div>
  );
}

export default function Noticias() {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const [busca, setBusca] = useState("");
  const [editoria, setEditoria] = useState("todas");
  const [limite, setLimite] = useState(POR_PAGINA);

  const catMap = useMemo(() => mapaCategorias(categorias.data), [categorias.data]);

  const lista = useMemo(
    () => maisRecentes((noticias.data || []).map((n) => mapearNoticia(n, catMap))),
    [noticias.data, catMap]
  );

  // Editorias de GET /categorias mais as que aparecem nas notícias.
  const editorias = useMemo(() => {
    const nomes = new Set();
    (categorias.data || []).forEach((c) => {
      const nome = pick(c, ["nome", "titulo"], "");
      if (nome) nomes.add(nome);
    });
    lista.forEach((n) => n.categoria && nomes.add(n.categoria));
    return ["todas", ...nomes];
  }, [categorias.data, lista]);

  const termo = busca.trim().toLowerCase();
  const filtrando = termo !== "" || editoria !== "todas";

  const resultados = filtrando
    ? lista.filter((n) => {
        const bateBusca = !termo || (n.titulo + " " + n.resumo).toLowerCase().includes(termo);
        const bateEditoria = editoria === "todas" || n.categoria === editoria;
        return bateBusca && bateEditoria;
      })
    : [];

  const destaques = lista.slice(0, 6);
  const ultimas = lista.slice(6, 12);
  const restantes = lista.slice(12);

  const escolher = (cat) => {
    setEditoria(cat);
    setLimite(POR_PAGINA);
  };

  const limpar = () => {
    setBusca("");
    setEditoria("todas");
  };

  const carregado = !noticias.loading && !noticias.error;

  return (
    <div className="tfm-nw">
      <section className="tfm-page-hero">
        <div className="tfm-page-hero-inner">
          <span className="tfm-page-hero-eyebrow">Bauru, {hojeExtenso()}</span>
          <h1 className="tfm-page-hero-title">Notícias</h1>
          <p className="tfm-page-hero-lead">
            O que acontece em Bauru e região, e o que toca no mundo sertanejo.
          </p>
        </div>
      </section>

      {/* ============================ FILTROS ============================ */}

      <div className="tfm-nw-barra">
        <div className="tfm-nw-inner tfm-nw-barra-inner">
          <div className="tfm-nw-editorias" role="toolbar" aria-label="Editorias">
            {editorias.map((cat) => (
              <button
                key={cat}
                type="button"
                className="tfm-chip"
                aria-pressed={editoria === cat}
                onClick={() => escolher(cat)}
              >
                {cat === "todas" ? "Todas" : cat}
              </button>
            ))}
          </div>

          <label className="tfm-nw-busca">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.2-3.2" />
            </svg>
            <input
              type="search"
              placeholder="Buscar notícias"
              aria-label="Buscar notícias"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setLimite(POR_PAGINA);
              }}
            />
          </label>
        </div>
      </div>

      {/* ========================= CARGA E ERRO ========================= */}

      {!carregado || lista.length === 0 ? (
        <section className="tfm-nw-secao">
          <div className="tfm-nw-inner">
            {noticias.loading && <Loading light label="Carregando notícias…" />}
            {!noticias.loading && noticias.error && (
              <ErrorMessage light message={noticias.error} onRetry={noticias.refetch} />
            )}
            {carregado && lista.length === 0 && (
              <ErrorMessage light message="Nenhuma notícia publicada no momento." />
            )}
          </div>
        </section>
      ) : null}

      {/* ===================== BUSCA / FILTRO ATIVO ===================== */}

      {carregado && lista.length > 0 && filtrando && (
        <section className="tfm-nw-secao tfm-nw-secao--topo">
          <div className="tfm-nw-inner">
            <div className="tfm-section-header">
              <div>
                <span className="tfm-eyebrow">
                  <span className="tfm-num">{resultados.length}</span>{" "}
                  {resultados.length === 1 ? "matéria" : "matérias"}
                  {termo && <> para “{busca.trim()}”</>}
                </span>
                <h2 className="tfm-section-title">
                  {editoria !== "todas" ? editoria : "Resultados"}
                </h2>
              </div>
              <button type="button" className="tfm-btn tfm-btn--sm" onClick={limpar}>
                Limpar filtros
              </button>
            </div>

            {resultados.length === 0 ? (
              <p className="tfm-nw-vazio">
                Nenhuma notícia encontrada. Tente outra palavra ou outra editoria.
              </p>
            ) : (
              <Grade itens={resultados} />
            )}
          </div>
        </section>
      )}

      {/* ======================== MODO EDITORIAL ======================== */}

      {carregado && lista.length > 0 && !filtrando && (
        <>
          <section className="tfm-nw-secao tfm-nw-secao--topo" aria-label="Destaques">
            <div className="tfm-nw-inner">
              <Destaques itens={destaques} />
            </div>
          </section>

          {ultimas.length > 0 && (
            <section className="tfm-nw-secao tfm-nw-secao--cinza" aria-labelledby="tfm-nw-ultimas">
              <div className="tfm-nw-inner">
                <div className="tfm-section-header tfm-nw-ultimas-header">
                  <div>
                    <span className="tfm-eyebrow">Em ordem de publicação</span>
                    <h2 id="tfm-nw-ultimas" className="tfm-section-title">Últimas</h2>
                  </div>
                </div>

                <Reveal as="ol" className="tfm-nw-linha-tempo">
                  {ultimas.map((item, i) => (
                    <li key={item.id}>
                      <Link
                        to={"/noticias/" + item.id}
                        className={`tfm-nw-tl-item ${i === 0 ? "is-recente" : ""}`.trim()}
                      >
                        <span className="tfm-nw-tl-hora">
                          <span className="tfm-nw-tl-hora-principal tfm-num">{item.hora || item.dia}</span>
                          {item.hora && <span className="tfm-nw-tl-hora-dia tfm-num">{item.dia}</span>}
                        </span>
                        <span className="tfm-nw-tl-trilho" aria-hidden="true">
                          <span className="tfm-nw-tl-ponto" />
                        </span>
                        <div className="tfm-nw-tl-corpo">
                          <span className="tfm-tag">{item.categoria}</span>
                          <h3 className="tfm-nw-tl-titulo">{item.titulo}</h3>
                          {item.resumo && (
                            <p className="tfm-nw-tl-resumo tfm-clamp-1">{item.resumo}</p>
                          )}
                        </div>
                      </Link>
                    </li>
                  ))}
                </Reveal>
              </div>
            </section>
          )}

          {restantes.length > 0 && (
            <section className="tfm-nw-secao" aria-labelledby="tfm-nw-mais">
              <div className="tfm-nw-inner">
                <div className="tfm-section-header">
                  <div>
                    <span className="tfm-eyebrow">Arquivo</span>
                    <h2 id="tfm-nw-mais" className="tfm-section-title">Mais notícias</h2>
                  </div>
                </div>

                <Grade itens={restantes.slice(0, limite)} />

                {restantes.length > limite && (
                  <div className="tfm-nw-carregar">
                    <button
                      type="button"
                      className="tfm-btn"
                      onClick={() => setLimite((l) => l + POR_PAGINA)}
                    >
                      Carregar mais
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
