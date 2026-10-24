import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApiResource } from "../../hooks/useApiResource";
import {
  pick,
  pickImagem,
  formatDate,
  nomeCategoria,
  mapaCategorias,
} from "../../utils/format";
import Img from "../../components/Img/Img";
import Reveal from "../../components/Reveal/Reveal";
import Colunistas from "../../components/Colunistas/Colunistas";
import { COLUNISTAS_ESTATICOS } from "../../data/colunistas";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Noticias.css";

/* ==========================================================================
   Utilitários da página
   ========================================================================== */

/*
 * Colunistas ainda não existem na API: por enquanto vêm da lista estática em
 * src/data/colunistas.js. Quando a rota GET /colunistas/publicos for
 * publicada, esta linha passa a usar useApiResource("colunistas").
 */
const COLUNISTAS = COLUNISTAS_ESTATICOS;

const normaliza = (s) => String(s || "").trim().toLowerCase();

// Timestamp para ordenar. Data pura ("2026-08-12") é lida como data local,
// pelo mesmo motivo do formatDate: em UTC ela voltaria um dia.
function carimbo(raw) {
  if (!raw) return 0;
  const soData = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = soData
    ? new Date(Number(soData[1]), Number(soData[2]) - 1, Number(soData[3]))
    : new Date(raw);
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}

