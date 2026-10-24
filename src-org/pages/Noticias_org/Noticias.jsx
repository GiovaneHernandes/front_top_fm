import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem, formatDate, nomeCategoria, mapaCategorias } from "../../utils/format";
import Img from "../../components/Img/Img";
import Reveal from "../../components/Reveal/Reveal";
import Colunistas from "../../components/Colunistas/Colunistas";
import { COLUNISTAS_ESTATICOS } from "../../data/colunistas";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Noticias.css";

/*
 * Colunistas ainda não existem na API: por enquanto vêm da lista estática em
 * src/data/colunistas.js. Quando a rota GET /colunistas/publicos existir,
 * esta linha passa a usar useApiResource("colunistas").
 */
const COLUNISTAS = COLUNISTAS_ESTATICOS;

const POR_PAGINA = 9;
const TEMPO_DESTAQUE = 7; // segundos de cada manchete no destaque rotativo

/* ==========================================================================
   Utilitários
   ========================================================================== */

const normaliza = (s) => String(s || "").trim().toLowerCase();

const reduzMovimento = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Data pura ("2026-08-12") é lida como data local: em UTC ela voltaria um dia.
function lerData(raw) {
  if (!raw) return { ts: 0, temHora: false };
  const soData = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (soData) {
    const d = new Date(Number(soData[1]), Number(soData[2]) - 1, Number(soData[3]));
    return { ts: Number.isNaN(d.getTime()) ? 0 : d.getTime(), temHora: false };
  }
  const d = new Date(raw);
  return { ts: Number.isNaN(d.getTime()) ? 0 : d.getTime(), temHora: true };
}

// "Há 2 h", "Hoje", "Ontem", "Há 3 dias". Acima de uma semana, a data cheia.
function quando(item) {
  if (!item || !item.ts) return "";
  const agora = Date.now();

  if (item.temHora) {
    const horas = Math.floor((agora - item.ts) / 3600000);
    if (horas < 1) return "Agora há pouco";
    if (horas < 24) return "Há " + horas + " h";
  }

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dia = new Date(item.ts);
  dia.setHours(0, 0, 0, 0);
  const dias = Math.round((hoje.getTime() - dia.getTime()) / 86400000);

  if (dias <= 0) return "Hoje";
  if (dias === 1) return "Ontem";
  if (dias < 7) return "Há " + dias + " dias";
  return item.data;
}

function hojeExtenso() {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  });
}

function Seta() {
  return (
    <svg width="20" height="10" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M1 5h19M16 1l4 4-4 4" />
    </svg>
  );
}

/* ==========================================================================
   Cartão de matéria
   ========================================================================== */

function Cartao({ item, escuro = false, resumo = false }) {
  const link = "/noticias/" + item.id;
  const classe = "tfm-nw-cartao" + (escuro ? " is-escuro" : "");

  return (
    <Link to={link} className={classe}>
      <Img src={item.imagem} alt={item.titulo} className="tfm-nw-cartao-img" />
      <div className="tfm-nw-cartao-corpo">
        <div className="tfm-nw-meta">
          {item.categoria ? <span className="tfm-nw-tag">{item.categoria}</span> : null}
          <span className="tfm-nw-quando">{quando(item)}</span>
        </div>
        <h3 className="tfm-nw-cartao-titulo">{item.titulo}</h3>
        {resumo && item.resumo ? <p className="tfm-nw-cartao-resumo">{item.resumo}</p> : null}
      </div>
    </Link>
  );
}

/* ==========================================================================
   Letreiro — faixa de últimas rolando
   ==========================================================================
   A lista é renderizada duas vezes e o trilho anda metade da própria largura:
   quando a primeira cópia sai, a segunda já ocupa o lugar e o laço fecha sem
   salto. A segunda cópia é invisível para leitores de tela.
   ========================================================================== */

