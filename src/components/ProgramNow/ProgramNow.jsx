import { pick, pickImagem, formatHora } from "../../utils/format";
import Img from "../Img/Img";
import Loading from "../Loading/Loading";
import "./ProgramNow.css";

export default function ProgramNow({ agora, diaLabel }) {
  const programa = agora?.data;
  const temPrograma = !!(programa && pick(programa, ["titulo", "nome"]));

  if (agora?.loading) return <Loading label="Carregando programação ao vivo…" />;

  if (!temPrograma) {
    return (
      <div className="tfm-program-now-fallback">
        <div className="tfm-program-now-fallback-title">Programação musical Top FM</div>
        <p>Nenhum programa cadastrado para este horário — aproveite a nossa seleção musical, sem interrupções.</p>
      </div>
    );
  }

  const horario = [
    formatHora(pick(programa, ["horarioInicio", "horaInicio", "hora_inicio", "inicio"], "")),
    formatHora(pick(programa, ["horarioFim", "horaFim", "hora_fim", "fim"], "")),
  ]
    .filter(Boolean)
    .join(" – ");

  return (
    <div className="tfm-program-now">
      <Img src={pickImagem(programa)} alt={pick(programa, ["titulo", "nome"], "")} className="tfm-program-now-img" />
      <div className="tfm-program-now-body">
        <div className="tfm-program-now-title">{pick(programa, ["titulo", "nome"])}</div>
        <p className="tfm-program-now-apresentador">{pick(programa, ["apresentador"], "")}</p>
        <p className="tfm-program-now-descricao">{pick(programa, ["descricao"], "")}</p>
        <div className="tfm-program-now-meta">
          <span>{diaLabel}</span>
          <span>{horario}</span>
        </div>
      </div>
    </div>
  );
}