// "12.08" — formato curto da lista de últimas.
function dataCurta(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return (
    String(d.getDate()).padStart(2, "0") +
    "." +
    String(d.getMonth() + 1).padStart(2, "0")
  );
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

const Seta = () => (
  <svg width="22" height="10" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 5h19M16 1l4 4-4 4" />
  </svg>
);

/* ==========================================================================
   Matéria — um componente, vários formatos do mosaico
   ==========================================================================
   lead          manchete principal, foto grande
   imagem        foto em cima, título embaixo
   mini          foto pequena, título curto (coluna lateral)
   escuro        bloco grafite recortado, foto + título
   mini-escuro   bloco grafite pequeno
   texto         bloco grafite só com texto e resumo
   destaque      bloco grafite horizontal: texto à esquerda, foto à direita
   ========================================================================== */

function Materia({ item, tipo = "imagem", resumo = false }) {
  const escuro =
    tipo === "escuro" ||
    tipo === "mini-escuro" ||
    tipo === "texto" ||
    tipo === "destaque";

  return (
    <Link
      to={"/noticias/" + item.id}
      className={`tfm-nw-materia tfm-nw-materia--${tipo} ${escuro ? "is-escuro" : ""}`}>
      {tipo !== "texto" && (
        <Img src={item.imagem} alt={item.titulo} className="tfm-nw-materia-img" />
      )}

      <div className="tfm-nw-materia-corpo">
        <div className="tfm-nw-materia-meta">
          {item.categoria && <span className="tfm-nw-tag">{item.categoria}</span>}
          {item.data && tipo !== "mini" && tipo !== "mini-escuro" && (
            <span className="tfm-nw-materia-data tfm-num">{item.data}</span>
          )}
        </div>

        <h3 className="tfm-nw-materia-titulo">{item.titulo}</h3>

        {resumo && item.resumo && (
          <p className="tfm-nw-materia-resumo">{item.resumo}</p>
        )}
      </div>
    </Link>
  );
}

/* ==========================================================================
   Mosaico de destaques
   ==========================================================================
   Três colunas de alturas livres, em vez de uma grade com áreas fixas: com
   menos de oito notícias a grade de áreas deixaria buracos, enquanto colunas
   em flex só ficam mais curtas.
   ========================================================================== */

function Mosaico({ itens }) {
  const [lead, a, b, c, d, s1, s2, s3] = itens;

  return (
    <div className="tfm-nw-mosaico">
      <div className="tfm-nw-mosaico-col tfm-nw-mosaico-col--principal">
        {lead && <Materia item={lead} tipo="lead" />}
        {(c || d) && (
          <div className="tfm-nw-mosaico-par">
            {c && <Materia item={c} tipo="escuro" />}
            {d && <Materia item={d} tipo="texto" resumo />}
          </div>
        )}
      </div>

      {(a || b) && (
        <div className="tfm-nw-mosaico-col">
          {a && <Materia item={a} tipo="escuro" />}
          {b && <Materia item={b} tipo="imagem" />}
        </div>
      )}

      {(s1 || s2 || s3) && (
        <div className="tfm-nw-mosaico-col tfm-nw-mosaico-col--lateral">
          {s1 && <Materia item={s1} tipo="mini" />}
          {s2 && <Materia item={s2} tipo="mini" />}
          {s3 && <Materia item={s3} tipo="mini-escuro" />}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   Página
   ========================================================================== */

const POR_PAGINA = 9;

export default function Noticias() {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todas");
  const [limite, setLimite] = useState(POR_PAGINA);

  const catMap = useMemo(
    () => mapaCategorias(categorias.data),
    [categorias.data]
  );

  // Ordenadas da mais recente para a mais antiga. A API já tende a devolver
  // assim, mas a ordem da página não deve depender disso.
  const mappedNews = useMemo(
    () =>
      (noticias.data || [])
        .map((n) => {
          const raw = pick(n, ["dataPublicacao", "createdAt", "data"], "");
          return {
            id: pick(n, ["id", "_id"]),
            titulo: pick(n, ["titulo", "nome"], "Sem título"),
            resumo: pick(n, ["resumo", "descricaoCurta", "subtitulo"], ""),
            categoria: nomeCategoria(n, catMap),
            imagem: pickImagem(n),
            data: formatDate(raw),
            ts: carimbo(raw),
          };
        })
        .sort((a, b) => b.ts - a.ts),
    [noticias.data, catMap]
  );

  // Categorias que pertencem a colunistas. Essas matérias têm vitrine própria
  // e saem do fluxo geral — coluna de opinião não vira manchete.
  const categoriasDeColuna = useMemo(
    () => new Set(COLUNISTAS.map((c) => normaliza(c.categoria)).filter(Boolean)),
    []
  );

  const feed = useMemo(
    () => mappedNews.filter((n) => !categoriasDeColuna.has(normaliza(n.categoria))),
    [mappedNews, categoriasDeColuna]
  );

  // Filtros: nomes vindos de GET /categorias mais as que aparecem nas
  // notícias, sem as categorias de coluna.
  const categoryFilters = useMemo(() => {
    const nomes = new Set();
    (categorias.data || []).forEach((c) => {
      const nome = pick(c, ["nome", "titulo"], "");
      if (nome && !categoriasDeColuna.has(normaliza(nome))) nomes.add(nome);
    });
    feed.forEach((n) => n.categoria && nomes.add(n.categoria));
    return ["todas", ...Array.from(nomes)];
  }, [categorias.data, feed, categoriasDeColuna]);

  const termo = search.trim().toLowerCase();
  const filtrando = termo !== "" || category !== "todas";

  const resultados = filtrando
    ? feed.filter((n) => {
        const bateBusca =
          !termo || (n.titulo + " " + n.resumo).toLowerCase().includes(termo);
        const bateCat = category === "todas" || n.categoria === category;
        return bateBusca && bateCat;
      })
    : [];

  // Distribuição do modo editorial.
  const mosaico = feed.slice(0, 8);
  const ultimas = feed.slice(8, 14);
  const restantes = feed.slice(14);

  // Até duas editorias com pelo menos três matérias, das mais cheias para as
  // mais vazias. Repetir uma manchete do mosaico aqui é esperado — é como
  // portal faz: a mesma matéria aparece na capa e na página da editoria.
  const editorias = useMemo(() => {
    const grupos = new Map();
    feed.forEach((n) => {
      if (!n.categoria) return;
      if (!grupos.has(n.categoria)) grupos.set(n.categoria, []);
      grupos.get(n.categoria).push(n);
    });
    return Array.from(grupos.entries())
      .filter(([, itens]) => itens.length >= 3)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 2);
  }, [feed]);

  const escolherCategoria = (cat) => {
    setCategory(cat);
    setLimite(POR_PAGINA);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const limpar = () => {
    setSearch("");
    setCategory("todas");
  };

  const carregado = !noticias.loading && !noticias.error;

  return (
    <div className="tfm-nw">
      {/* ==========================================================
          CABEÇALHO
      ========================================================== */}

      <header className="tfm-nw-masthead">
        <div className="tfm-nw-inner">
          <p className="tfm-nw-masthead-data">
            <span>Bauru, {hojeExtenso()}</span>
            <span className="tfm-nw-masthead-freq tfm-num">101,3 MHz</span>
          </p>

          <h1 className="tfm-nw-masthead-titulo">Notícias</h1>

          <div className="tfm-nw-barra">
            <nav className="tfm-nw-editorias-nav" aria-label="Editorias">
              {categoryFilters.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => escolherCategoria(cat)}
                  aria-pressed={category === cat}
                  className={`tfm-nw-editoria-btn ${category === cat ? "active" : ""}`}>
                  {cat === "todas" ? "Todas" : cat}
                </button>
              ))}
            </nav>

            <div className="tfm-nw-busca">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.2-3.2" />
              </svg>
              <input
                type="search"
                placeholder="Buscar"
                aria-label="Buscar notícias"
                value={search}
                onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </div>
      </header>

      <div className="tfm-nw-inner tfm-nw-conteudo">
        {noticias.loading && <Loading light label="Carregando notícias…" />}

        {!noticias.loading && noticias.error && (
          <ErrorMessage light message={noticias.error} onRetry={noticias.refetch} />
        )}

        {carregado && feed.length === 0 && (
          <ErrorMessage light message="Nenhuma notícia publicada no momento." />
        )}

        {/* ==========================================================
            MODO BUSCA / FILTRO
            Com filtro ativo o mosaico perde o sentido — uma manchete
            gigante para três resultados. Vira grade simples.
        ========================================================== */}

        {carregado && filtrando && (
          <section className="tfm-nw-secao">
            <div className="tfm-nw-cabecalho">
              <div>
                <h2 className="tfm-nw-h2">
                  {category !== "todas" ? category : "Resultados"}
                </h2>
                <p className="tfm-nw-cabecalho-apoio">
                  <span className="tfm-num">{resultados.length}</span>{" "}
                  {resultados.length === 1 ? "matéria" : "matérias"}
                  {termo && <> para “{search.trim()}”</>}
                </p>
              </div>
              <button type="button" className="tfm-nw-botao" onClick={limpar}>
                Limpar filtros
              </button>
            </div>

            {resultados.length === 0 ? (
              <ErrorMessage light message="Nenhuma notícia encontrada." />
            ) : (
              <div className="tfm-nw-grade">
                {resultados.map((item, i) => (
                  <Reveal key={item.id} delay={Math.min(i, 5) * 50}>
                    <Materia item={item} tipo="imagem" resumo />
                  </Reveal>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==========================================================
            MODO EDITORIAL
        ========================================================== */}

        {carregado && !filtrando && feed.length > 0 && (
          <>
            <Reveal as="section" className="tfm-nw-secao tfm-nw-secao--mosaico">
              <Mosaico itens={mosaico} />
            </Reveal>

            {COLUNISTAS.length > 0 && (
              <Reveal as="div" className="tfm-nw-secao">
                <Colunistas colunistas={COLUNISTAS} noticias={mappedNews} />
              </Reveal>
            )}

            {ultimas.length > 0 && (
              <Reveal as="section" className="tfm-nw-secao tfm-nw-ultimas">
                <div className="tfm-nw-ultimas-intro">
                  <h2 className="tfm-nw-h2">Últimas</h2>
                  <p className="tfm-nw-cabecalho-apoio">
                    O que acabou de sair da redação, em ordem de publicação.
                  </p>
                </div>

                <ol className="tfm-nw-lista">
                  {ultimas.map((item, i) => (
                    <li key={item.id}>
                      <Link
                        to={"/noticias/" + item.id}
                        className={`tfm-nw-linha ${i === 0 ? "is-destaque" : ""}`}>
                        <span className="tfm-nw-linha-data tfm-num">
                          {dataCurta(item.ts)}
                        </span>
                        <span className="tfm-nw-linha-titulo">{item.titulo}</span>
                        <span className="tfm-nw-linha-seta">
                          <Seta />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {editorias.map(([nome, itens]) => (
              <Reveal as="section" key={nome} className="tfm-nw-secao">
                <div className="tfm-nw-cabecalho">
                  <h2 className="tfm-nw-h2">{nome}</h2>
                  <button
                    type="button"
                    className="tfm-nw-link-seta"
                    onClick={() => escolherCategoria(nome)}>
                    Todas de {nome} <Seta />
                  </button>
                </div>

                <div className="tfm-nw-editoria-grade">
                  {itens[0] && <Materia item={itens[0]} tipo="imagem" />}
                  {itens[1] && <Materia item={itens[1]} tipo="destaque" resumo />}
                  {itens[2] && <Materia item={itens[2]} tipo="imagem" />}
                </div>
              </Reveal>
            ))}

            {restantes.length > 0 && (
              <section className="tfm-nw-secao">
                <div className="tfm-nw-cabecalho">
                  <h2 className="tfm-nw-h2">Mais notícias</h2>
                </div>

                <div className="tfm-nw-grade">
                  {restantes.slice(0, limite).map((item, i) => (
                    <Reveal key={item.id} delay={Math.min(i % POR_PAGINA, 5) * 50}>
                      <Materia item={item} tipo="imagem" resumo />
                    </Reveal>
                  ))}
                </div>

                {restantes.length > limite && (
                  <div className="tfm-nw-carregar">
                    <button
                      type="button"
                      className="tfm-nw-botao"
                      onClick={() => setLimite((l) => l + POR_PAGINA)}>
                      Carregar mais
                    </button>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}