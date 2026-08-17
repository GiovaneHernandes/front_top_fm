import Img from "../Img/Img";
import "./ProgramCard.css";

/*
 * Card de programa. Mesma linguagem visual do TeamCard: a foto ocupa o card
 * inteiro, o texto fica sobre o rodapé da imagem, com um degradê curto para
 * garantir contraste.
 *
 * Como o bloco de texto é posicionado por cima da foto (position: absolute),
 * programas com descrição longa e programas sem descrição têm exatamente a
 * mesma altura — o que importa numa fileira de carrossel.
 */
export default function ProgramCard({ item }) {
  return (
    <article className="tfm-program-card">
      <Img
        src={item.imagem}
        alt={item.titulo}
        className="tfm-program-card-img"
      />

      <span className="tfm-program-card-scrim" aria-hidden="true" />

      <div className="tfm-program-card-body">
        <h3 className="tfm-program-card-title tfm-clamp-2">{item.titulo}</h3>

        {item.apresentador && (
          <p className="tfm-program-card-apresentador tfm-clamp-1">
            {item.apresentador}
          </p>
        )}

        {item.horario && (
          <p className="tfm-program-card-horario tfm-num tfm-clamp-1">
            {item.horario}
          </p>
        )}

        {item.descricao && (
          <p className="tfm-program-card-descricao tfm-clamp-2">
            {item.descricao}
          </p>
        )}
      </div>
    </article>
  );
}
