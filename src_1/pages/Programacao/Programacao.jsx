import { useState } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem, formatHora, todayIndexSP, normalizeDia } from "../../utils/format";
import { DIAS_SEMANA, DIAS_CURTO } from "../../config/radio";
import WeeklySchedule from "../../components/WeeklySchedule/WeeklySchedule";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Programacao.css";

export default function Programacao({ agora }) {
  const semana = useApiResource("semana");
  const [selectedDay, setSelectedDay] = useState(todayIndexSP());

  const mapped = (semana.data || [])
    .map((p) => {
      // normalizeDia aceita número, string numérica e nome do dia — antes,
      // qualquer formato que não fosse número simples sumia da grade.
      const dia = normalizeDia(pick(p, ["diaSemana", "dia_semana", "dia"], null));
      const hi = formatHora(pick(p, ["horarioInicio", "hora_inicio", "inicio"], ""));
      const hf = formatHora(pick(p, ["horarioFim", "hora_fim", "fim"], ""));
      const programa = p.programa || {};
      return {
        id: pick(p, ["id", "_id"]),
        programaId: pick(p, ["programaId", "programa_id"], pick(programa, ["id", "_id"], null)),
        dia,
        hi,
        titulo: pick(p, ["titulo", "nome"], pick(programa, ["titulo", "nome"], "Programa")),
        apresentador: pick(p, ["apresentador"], pick(programa, ["apresentador"], "")),
        imagem: pickImagem(p) || pickImagem(programa),
        horario: hi && hf ? `${hi} – ${hf}` : hi || "",
      };
    })
    .filter((item) => item.dia === null || item.dia === selectedDay)
    .sort((a, b) => String(a.hi).localeCompare(String(b.hi)));

  const agoraTitulo = agora?.data ? pick(agora.data, ["titulo", "nome"]) : null;
  const agoraId = agora?.data ? pick(agora.data, ["programaId", "id", "_id"], null) : null;
  const isToday = selectedDay === todayIndexSP();

  return (
    <>
      <section className="tfm-page-hero">
        <h1 className="tfm-page-hero-title">Programação semanal</h1>
      </section>
      <section className="tfm-programacao-page">
        <div className="tfm-programacao-inner">
          <div className="tfm-programacao-days">
            {DIAS_CURTO.map((short, i) => (
              <button
                key={short}
                type="button"
                onClick={() => setSelectedDay(i)}
                aria-pressed={selectedDay === i}
                className={`tfm-programacao-day-btn ${selectedDay === i ? "active" : ""}`}
              >
                {short}
              </button>
            ))}
          </div>
          <h2 className="tfm-programacao-selected-label">{DIAS_SEMANA[selectedDay]}</h2>
          {semana.loading && <Loading label="Carregando grade…" />}
          {!semana.loading && semana.error && (
            <ErrorMessage light message={semana.error} onRetry={semana.refetch} />
          )}
          {!semana.loading && !semana.error && (
            <WeeklySchedule
              items={mapped}
              onAirId={isToday ? agoraId : null}
              onAirTitulo={isToday ? agoraTitulo : null}
            />
          )}
        </div>
      </section>
    </>
  );
}
