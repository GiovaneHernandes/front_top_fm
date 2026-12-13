import Img from "../Img/Img";
import "./ProgramCard.css";

export default function ProgramCard({
  item,
  nivelTitulo = "h3",
}) {
  const Titulo = nivelTitulo === "h2" ? "h2" : "h3";

  return (
    <article className="tfm-programa-card">
      <div className="tfm-programa-card-imagem">
        {item.imagem ? (
          <Img
            src={item.imagem}
            alt=""
            className="tfm-programa-card-foto"
          />
        ) : (
          <div
            className="tfm-programa-card-sem-foto"
            aria-hidden="true"
          >
            <span>TOP FM</span>
            <strong>101,3</strong>
          </div>
        )}
      </div>

      <div className="tfm-programa-card-texto">
        {item.horario && (
          <p className="tfm-programa-card-horario">
            {item.horario}
          </p>
        )}

        <Titulo className="tfm-programa-card-titulo">
          {item.titulo}
        </Titulo>

        {item.apresentador && (
          <p className="tfm-programa-card-apresentador">
            Com {item.apresentador}
          </p>
        )}

        {item.descricao && (
          <p className="tfm-programa-card-descricao">
            {item.descricao}
          </p>
        )}
      </div>
    </article>
  );
}