import Img from "../Img/Img";
import "./TeamCard.css";

/*
 * Card de locutor / apresentador.
 *
 * Mesma construção do ProgramCard: foto em retrato ocupando o card inteiro e
 * a identificação sobreposta ao rodapé. É a estética de "personalidade da
 * rádio", não de ficha corporativa.
 *
 * A prop `light` continua aceita para não quebrar as chamadas existentes
 * (Home e página Equipe). Ela agora só ajusta a moldura do card ao fundo
 * claro — o texto vive sobre a foto e é branco nos dois casos.
 */
export default function TeamCard({ item, light = false }) {
  const instagramUrl = item.instagram
    ? item.instagram.startsWith("http")
      ? item.instagram
      : `https://instagram.com/${item.instagram.replace("@", "")}`
    : null;

  const arroba = item.instagram
    ? "@" + item.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/\/$/, "")
    : null;

  return (
    <article
      className={`tfm-team-card ${light ? "tfm-team-card--light" : ""}`.trim()}
    >
      <Img src={item.imagem} alt={item.nome} className="tfm-team-card-img" />

      <span className="tfm-team-card-scrim" aria-hidden="true" />

      <div className="tfm-team-card-body">
        <h3 className="tfm-team-card-name tfm-clamp-2">{item.nome}</h3>

        {item.cargo && (
          <p className="tfm-team-card-cargo tfm-clamp-1">{item.cargo}</p>
        )}

        {item.descricao && (
          <p className="tfm-team-card-desc tfm-clamp-2">{item.descricao}</p>
        )}

        {instagramUrl && (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tfm-team-card-social"
            aria-label={`Instagram de ${item.nome}`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
            </svg>
            <span>{arroba}</span>
          </a>
        )}
      </div>
    </article>
  );
}
