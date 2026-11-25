import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { pick, formatDate } from "../../utils/format";
import Img from "../Img/Img";
import "./Colunistas.css";

/*
 * Faixa de colunistas da página de Notícias.
 *
 * Preparado para a futura rota GET /colunistas/publicos. Cada colunista pode
 * trazer a última coluna embutida (ultimaColuna); se não trouxer, procura em
 * `noticias` pela categoria do colunista.
 *
 * Toda tag abre e fecha na mesma linha: nenhuma tag com atributos quebrados
 * em várias linhas.
 */

const normaliza = (s) => String(s || "").trim().toLowerCase();

function iniciais(nome) {
  const partes = String(nome || "").split(/\s+/).filter(Boolean).slice(0, 2);
  return partes.map((p) => p[0].toUpperCase()).join("");
}

function colunaDaApi(raw) {
  if (!raw) return null;
  return {
    id: pick(raw, ["id", "_id"]),
    titulo: pick(raw, ["titulo", "nome"], ""),
    resumo: pick(raw, ["resumo", "subtitulo"], ""),
    data: formatDate(pick(raw, ["dataPublicacao", "createdAt", "data"], "")),
  };
}

function lerColunista(raw) {
  return {
    nome: pick(raw, ["nome", "nomeCompleto"], "Colunista"),
    tema: pick(raw, ["tema", "editoria", "assunto"], ""),
    foto: pick(raw, ["foto", "imagem", "avatar"], ""),
    categoria: pick(raw, ["categoria"], ""),
    bio: pick(raw, ["bio", "descricao"], ""),
    instagram: pick(raw, ["instagram"], ""),
  };
}

function SetaEsquerda() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

function SetaDireita() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Retrato({ c }) {
  if (c.foto) {
    return <Img src={c.foto} alt={c.nome} className="tfm-col-foto-img" />;
  }
  return <span className="tfm-col-iniciais" aria-hidden="true">{iniciais(c.nome)}</span>;
}

function Conteudo({ c, ultima }) {
  if (ultima) {
    const link = "/noticias/" + ultima.id;
    return (
      <Link to={link} className="tfm-col-coluna">
        <span className="tfm-col-coluna-titulo">{ultima.titulo}</span>
        {ultima.resumo ? <span className="tfm-col-coluna-resumo">{ultima.resumo}</span> : null}
        <span className="tfm-col-coluna-rodape">
          <span className="tfm-num">{ultima.data}</span>
          <span className="tfm-col-coluna-ler">Ler coluna →</span>
        </span>
      </Link>
    );
  }
  if (c.bio) {
    return <p className="tfm-col-bio">{c.bio}</p>;
  }
  return <p className="tfm-col-embreve">Nova coluna em breve.</p>;
}

function Instagram({ url }) {
  if (!url) return null;
  return (
    <a className="tfm-col-social" href={url} target="_blank" rel="noopener noreferrer">
      Siga no Instagram →
    </a>
  );
}

function Card({ raw, noticias }) {
  const c = lerColunista(raw);
  const pelaApi = colunaDaApi(raw.ultimaColuna);
  const pelaCategoria = noticias.find((n) => c.categoria && normaliza(n.categoria) === normaliza(c.categoria));
  const ultima = pelaApi || pelaCategoria;

  return (
    <article className="tfm-col-card">
      <div className="tfm-col-foto">
        <Retrato c={c} />
      </div>
      <div className="tfm-col-corpo">
        {c.tema ? <span className="tfm-nw-tag">{c.tema}</span> : null}
        <h3 className="tfm-col-nome">{c.nome}</h3>
        <Conteudo c={c} ultima={ultima} />
        <Instagram url={c.instagram} />
      </div>
    </article>
  );
}

export default function Colunistas({ colunistas = [], noticias = [] }) {
  const trilhoRef = useRef(null);
  const [noInicio, setNoInicio] = useState(true);
  const [noFim, setNoFim] = useState(false);

  function atualizarSetas() {
    const el = trilhoRef.current;
    if (!el) return;
    setNoInicio(el.scrollLeft <= 4);
    setNoFim(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }

  useEffect(() => {
    atualizarSetas();
    window.addEventListener("resize", atualizarSetas);
    return () => window.removeEventListener("resize", atualizarSetas);
  }, [colunistas.length]);

  function rolar(direcao) {
    const el = trilhoRef.current;
    if (!el) return;
    const card = el.querySelector(".tfm-col-card");
    const passo = card ? card.getBoundingClientRect().width : el.clientWidth;
    el.scrollBy({ left: direcao * passo, behavior: "smooth" });
  }

  const voltar = () => rolar(-1);
  const avancar = () => rolar(1);

  if (!colunistas.length) return null;

  const temSetas = colunistas.length > 3;

  return (
    <section className="tfm-col" aria-labelledby="tfm-col-titulo">
      <div className="tfm-nw-cabecalho">
        <div>
          <h2 id="tfm-col-titulo" className="tfm-nw-h2">Colunistas</h2>
          <p className="tfm-nw-cabecalho-apoio">Opinião e bastidores de quem vive a rádio.</p>
        </div>

        {temSetas ? (
          <div className="tfm-col-setas">
            <button type="button" onClick={voltar} disabled={noInicio} aria-label="Colunistas anteriores">
              <SetaEsquerda />
            </button>
            <button type="button" onClick={avancar} disabled={noFim} aria-label="Próximos colunistas">
              <SetaDireita />
            </button>
          </div>
        ) : null}
      </div>

      <div className="tfm-col-trilho" ref={trilhoRef} onScroll={atualizarSetas}>
        {colunistas.map((raw, i) => (
          <Card key={pick(raw, ["id", "_id"], "col-" + i)} raw={raw} noticias={noticias} />
        ))}
      </div>
    </section>
  );
}