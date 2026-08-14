import Img from "../Img/Img";
import "./ProgramCard.css";

export default function ProgramCard({ item }) {
  return (
    <div className="tfm-program-card">
      <Img src={item.imagem} alt={item.titulo} className="tfm-program-card-img" />
      <div className="tfm-program-card-body">
        <div className="tfm-program-card-title">{item.titulo}</div>
        <p className="tfm-program-card-apresentador">{item.apresentador}</p>
        <p className="tfm-program-card-descricao">{item.descricao}</p>
        <div className="tfm-program-card-horario">{item.horario}</div>
      </div>
    </div>
  );
}
