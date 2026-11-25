import { useState } from "react";
import { Link } from "react-router-dom";
import "./NoticiasHome.css";

function textoDoCard(valor) {
  if (typeof valor !== "string" || !valor.trim()) return "";

  const template = document.createElement("template");
  template.innerHTML = valor;

  const conteudo = template.content;

  conteudo
    .querySelectorAll("script, style, template, noscript")
    .forEach((elemento) => elemento.remove());

  conteudo
    .querySelectorAll("p, div, li, br, h1, h2, h3, h4, h5, h6, blockquote")
    .forEach((elemento) => elemento.after(" "));

  return conteudo.textContent.replace(/\s+/g, " ").trim();
}

export function Materia({ item, formato = "breve" }) {
  const [imagemComErro, setImagemComErro] = useState(null);

  const mostrarDetalhes = formato === "abertura" || formato === "fecho";
  const mostrarImagem = item.imagem && item.imagem !== imagemComErro;
  const data = item.quando || item.data;

  const trecho = mostrarDetalhes
    ? textoDoCard(item.conteudo) || textoDoCard(item.resumo)
    : "";

  return (
    <article className={`tfm-discover-item tfm-discover-${formato}`}>
      <Link
        to={`/noticias/${item.id}`}
        className="tfm-discover-link"
      >
        {mostrarImagem && (
          <img
            className="tfm-discover-foto"
            src={item.imagem}
            alt=""
            loading="lazy"
            onError={() => setImagemComErro(item.imagem)}
          />
        )}

        <div className="tfm-discover-texto">
          <h3>{item.titulo}</h3>

          {mostrarDetalhes && data && (
            <span className="tfm-discover-data">{data}</span>
          )}

          {trecho && (
            <p className="tfm-discover-trecho">{trecho}</p>
          )}

          {item.categoria && (
            <span className="tfm-discover-editoria">
              {item.categoria}
            </span>
          )}
        </div>
      </Link>
    </article>
  );
}

export default function NoticiasHome({ itens = [] }) {
  const noticias = itens.slice(0, 5);

  if (noticias.length === 0) return null;

  return (
    <div className="tfm-discover tfm-discover-capa">
      {noticias.map((item, indice) => {
        let formato = "breve";

        if (indice === 0) formato = "abertura";
        if (indice === 4) formato = "fecho";

        return (
          <Materia
            key={item.id}
            item={item}
            formato={formato}
          />
        );
      })}
    </div>
  );
}