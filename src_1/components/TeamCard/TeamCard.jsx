import Img from "../Img/Img";
import "./TeamCard.css";

export default function TeamCard({ item, light = false }) {
  const instagramUrl = item.instagram
    ? item.instagram.startsWith("http")
      ? item.instagram
      : `https://instagram.com/${item.instagram.replace("@", "")}`
    : null;

  return (
    <div>
      <Img
        src={item.imagem}
        alt={item.nome}
        className={`tfm-team-card-img ${light ? "tfm-team-card-img-light" : ""}`}
      />
      <div className={`tfm-team-card-name ${light ? "tfm-team-card-name-light" : ""}`}>{item.nome}</div>
      <div className="tfm-team-card-cargo">{item.cargo}</div>
      {item.descricao && <p className={`tfm-team-card-desc ${light ? "tfm-team-card-desc-light" : ""}`}>{item.descricao}</p>}
      {instagramUrl && (
        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13 }}>
          Instagram →
        </a>
      )}
    </div>
  );
}
