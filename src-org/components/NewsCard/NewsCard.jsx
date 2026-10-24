import { Link } from "react-router-dom";
import Img from "../Img/Img";
import "./NewsCard.css";

/*
 * Um componente, quatro formatos editoriais:
 *
 *   featured  manchete em duas colunas — imagem grande + texto ao lado
 *   overlay   manchete com o texto sobre a foto (usado na home)
 *   list      linha compacta com miniatura, para a coluna lateral
 *   compact   card vertical de grade
 *   default   card vertical padrão (página Notícias)
 *
 * As props antigas `featured` e `compact` continuam funcionando: quem já
 * chamava <NewsCard featured /> não precisa mudar.
 *
 * Regra que vale para todos: a imagem tem tamanho definido em CSS e o texto
 * é cortado por número de linhas. Foto vertical, quadrada ou 4K entram no
 * mesmo card sem alterar a altura dele.
 */
export default function NewsCard({
  item,
  featured = false,
  compact = false,
  variant,
}) {
  const modo =
    variant || (featured ? "featured" : compact ? "compact" : "default");

  const href = `/noticias/${item.id}`;

  /* ---- Linha compacta com miniatura --------------------------------- */
  if (modo === "list") {
    return (
      <Link to={href} className="tfm-news-card tfm-news-card-list">
        <Img
          src={item.imagem}
          alt={item.titulo}
          className="tfm-news-card-list-img"
        />
        <div className="tfm-news-card-list-body">
          <span className="tfm-news-kicker">{item.categoria}</span>
          <h3 className="tfm-news-card-list-title tfm-clamp-3">{item.titulo}</h3>
          <span className="tfm-news-card-date tfm-num">{item.data}</span>
        </div>
      </Link>
    );
  }

  /* ---- Manchete com texto sobre a foto ------------------------------ */
  if (modo === "overlay") {
    return (
      <Link to={href} className="tfm-news-card tfm-news-card-overlay">
        <Img
          src={item.imagem}
          alt={item.titulo}
          className="tfm-news-card-overlay-img"
        />
        <span className="tfm-news-card-scrim" aria-hidden="true" />
        <div className="tfm-news-card-overlay-body">
          <span className="tfm-news-tag">{item.categoria}</span>
          <h3 className="tfm-news-card-overlay-title tfm-clamp-3">
            {item.titulo}
          </h3>
          {item.resumo && (
            <p className="tfm-news-card-overlay-resumo tfm-clamp-2">
              {item.resumo}
            </p>
          )}
          <div className="tfm-news-card-meta tfm-news-card-meta-dark">
            <span className="tfm-num">{item.data}</span>
            <span className="tfm-news-card-cta">Ler matéria →</span>
          </div>
        </div>
      </Link>
    );
  }

  /* ---- Manchete em duas colunas ------------------------------------- */
  if (modo === "featured") {
    return (
      <Link to={href} className="tfm-news-card tfm-news-card-featured">
        <Img
          src={item.imagem}
          alt={item.titulo}
          className="tfm-news-card-img"
        />
        <div className="tfm-news-card-featured-body">
          <span className="tfm-news-tag">{item.categoria}</span>
          <h3 className="tfm-news-card-featured-title tfm-clamp-3">
            {item.titulo}
          </h3>
          {item.resumo && (
            <p className="tfm-news-card-resumo tfm-clamp-3">{item.resumo}</p>
          )}
          <div className="tfm-news-card-meta">
            <span className="tfm-num">{item.data}</span>
            <span className="tfm-news-card-cta">Ler matéria →</span>
          </div>
        </div>
      </Link>
    );
  }

  /* ---- Card vertical ------------------------------------------------- */
  return (
    <Link
      to={href}
      className={`tfm-news-card tfm-news-card-vertical ${
        modo === "compact" ? "tfm-news-card-compact" : ""
      }`.trim()}
    >
      <Img src={item.imagem} alt={item.titulo} className="tfm-news-card-img" />
      <div className="tfm-news-card-body">
        <span className="tfm-news-tag">{item.categoria}</span>
        <h3 className="tfm-news-card-title tfm-clamp-3">{item.titulo}</h3>
        {item.resumo && (
          <p className="tfm-news-card-resumo tfm-clamp-2">{item.resumo}</p>
        )}
        <div className="tfm-news-card-meta">
          <span className="tfm-num">{item.data}</span>
          <span className="tfm-news-card-cta">Ler matéria →</span>
        </div>
      </div>
    </Link>
  );
}
