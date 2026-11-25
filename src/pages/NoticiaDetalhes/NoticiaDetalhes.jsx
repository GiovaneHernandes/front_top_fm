import { useMemo, useState } from "react";
import {
  useParams,
  useLocation,
  Link,
  Navigate,
} from "react-router-dom";
import { useApiResource } from "../../hooks/useApiResource";
import {
  pick,
  pickImagem,
  formatDate,
  nomeCategoria,
  mapaCategorias,
} from "../../utils/format";
import Img from "../../components/Img/Img";
import NewsCard from "../../components/NewsCard/NewsCard";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./NoticiaDetalhes.css";
import DOMPurify from "dompurify";

function idDoYoutube(valor) {
  if (!valor) return "";

  try {
    const url = new URL(valor.startsWith("//") ? "https:" + valor : valor);
    if (!["http:", "https:"].includes(url.protocol)) return "";

    const host = url.hostname.replace(/^www\./, "");
    let id = "";

    if (host === "youtu.be") {
      id = url.pathname.slice(1);
    } else if (
      ["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)
    ) {
      id = url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1];
    }

    return /^[\w-]{11}$/.test(id || "") ? id : "";
  } catch {
    return "";
  }
}

function prepararTextoMateria(valor) {
  const original = typeof valor === "string" ? valor.trim() : "";
  const modelo = document.createElement("template");

  if (/<[a-z][\w:-]*(?:\s[^<>]*)?\/?>/i.test(original)) {
    modelo.innerHTML = original;
  } else {
    if (!idDoYoutube(original)) return { html: "", texto: original };

    const paragrafo = document.createElement("p");
    paragrafo.textContent = original;
    modelo.content.append(paragrafo);
  }

  // Guarda a posição dos vídeos antes de limpar o HTML do editor.
  for (const embed of modelo.content.querySelectorAll("iframe, oembed")) {
    const endereco = embed.getAttribute("src") || embed.getAttribute("url");
    const id = idDoYoutube(endereco);

    if (!id) {
      embed.remove();
      continue;
    }

    const link = document.createElement("a");
    link.href = `https://youtu.be/${id}`;
    link.textContent = link.href;
    embed.replaceWith(link);
  }

  const fragmento = DOMPurify.sanitize(modelo.innerHTML, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: [
      "div", "p", "br", "strong", "b", "em", "i", "u", "s",
      "h2", "h3", "h4", "ul", "ol", "li", "blockquote",
      "a", "figure", "figcaption", "img",
    ],
    ALLOWED_ATTR: ["href", "src", "alt", "title", "start", "value"],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });

  const recipiente = document.createElement("div");
  recipiente.append(fragmento);

  for (const elemento of recipiente.querySelectorAll("a[href], p, div")) {
    const ehLink = elemento.matches("a");
    if (!ehLink && elemento.children.length > 0) continue;

    const endereco = ehLink
      ? elemento.getAttribute("href")
      : elemento.textContent.trim();

    const id = idDoYoutube(endereco);
    if (!id) continue;

    const player = document.createElement("iframe");
    player.src = `https://www.youtube.com/embed/${id}`;
    player.title = "Vídeo da matéria no YouTube";
    player.className = "tfm-detalhe-youtube";
    player.loading = "lazy";
    player.allowFullscreen = true;
    player.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");

    elemento.replaceWith(player);
  }

  const html = recipiente.innerHTML;

  recipiente
    .querySelectorAll("p, div, br, li, h2, h3, h4, blockquote, figcaption")
    .forEach((elemento) => elemento.after(" "));

  const texto = recipiente.textContent.replace(/\s+/g, " ").trim();
  return { html, texto };
}

