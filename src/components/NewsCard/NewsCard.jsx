import { Link } from "react-router-dom";
import Img from "../Img/Img";
import "./NewsCard.css";

export default function NewsCard({ item, featured = false, compact = false }) {
  if (featured) {
    return (
      <Link to={`/noticias/${item.id}`} className="tfm-news-card tfm-news-card-featured">
        <Img src={item.imagem} alt={item.titulo} className="tfm-news-card-img" />
        <div className="tfm-news-card-featured-body">
          <span className="tfm-news-tag">{item.categoria}</span>
          <div className="tfm-news-card-featured-title">{item.titulo}</div>
          <p className="tfm-news-card-resumo">{item.resumo}</p>
          <div className="tfm-news-card-meta">
            <span>{item.data}</span>
            <span className="tfm-news-card-cta">Leia mais →</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/noticias/${item.id}`} className={`tfm-news-card ${compact ? "tfm-news-card-compact" : ""}`}>
      <Img
        src={item.imagem}
        alt={item.titulo}
        className="tfm-news-card-img"
        style={compact ? { aspectRatio: "16/10" } : undefined}
      />
      <div className="tfm-news-card-body">
        <span className="tfm-news-tag">{item.categoria}</span>
        <div className="tfm-news-card-title">{item.titulo}</div>
        {!compact && <p className="tfm-news-card-resumo">{item.resumo}</p>}
        <div className="tfm-news-card-meta">
          <span>{item.data}</span>
          <span className="tfm-news-card-cta">Leia mais →</span>
        </div>
      </div>
    </Link>
  );
}
