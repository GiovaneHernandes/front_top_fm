import { Link } from "react-router-dom";
import Img from "../Img/Img";
import "./NewsCard.css";

/*
 * Três formatos, uma tipografia só:
 *
 *   lead  manchete — foto 16:10, meta, título grande e resumo
 *   row   linha da coluna lateral — texto à esquerda, miniatura 4:3 à direita
 *   card  card de grade — foto 16:10, meta, título e resumo curto
 *
 * Sem caixa, borda ou sombra: foto e texto ficam direto no fundo da seção.
 * Toda notícia usa a mesma linha de meta (EDITORIA · HÁ 2 H), em mono.
 *
 * Compatibilidade: `featured` e `overlay` viram "lead", `list` vira "row",
 * `compact` e `default` viram "card". Quem já chamava <NewsCard compact />
 * (a página da matéria) não precisa mudar nada.
 */
const ALIAS = {
  featured: "lead",
  overlay: "lead",
  list: "row",
  compact: "card",
  default: "card",
};

function Meta({ item }) {
  const tempo = item.quando || item.data;
  return (
    <span className="tfm-news-meta">
      {item.categoria && <span className="tfm-tag">{item.categoria}</span>}
      {item.categoria && tempo && <span className="tfm-news-meta-sep" aria-hidden="true" />}
      {tempo && <span className="tfm-meta">{tempo}</span>}
    </span>
  );
}

export default function NewsCard({ item, variant, featured = false, compact = false }) {
  const pedido = variant || (featured ? "featured" : compact ? "compact" : "default");
  const modo = ALIAS[pedido] || pedido;
  const href = `/noticias/${item.id}`;

  // A foto não tem alt próprio: o título já está no link, e o leitor de
  // tela anunciaria a manchete duas vezes.
  if (modo === "row") {
    return (
      <Link to={href} className="tfm-news tfm-news--row">
        <div className="tfm-news-corpo">
          <Meta item={item} />
          <h3 className="tfm-news-titulo tfm-clamp-3">{item.titulo}</h3>
        </div>
        <Img src={item.imagem} alt="" className="tfm-news-foto" />
      </Link>
    );
  }

  const lead = modo === "lead";

  return (
    <Link to={href} className={`tfm-news ${lead ? "tfm-news--lead" : "tfm-news--card"}`}>
      <Img src={item.imagem} alt="" className="tfm-news-foto" />
      <div className="tfm-news-corpo">
        <Meta item={item} />
        <h3 className={`tfm-news-titulo ${lead ? "" : "tfm-clamp-3"}`.trim()}>{item.titulo}</h3>
        {item.resumo && <p className="tfm-news-resumo tfm-clamp-2">{item.resumo}</p>}
      </div>
    </Link>
  );
}