export default function NoticiaDetalhes() {
  
  const { id } = useParams();
  const location = useLocation();
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const [copiado, setCopiado] = useState(false);

  const catMap = useMemo(
    () => mapaCategorias(categorias.data),
    [categorias.data]
  );

  // A API não expõe GET de notícia individual, então filtramos a lista pública.
const raw = useMemo(() => {
  const lista = Array.isArray(noticias.data)
    ? noticias.data
    : [];

  return lista.find((noticia) => {
    const mesmoId =
      String(pick(noticia, ["id", "_id"])) === String(id);

    const mesmoSlug =
      typeof noticia.slug === "string" &&
      noticia.slug === id;

    return mesmoId || mesmoSlug;
  });
}, [noticias.data, id]);

const related = useMemo(() => {
  const lista = Array.isArray(noticias.data)
    ? noticias.data
    : [];

  const idAtual = pick(raw, ["id", "_id"], "");

  return lista
    .filter(
      (noticia) =>
        String(pick(noticia, ["id", "_id"])) !==
        String(idAtual)
    )
    .slice(0, 3)
    .map((noticia) => ({
      id: pick(noticia, ["id", "_id"]),
      slug: noticia.slug,
      titulo: pick(noticia, ["titulo", "nome"], ""),
      resumo: pick(
        noticia,
        ["resumo", "descricaoCurta", "subtitulo"],
        ""
      ),
      categoria: nomeCategoria(noticia, catMap),
      imagem: pickImagem(noticia),
      data: formatDate(
        pick(
          noticia,
          ["dataPublicacao", "createdAt", "data"],
          ""
        )
      ),
    }));
}, [noticias.data, raw, catMap]);

  /* ---- Estados de carga e erro ------------------------------------- */

  if (noticias.loading) {
    return (
      <section className="tfm-detalhe-page">
        <div className="tfm-detalhe-inner">
          <Loading label="Carregando notícia…" />
        </div>
      </section>
    );
  }

  if (noticias.error) {
    return (
      <section className="tfm-detalhe-page">
        <div className="tfm-detalhe-inner">
          <Link to="/noticias" className="tfm-detalhe-back">
            ← Voltar para notícias
          </Link>
          <div style={{ marginTop: 24 }}>
            <ErrorMessage
              light
              message={noticias.error}
              onRetry={noticias.refetch}
            />
          </div>
        </div>
      </section>
    );
  }

  if (!raw) {
    return (
      <section className="tfm-detalhe-page">
        <div className="tfm-detalhe-inner">
          <Link to="/noticias" className="tfm-detalhe-back">
            ← Voltar para notícias
          </Link>
          <div style={{ marginTop: 24 }}>
            <ErrorMessage light message="Notícia não encontrada." />
          </div>
        </div>
      </section>
    );
  }

  /* ---- Conteúdo ------------------------------------------------------ */

  if (raw.slug && String(id) !== raw.slug) {
    return (
      <Navigate
        to={{
          pathname: `/noticias/${encodeURIComponent(raw.slug)}`,
          search: location.search,
          hash: location.hash,
        }}
        replace
      />
    );
  }
  const titulo = pick(raw, ["titulo", "nome"], "");
  const categoria = nomeCategoria(raw, catMap);
  const data = formatDate(
    pick(raw, ["dataPublicacao", "createdAt", "data"], "")
  );
  const imagem = pickImagem(raw);

  const resumo = pick(raw, ["resumo", "descricaoCurta", "subtitulo"], "");
  const conteudo = pick(raw, ["conteudo", "texto", "corpo"], resumo);

  const corpo = prepararTextoMateria(conteudo);
  const apoio = prepararTextoMateria(resumo).texto;

  function normalizarEspacos(texto) {
    return texto.replace(/\s+/g, " ").trim();
  }

  const lide =
    normalizarEspacos(apoio) !== normalizarEspacos(corpo.texto)
      ? apoio
      : "";

  const palavras = corpo.texto.trim().split(/\s+/).filter(Boolean).length;
  const minutos = Math.max(1, Math.round(palavras / 200));

  const urlAtual = typeof window !== "undefined" ? window.location.href : "";
  const shareWhatsapp = `https://wa.me/?text=${encodeURIComponent(
    titulo + " " + urlAtual
  )}`;
  const shareFacebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    urlAtual
  )}`;

  const botaoCopiar = `tfm-detalhe-share-btn ${copiado ? "is-copiado" : ""}`;

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(urlAtual);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      // Navegador sem permissão de área de transferência: o botão não faz
      // nada e os outros dois continuam disponíveis.
    }
  }

  return (
    <article className="tfm-detalhe">
      {/* ==========================================================
          MATÉRIA
          Cabeçalho na própria página, sem tarja escura: título,
          etiqueta e dados na mesma coluna do texto.
      ========================================================== */}

      <div className="tfm-detalhe-page">
        <div className="tfm-detalhe-inner">
          <Link to="/noticias" className="tfm-detalhe-back">
            ← Voltar para notícias
          </Link>

          {categoria && <span className="tfm-detalhe-tag">{categoria}</span>}

          <h1 className="tfm-detalhe-title">{titulo}</h1>

          <div className="tfm-detalhe-meta">
            {data && <span className="tfm-num">{data}</span>}
            <span className="tfm-detalhe-meta-sep" aria-hidden="true" />
            <span>{minutos} min de leitura</span>
            <span className="tfm-detalhe-meta-sep" aria-hidden="true" />
            <span>Top FM Bauru</span>
          </div>

          <Img src={imagem} alt={titulo} className="tfm-detalhe-img" />

          {lide && <p className="tfm-detalhe-lide">{lide}</p>}

          {corpo.html ? (
            <div
              className="tfm-detalhe-conteudo tfm-detalhe-html"
              dangerouslySetInnerHTML={{ __html: corpo.html }}
            />
          ) : (
            <div className="tfm-detalhe-conteudo">{corpo.texto}</div>
          )}

          <div className="tfm-detalhe-share">
            <span className="tfm-detalhe-share-label">Compartilhar</span>

            <div className="tfm-detalhe-share-btns">
              <a className="tfm-detalhe-share-btn" href={shareWhatsapp} target="_blank" rel="noopener noreferrer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.6-4.9A8.4 8.4 0 1 1 21 11.6z" />
                  <path d="M8.9 9c.3 2.6 2.4 4.7 5 5l1-1.4 1.8.8" />
                </svg>
                WhatsApp
              </a>

              <a className="tfm-detalhe-share-btn" href={shareFacebook} target="_blank" rel="noopener noreferrer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14.5 8.5h2.2V5.6h-2.4c-2.3 0-3.6 1.4-3.6 3.6v1.6H8.4v3h2.3V21h3.1v-7.2h2.4l.4-3h-2.8v-1.3c0-.7.3-1 1.1-1z" />
                </svg>
                Facebook
              </a>

              <button type="button" onClick={copiarLink} className={botaoCopiar}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {copiado ? (
                    <path d="m5 12.5 4.5 4.5L19 7" />
                  ) : (
                    <>
                      <path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1.2 1.2" />
                      <path d="M13.5 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1.2-1.2" />
                    </>
                  )}
                </svg>
                {copiado ? "Link copiado" : "Copiar link"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==========================================================
          OUTRAS NOTÍCIAS
      ========================================================== */}

      {related.length > 0 && (
        <section className="tfm-detalhe-related">
          <div className="tfm-detalhe-related-inner">
            <div className="tfm-detalhe-related-header">
              <h2 className="tfm-detalhe-related-title">Continue lendo</h2>
              <Link to="/noticias" className="tfm-detalhe-related-link">
                Ver todas →
              </Link>
            </div>

            <div className="tfm-detalhe-related-grid">
              {related.map((item, i) => (
                <Reveal key={item.id} delay={i * 70}>
                  <NewsCard item={item} compact />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}