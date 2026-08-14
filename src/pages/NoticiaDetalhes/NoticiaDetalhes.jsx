import { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem, formatDate, nomeCategoria, mapaCategorias } from "../../utils/format";
import Img from "../../components/Img/Img";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./NoticiaDetalhes.css";

export default function NoticiaDetalhes() {
  const { id } = useParams();
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const catMap = useMemo(() => mapaCategorias(categorias.data), [categorias.data]);

  // A API não expõe GET de notícia individual, então filtramos a lista pública.
  const raw = useMemo(
    () => (noticias.data || []).find((n) => String(pick(n, ["id", "_id"])) === String(id)),
    [noticias.data, id]
  );

  const related = useMemo(
    () =>
      (noticias.data || [])
        .filter((n) => String(pick(n, ["id", "_id"])) !== String(id))
        .slice(0, 3)
        .map((n) => ({
          id: pick(n, ["id", "_id"]),
          titulo: pick(n, ["titulo", "nome"], ""),
          data: formatDate(pick(n, ["dataPublicacao", "createdAt", "data"], "")),
        })),
    [noticias.data, id]
  );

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
          <Link to="/noticias" className="tfm-detalhe-back">← Voltar para notícias</Link>
          <div style={{ marginTop: 24 }}>
            <ErrorMessage light message={noticias.error} onRetry={noticias.refetch} />
          </div>
        </div>
      </section>
    );
  }

  if (!raw) {
    return (
      <section className="tfm-detalhe-page">
        <div className="tfm-detalhe-inner">
          <Link to="/noticias" className="tfm-detalhe-back">← Voltar para notícias</Link>
          <div style={{ marginTop: 24 }}>
            <ErrorMessage light message="Notícia não encontrada." />
          </div>
        </div>
      </section>
    );
  }

  const titulo = pick(raw, ["titulo", "nome"], "");
  const categoria = nomeCategoria(raw, catMap);
  const data = formatDate(pick(raw, ["dataPublicacao", "createdAt", "data"], ""));
  const conteudo = pick(raw, ["conteudo", "texto", "corpo"], pick(raw, ["resumo"], ""));
  const imagem = pickImagem(raw);
  const urlAtual = typeof window !== "undefined" ? window.location.href : "";
  const shareWhatsapp = `https://wa.me/?text=${encodeURIComponent(titulo + " " + urlAtual)}`;
  const shareFacebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(urlAtual)}`;

  return (
    <section className="tfm-detalhe-page">
      <div className="tfm-detalhe-inner">
        <Link to="/noticias" className="tfm-detalhe-back">
          ← Voltar para notícias
        </Link>
        <span className="tfm-detalhe-tag">{categoria}</span>
        <h1 className="tfm-detalhe-title">{titulo}</h1>
        <p className="tfm-detalhe-data">{data}</p>
        <Img src={imagem} alt={titulo} className="tfm-detalhe-img" />
        <div className="tfm-detalhe-conteudo" style={{ whiteSpace: "pre-line" }}>
          {conteudo}
        </div>
        <div className="tfm-detalhe-share">
          <a href={shareWhatsapp} target="_blank" rel="noopener noreferrer" className="tfm-detalhe-share-btn">
            Compartilhar no WhatsApp
          </a>
          <a href={shareFacebook} target="_blank" rel="noopener noreferrer" className="tfm-detalhe-share-btn">
            Compartilhar no Facebook
          </a>
        </div>
        <div className="tfm-detalhe-divider" />
        <h2 className="tfm-detalhe-related-title">Outras notícias</h2>
        <div className="tfm-detalhe-related-grid">
          {related.map((item) => (
            <Link key={item.id} to={`/noticias/${item.id}`} className="tfm-detalhe-related-card">
              <div className="tfm-detalhe-related-card-title">{item.titulo}</div>
              <div className="tfm-detalhe-related-card-data">{item.data}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
