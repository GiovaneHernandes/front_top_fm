import "./Bastidores.css";

// Fotos do Mídia Kit 2026 (páginas "Promoções" e "Flash ao vivo"):
// a equipe da Top FM com artistas em eventos e no estúdio.
const TOTAL = 14;
const FOTOS = Array.from({ length: TOTAL }, (_, i) => `/bastidores-${String(i + 1).padStart(2, "0")}.jpg`);

export default function Bastidores({
  titulo = "Lembranças",
  descricao = "A equipe da Top FM nos camarins, nos shows da região e no estúdio, com os maiores nomes do sertanejo.",
}) {
  return (
    <section className="tfm-bastidores" aria-label={titulo}>
      <div className="tfm-bastidores-cabecalho">
        <h2 className="tfm-bastidores-titulo">{titulo}</h2>
        <p className="tfm-bastidores-descricao">{descricao}</p>
      </div>

      <div className="tfm-bastidores-mosaico">
        {FOTOS.map((src, i) => (
          <figure className="tfm-bastidores-item" key={src}>
            <img src={src} alt="" loading="lazy" decoding="async" width="600" height="400" />
          </figure>
        ))}
      </div>
    </section>
  );
}