function Letreiro({ itens }) {
  if (!itens.length) return null;
  const duracao = { "--tfm-nw-duracao": itens.length * 6 + "s" };

  const lista = (copia) =>
    itens.map((item) => {
      const link = "/noticias/" + item.id;
      const chave = copia + "-" + item.id;
      return (
        <Link key={chave} to={link} className="tfm-nw-letreiro-item" tabIndex={copia === "b" ? -1 : undefined}>
          <span className="tfm-nw-letreiro-hora">{quando(item)}</span>
          {item.titulo}
        </Link>
      );
    });

  return (
    <div className="tfm-nw-letreiro" aria-label="Últimas notícias">
      <span className="tfm-nw-letreiro-rotulo">
        <span className="tfm-nw-pulso" aria-hidden="true" />
        Agora
      </span>
      <div className="tfm-nw-letreiro-janela">
        <div className="tfm-nw-letreiro-trilho" style={duracao}>
          <div className="tfm-nw-letreiro-grupo">{lista("a")}</div>
          <div className="tfm-nw-letreiro-grupo" aria-hidden="true">{lista("b")}</div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Destaque rotativo
   ==========================================================================
   Quem troca a manchete é o fim da animação da barra de progresso, e não um
   setInterval: assim, pausar (mouse em cima ou botão de pausa) congela barra
   e contagem juntas, sem as duas saírem de sincronia.

   Com "reduzir movimento" ligado no sistema, não há rotação automática — a
   lista ao lado continua funcionando no clique.
   ========================================================================== */

function DestaqueRotativo({ itens }) {
  const [ativo, setAtivo] = useState(0);
  const [sobre, setSobre] = useState(false);
  const [parado, setParado] = useState(false);
  const [automatico, setAutomatico] = useState(true);

  useEffect(() => {
    setAutomatico(!reduzMovimento());
  }, []);

  useEffect(() => {
    if (ativo >= itens.length) setAtivo(0);
  }, [itens.length, ativo]);

  if (!itens.length) return null;

  const atual = itens[ativo] || itens[0];
  const proximo = () => setAtivo((i) => (i + 1) % itens.length);
  const linkAtual = "/noticias/" + atual.id;
  const tempo = { "--tfm-nw-tempo": TEMPO_DESTAQUE + "s" };
  const pausado = sobre || parado;
  const classeRaiz = "tfm-nw-destaque" + (pausado ? " is-pausado" : "");
  const rotuloPausa = parado ? "Retomar rotação dos destaques" : "Pausar rotação dos destaques";

  return (
    <div className={classeRaiz} style={tempo} onMouseEnter={() => setSobre(true)} onMouseLeave={() => setSobre(false)}>
      <Link to={linkAtual} className="tfm-nw-destaque-principal">
        <div className="tfm-nw-destaque-fotos" aria-hidden="true">
          {itens.map((item, i) => (
            <Img key={item.id} src={item.imagem} alt="" className={i === ativo ? "tfm-nw-destaque-foto is-ativa" : "tfm-nw-destaque-foto"} />
          ))}
        </div>
        <span className="tfm-nw-destaque-veu" aria-hidden="true" />
        <div key={atual.id} className="tfm-nw-destaque-texto">
          <div className="tfm-nw-meta">
            {atual.categoria ? <span className="tfm-nw-tag">{atual.categoria}</span> : null}
            <span className="tfm-nw-quando">{quando(atual)}</span>
          </div>
          <h2 className="tfm-nw-destaque-titulo">{atual.titulo}</h2>
          {atual.resumo ? <p className="tfm-nw-destaque-resumo">{atual.resumo}</p> : null}
          <span className="tfm-nw-destaque-ler">Ler matéria <Seta /></span>
        </div>
      </Link>

      <div className="tfm-nw-destaque-lado">
        <div className="tfm-nw-destaque-controle">
          <span className="tfm-nw-destaque-rotulo">Destaques</span>
          {automatico ? (
            <button type="button" className="tfm-nw-pausa" onClick={() => setParado((v) => !v)} aria-label={rotuloPausa} aria-pressed={parado}>
              {parado ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" /><rect x="14" y="4" width="5" height="16" /></svg>
              )}
            </button>
          ) : null}
        </div>

        <ol className="tfm-nw-destaque-lista">
          {itens.map((item, i) => {
            const eAtivo = i === ativo;
            const numero = String(i + 1).padStart(2, "0");
            return (
              <li key={item.id}>
                <button type="button" className={eAtivo ? "tfm-nw-destaque-item is-ativo" : "tfm-nw-destaque-item"} aria-current={eAtivo ? "true" : undefined} onClick={() => setAtivo(i)}>
                  <span className="tfm-nw-destaque-num">{numero}</span>
                  <span className="tfm-nw-destaque-item-corpo">
                    <span className="tfm-nw-destaque-item-cat">{item.categoria}</span>
                    <span className="tfm-nw-destaque-item-titulo">{item.titulo}</span>
                  </span>
                  {eAtivo && automatico ? <span key={"p" + ativo} className="tfm-nw-progresso" onAnimationEnd={proximo} aria-hidden="true" /> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/* ==========================================================================
   Editorias em abas
   ========================================================================== */

function Editorias({ grupos, onVerTodas }) {
  const [aba, setAba] = useState(0);
  if (!grupos.length) return null;

  const atual = grupos[Math.min(aba, grupos.length - 1)];
  const [nome, itens] = atual;
  const [principal, ...outros] = itens;
  const linkPrincipal = "/noticias/" + principal.id;

  return (
    <section className="tfm-nw-secao">
      <div className="tfm-nw-cabecalho">
        <h2 className="tfm-nw-h2">Por editoria</h2>
        <div className="tfm-nw-abas" role="tablist" aria-label="Editorias">
          {grupos.map(([n], i) => (
            <button key={n} type="button" role="tab" aria-selected={i === aba} className={i === aba ? "tfm-nw-aba is-ativa" : "tfm-nw-aba"} onClick={() => setAba(i)}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <div key={nome} className="tfm-nw-editoria" role="tabpanel">
        <Link to={linkPrincipal} className="tfm-nw-editoria-principal">
          <Img src={principal.imagem} alt={principal.titulo} className="tfm-nw-editoria-img" />
          <div className="tfm-nw-editoria-texto">
            <div className="tfm-nw-meta">
              <span className="tfm-nw-tag">{nome}</span>
              <span className="tfm-nw-quando">{quando(principal)}</span>
            </div>
            <h3 className="tfm-nw-editoria-titulo">{principal.titulo}</h3>
            {principal.resumo ? <p className="tfm-nw-editoria-resumo">{principal.resumo}</p> : null}
          </div>
        </Link>

        <div className="tfm-nw-editoria-lista">
          {outros.slice(0, 3).map((item) => (
            <Cartao key={item.id} item={item} />
          ))}
        </div>
      </div>

      <button type="button" className="tfm-nw-link-seta" onClick={() => onVerTodas(nome)}>
        Todas de {nome} <Seta />
      </button>
    </section>
  );
}

/* ==========================================================================
   Página
   ========================================================================== */

export default function Noticias() {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todas");
  const [limite, setLimite] = useState(POR_PAGINA);

  const catMap = useMemo(() => mapaCategorias(categorias.data), [categorias.data]);

  const mappedNews = useMemo(
    () =>
      (noticias.data || [])
        .map((n) => {
          const raw = pick(n, ["dataPublicacao", "createdAt", "data"], "");
          const { ts, temHora } = lerData(raw);
          return {
            id: pick(n, ["id", "_id"]),
            titulo: pick(n, ["titulo", "nome"], "Sem título"),
            resumo: pick(n, ["resumo", "descricaoCurta", "subtitulo"], ""),
            categoria: nomeCategoria(n, catMap),
            imagem: pickImagem(n),
            data: formatDate(raw),
            ts,
            temHora,
          };
        })
        .sort((a, b) => b.ts - a.ts),
    [noticias.data, catMap]
  );

  // Colunas têm vitrine própria e saem do fluxo geral.
  const categoriasDeColuna = useMemo(
    () => new Set(COLUNISTAS.map((c) => normaliza(c.categoria)).filter(Boolean)),
    []
  );

  const feed = useMemo(
    () => mappedNews.filter((n) => !categoriasDeColuna.has(normaliza(n.categoria))),
    [mappedNews, categoriasDeColuna]
  );

  const categoryFilters = useMemo(() => {
    const nomes = new Set();
    (categorias.data || []).forEach((c) => {
      const nome = pick(c, ["nome", "titulo"], "");
      if (nome && !categoriasDeColuna.has(normaliza(nome))) nomes.add(nome);
    });
    feed.forEach((n) => n.categoria && nomes.add(n.categoria));
    return ["todas", ...Array.from(nomes)];
  }, [categorias.data, feed, categoriasDeColuna]);

  // Editorias com pelo menos duas matérias, até cinco abas.
  const grupos = useMemo(() => {
    const mapa = new Map();
    feed.forEach((n) => {
      if (!n.categoria) return;
      if (!mapa.has(n.categoria)) mapa.set(n.categoria, []);
      mapa.get(n.categoria).push(n);
    });
    return Array.from(mapa.entries())
      .filter(([, itens]) => itens.length >= 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 5);
  }, [feed]);

  const termo = search.trim().toLowerCase();
  const filtrando = termo !== "" || category !== "todas";

  const resultados = filtrando
    ? feed.filter((n) => {
        const bateBusca = !termo || (n.titulo + " " + n.resumo).toLowerCase().includes(termo);
        const bateCat = category === "todas" || n.categoria === category;
        return bateBusca && bateCat;
      })
    : [];

  const destaques = feed.slice(0, 5);
  const segunda = feed.slice(5, 9);
  const restantes = feed.slice(9);
  const letreiro = feed.slice(0, 10);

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
  const atualizado = feed.length ? quando(feed[0]) : "";

  return (
    <div className="tfm-nw">
      {/* ================= Cabeçalho ================= */}

      <header className="tfm-nw-masthead">
        <div className="tfm-nw-inner">
          <div className="tfm-nw-masthead-topo">
            <div>
              <span className="tfm-nw-eyebrow">Portal Top FM · {hojeExtenso()}</span>
              <h1 className="tfm-nw-titulo">Notícias</h1>
            </div>
            {carregado && feed.length > 0 ? (
              <p className="tfm-nw-contador">
                <span className="tfm-nw-contador-num tfm-num">{feed.length}</span>
                <span>matérias no ar<br />atualizado: {atualizado.toLowerCase()}</span>
              </p>
            ) : null}
          </div>

          <div className="tfm-nw-barra">
            <nav className="tfm-nw-editorias-nav" aria-label="Filtrar por editoria">
              {categoryFilters.map((cat) => (
                <button key={cat} type="button" onClick={() => escolherCategoria(cat)} aria-pressed={category === cat} className={category === cat ? "tfm-nw-filtro is-ativo" : "tfm-nw-filtro"}>
                  {cat === "todas" ? "Todas" : cat}
                </button>
              ))}
            </nav>

            <div className="tfm-nw-busca">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.2-3.2" />
              </svg>
              <input type="search" placeholder="Buscar notícias" aria-label="Buscar notícias" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </div>
      </header>

      <div className="tfm-nw-inner tfm-nw-conteudo">
        {noticias.loading ? <Loading light label="Carregando notícias…" /> : null}

        {!noticias.loading && noticias.error ? <ErrorMessage light message={noticias.error} onRetry={noticias.refetch} /> : null}

        {carregado && feed.length === 0 ? <ErrorMessage light message="Nenhuma notícia publicada no momento." /> : null}

        {/* ================= Busca / filtro ================= */}

        {carregado && filtrando ? (
          <section className="tfm-nw-secao">
            <div className="tfm-nw-cabecalho">
              <div>
                <h2 className="tfm-nw-h2">{category !== "todas" ? category : "Resultados"}</h2>
                <p className="tfm-nw-apoio">
                  <span className="tfm-num">{resultados.length}</span> {resultados.length === 1 ? "matéria" : "matérias"}
                  {termo ? " para “" + search.trim() + "”" : ""}
                </p>
              </div>
              <button type="button" className="tfm-nw-botao" onClick={limpar}>Limpar filtros</button>
            </div>

            {resultados.length === 0 ? (
              <ErrorMessage light message="Nenhuma notícia encontrada." />
            ) : (
              <div className="tfm-nw-grade">
                {resultados.map((item, i) => (
                  <Reveal key={item.id} delay={Math.min(i, 5) * 50}>
                    <Cartao item={item} resumo />
                  </Reveal>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* ================= Modo editorial ================= */}

        {carregado && !filtrando && feed.length > 0 ? (
          <>
            <Letreiro itens={letreiro} />

            <section className="tfm-nw-secao tfm-nw-secao--topo">
              <DestaqueRotativo itens={destaques} />
            </section>

            {segunda.length > 0 ? (
              <Reveal as="section" className="tfm-nw-secao tfm-nw-segunda">
                {segunda.map((item, i) => (
                  <Cartao key={item.id} item={item} escuro={i === 1} />
                ))}
              </Reveal>
            ) : null}

            {COLUNISTAS.length > 0 ? (
              <Reveal as="div" className="tfm-nw-secao">
                <Colunistas colunistas={COLUNISTAS} noticias={mappedNews} />
              </Reveal>
            ) : null}

            {grupos.length > 0 ? (
              <Reveal as="div">
                <Editorias grupos={grupos} onVerTodas={escolherCategoria} />
              </Reveal>
            ) : null}

            {restantes.length > 0 ? (
              <section className="tfm-nw-secao">
                <div className="tfm-nw-cabecalho">
                  <h2 className="tfm-nw-h2">Mais notícias</h2>
                </div>

                <div className="tfm-nw-grade">
                  {restantes.slice(0, limite).map((item, i) => (
                    <Reveal key={item.id} delay={Math.min(i % POR_PAGINA, 5) * 50}>
                      <Cartao item={item} resumo />
                    </Reveal>
                  ))}
                </div>

                {restantes.length > limite ? (
                  <div className="tfm-nw-carregar">
                    <button type="button" className="tfm-nw-botao" onClick={() => setLimite((l) => l + POR_PAGINA)}>Carregar mais</button>
                  </div>
                ) : null}
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}