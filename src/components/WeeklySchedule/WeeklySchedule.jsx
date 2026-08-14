import Img from "../Img/Img";
import "./WeeklySchedule.css";

export default function WeeklySchedule({ items = [], onAirId, onAirTitulo }) {
  if (!items.length) {
    return <div className="tfm-schedule-empty">Nenhum programa cadastrado para este dia.</div>;
  }

  return (
    <div className="tfm-schedule-list">
      {items.map((item, i) => {
        // Compara por id quando a API devolve o id do programa no ar;
        // o título é só o desempate para quando o id não vier.
        const noAr =
          (onAirId != null && item.programaId != null && String(item.programaId) === String(onAirId)) ||
          (!!onAirTitulo && item.titulo === onAirTitulo);

        return (
          <div
            key={item.id ?? `${item.titulo}-${item.hi}-${i}`}
            className={`tfm-schedule-item ${noAr ? "tfm-schedule-item--no-ar" : ""}`}
          >
            <div className="tfm-schedule-time">{item.horario}</div>
            <Img src={item.imagem} alt={item.titulo} className="tfm-schedule-thumb" />
            <div className="tfm-schedule-info">
              <div className="tfm-schedule-title">{item.titulo}</div>
              <div className="tfm-schedule-apresentador">{item.apresentador}</div>
            </div>
            {noAr && <span className="tfm-schedule-badge">No ar</span>}
          </div>
        );
      })}
    </div>
  );
}