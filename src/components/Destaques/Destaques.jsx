import { Link } from "react-router-dom";

import NewsCard from "../NewsCard/NewsCard";
import Reveal from "../Reveal/Reveal";
import "./Destaques.css";

export default function Destaques({ itens = [], home = false }) {
  const [manchete, ...restantes] = itens;

  if (!manchete) return null;

  if (home) {
    const chamadas = restantes.slice(0, 3);

    return (
      <div className="tfm-capa-radio">
        <Link
          to={`/noticias/${manchete.id}`}
          className="tfm-capa-principal"
        >
          {manchete.imagem && (
            <img
              key={manchete.imagem}
              src={manchete.imagem}
              alt=""
              className="tfm-capa-imagem"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
          )}

          <div className="tfm-capa-legenda">
            {manchete.categoria && <span>{manchete.categoria}</span>}
            <h3>{manchete.titulo}</h3>
          </div>
        </Link>

        {chamadas.length > 0 && (
          <ul className="tfm-capa-faixa">
            {chamadas.map((item) => (
              <li key={item.id}>
                <Link to={`/noticias/${item.id}`}>
                  {item.categoria && <span>{item.categoria}</span>}
                  <h3>{item.titulo}</h3>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const secundarias = restantes.slice(0, 5);

  return (
    <div className={`tfm-destaques${secundarias.length ? "" : " is-solo"}`}>
      <Reveal className="tfm-destaques-lead">
        <NewsCard item={manchete} variant="lead" />
      </Reveal>

      {secundarias.length > 0 && (
        <div className="tfm-destaques-lista">
          {secundarias.map((item, indice) => (
            <Reveal key={item.id} delay={60 + indice * 50}>
              <NewsCard item={item} variant="row" />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}