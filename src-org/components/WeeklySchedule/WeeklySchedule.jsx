import Img from "../Img/Img";
import Equalizer from "../Equalizer/Equalizer";
import "./WeeklySchedule.css";

/*
 * Grade do dia desenhada como linha do tempo de estúdio.
 *
 * A coluna da esquerda é o horário em mono tabular; a do meio é o trilho com
 * o marcador de cada entrada; a da direita é o programa. O programa no ar
 * recebe marcador pulsante, trilho vermelho e o equalizador.
 *
 * Contrato inalterado: mesmas props (items, onAirId, onAirTitulo) e mesmos
 * campos vindos da API. Nenhum horário é fixado em código.
 */
export default function WeeklySchedule({ items = [], onAirId, onAirTitulo }) {
  if (!items.length) {
    return (
      <div className="tfm-schedule-empty">
        Nenhum programa cadastrado para este dia.
      </div>
    );
  }

  return (
    <ol className="tfm-timeline">
      {items.map((item, i) => {
        // Compara por id quando a API devolve o id do programa no ar;
        // o título é só o desempate para quando o id não vier.
        const noAr =
          (onAirId != null &&
            item.programaId != null &&
            String(item.programaId) === String(onAirId)) ||
          (!!onAirTitulo && item.titulo === onAirTitulo);

        // "06:00 – 09:00" vira início em destaque + fim discreto embaixo.
        const [inicio, fim] = String(item.horario || item.hi || "")
          .split(/\s*[–-]\s*/)
          .map((s) => s.trim());

        return (
          <li
            key={item.id ?? `${item.titulo}-${item.hi}-${i}`}
            className={`tfm-timeline-item ${noAr ? "is-live" : ""}`.trim()}
          >
            <div className="tfm-timeline-hora">
              <span className="tfm-timeline-hora-inicio tfm-num">
                {inicio || "--:--"}
              </span>
              {fim && <span className="tfm-timeline-hora-fim tfm-num">{fim}</span>}
            </div>

            <div className="tfm-timeline-rail" aria-hidden="true">
              <span className="tfm-timeline-dot" />
            </div>

            <div className="tfm-timeline-card">
              <Img
                src={item.imagem}
                alt={item.titulo}
                className="tfm-timeline-thumb"
              />

              <div className="tfm-timeline-info">
                <h3 className="tfm-timeline-title tfm-clamp-1">{item.titulo}</h3>
                {item.apresentador && (
                  <p className="tfm-timeline-apresentador tfm-clamp-1">
                    com {item.apresentador}
                  </p>
                )}
              </div>

              {noAr && (
                <span className="tfm-timeline-badge">
                  <Equalizer barras={4} />
                  No ar agora
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
