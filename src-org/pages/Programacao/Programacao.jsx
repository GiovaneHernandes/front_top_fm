import { useState } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import {
  pick,
  pickImagem,
  formatHora,
  todayIndexSP,
  normalizeDia,
} from "../../utils/format";
import { DIAS_SEMANA, DIAS_CURTO } from "../../config/radio";
import WeeklySchedule from "../../components/WeeklySchedule/WeeklySchedule";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Programacao.css";

export default function Programacao({ agora }) {
  const semana = useApiResource("semana");
  const hoje = todayIndexSP();
  const [selectedDay, setSelectedDay] = useState(hoje);

  const mapped = (semana.data || [])
    .map((p) => {
      // normalizeDia aceita número, string numérica e nome do dia — antes,
      // qualquer formato que não fosse número simples sumia da grade.
      const dia = normalizeDia(pick(p, ["diaSemana", "dia_semana", "dia"], null));
      const hi = formatHora(
        pick(p, ["horarioInicio", "hora_inicio", "inicio"], "")
      );
      const hf = formatHora(pick(p, ["horarioFim", "hora_fim", "fim"], ""));
      const programa = p.programa || {};
      return {
        id: pick(p, ["id", "_id"]),
        programaId: pick(
          p,
          ["programaId", "programa_id"],
          pick(programa, ["id", "_id"], null)
        ),
        dia,
        hi,
        titulo: pick(
          p,
          ["titulo", "nome"],
          pick(programa, ["titulo", "nome"], "Programa")
        ),
        apresentador: pick(
          p,
          ["apresentador"],
          pick(programa, ["apresentador"], "")
        ),
        imagem: pickImagem(p) || pickImagem(programa),
        horario: hi && hf ? `${hi} – ${hf}` : hi || "",
      };
    })
    .filter((item) => item.dia === null || item.dia === selectedDay)
    .sort((a, b) => String(a.hi).localeCompare(String(b.hi)));

  const agoraTitulo = agora?.data ? pick(agora.data, ["titulo", "nome"]) : null;
  const agoraId = agora?.data
    ? pick(agora.data, ["programaId", "id", "_id"], null)
    : null;
  const isToday = selectedDay === hoje;

  return (
    <>
      <section className="tfm-page-hero">
        <div className="tfm-page-hero-inner">
          <span className="tfm-page-hero-eyebrow">Grade da semana</span>
          <h1 className="tfm-page-hero-title">Programação</h1>
          <p className="tfm-page-hero-lead">
            Hora a hora, de domingo a sábado. O programa no ar aparece marcado
            na linha do tempo.
          </p>
        </div>
      </section>

      <section className="tfm-programacao-page">
        <div className="tfm-programacao-inner">
          {/* ---- Seletor de dia ---- */}
          <div className="tfm-programacao-days" role="group" aria-label="Escolher dia da semana">
            {DIAS_CURTO.map((short, i) => (
              <button
                key={short}
                type="button"
                onClick={() => setSelectedDay(i)}
                aria-pressed={selectedDay === i}
                aria-label={DIAS_SEMANA[i] + (i === hoje ? " (hoje)" : "")}
                className={`tfm-programacao-day-btn ${selectedDay === i ? "active" : ""} ${i === hoje ? "is-hoje" : ""}`}>
                {short}
              </button>
            ))}
          </div>

          {/* ---- Dia selecionado ---- */}
          <div className="tfm-programacao-sep">
            <h2 className="tfm-programacao-selected-label">
              {DIAS_SEMANA[selectedDay]}
              {isToday && <span className="tfm-programacao-hoje">Hoje</span>}
            </h2>
            <span className="tfm-dial-rule" aria-hidden="true" />
            {!semana.loading && !semana.error && mapped.length > 0 && (
              <span className="tfm-programacao-contagem tfm-num">
                {mapped.length} {mapped.length === 1 ? "programa" : "programas"}
              </span>
            )}
          </div>

          {semana.loading && <Loading light label="Carregando grade…" />}

          {!semana.loading && semana.error && (
            <ErrorMessage light message={semana.error} onRetry={semana.refetch} />
          )}

          {!semana.loading && !semana.error && (
            /* A key força o bloco a reanimar quando o dia muda: sem ela o
               React reaproveita o nó e a troca acontece sem transição. */
            <Reveal key={selectedDay} className="tfm-programacao-quadro">
              <WeeklySchedule
                items={mapped}
                onAirId={isToday ? agoraId : null}
                onAirTitulo={isToday ? agoraTitulo : null}
              />
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}