import { useMemo } from "react";
import { Link } from "react-router-dom";

import { useApiResource } from "../../hooks/useApiResource";

import {
  pick,
  pickImagem,
  formatHora,
  todayIndexSP,
  normalizeDia,
  mapaCategorias,
  mapearNoticia,
  maisRecentes,
} from "../../utils/format";

import { DIAS_SEMANA } from "../../config/radio";

import { usePlayer } from "../../context/PlayerContext";

import Destaques from "../../components/Destaques/Destaques";
import ProgramCarousel from "../../components/ProgramCarousel/ProgramCarousel";
import TeamCard from "../../components/TeamCard/TeamCard";
import WeeklySchedule from "../../components/WeeklySchedule/WeeklySchedule";
import PromoBand from "../../components/PromoBand/PromoBand";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";

import "./Home.css";

/*
 * Home enxuta: hero → notícias → grade de hoje → programas → promoção →
 * equipe.
 *
 * Saíram: a faixa "No ar agora" (repetia o cartão do hero e o player fixo —
 * eram quatro botões de play na mesma tela), a faixa de números (repetia
 * Quem Somos), a de redes sociais (só tinha Instagram e um link para o
 * próprio site), a régua de dial do hero e o "Toque para sintonizar".
 */
export default function Home({ agora }) {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const programas = useApiResource("programas");
  const equipe = useApiResource("equipe");
  const semana = useApiResource("semana");

  const { playing, alternar, streamConfigurado } = usePlayer();

  const todayIdx = todayIndexSP();
  const todayLabel = DIAS_SEMANA[todayIdx];

  const catMap = useMemo(() => mapaCategorias(categorias.data), [categorias.data]);

  // Manchete + cinco. Mesma ordem e mesmo bloco da página de Notícias.
  const destaques = useMemo(
    () => maisRecentes((noticias.data || []).map((n) => mapearNoticia(n, catMap))).slice(0, 6),
    [noticias.data, catMap]
  );

  /* ---- Programas ---------------------------------------------------- */

  const mappedProgramas = (programas.data || []).map((p) => {
    const dias = pick(p, ["dias", "diasSemana"], "");
    const hi = formatHora(pick(p, ["horarioInicio", "horaInicio", "hora_inicio"], ""));
    const hf = formatHora(pick(p, ["horarioFim", "horaFim", "hora_fim"], ""));

    return {
      id: pick(p, ["id", "_id"]),
      titulo: pick(p, ["titulo", "nome"], "Programa"),
      apresentador: pick(p, ["apresentador"], ""),
      descricao: pick(p, ["descricao", "resumo"], ""),
      imagem: pickImagem(p),
      horario: [dias, hi && hf ? hi + " — " + hf : ""].filter(Boolean).join(" · "),
    };
  });

  /* ---- Equipe ------------------------------------------------------- */

  const mappedEquipe = (equipe.data || []).slice(0, 4).map((m) => ({
    id: pick(m, ["id", "_id"]),
    nome: pick(m, ["nome"], "Membro da equipe"),
    cargo: pick(m, ["cargo", "funcao"], ""),
    imagem: pickImagem(m),
    instagram: pick(m, ["instagram"], ""),
  }));

  /* ---- Programa no ar ----------------------------------------------- */

  const agoraTitulo = agora?.data ? pick(agora.data, ["titulo", "nome"]) : null;
  const agoraId = agora?.data ? pick(agora.data, ["programaId", "id", "_id"], null) : null;
  const agoraApresentador = agora?.data ? pick(agora.data, ["apresentador"], "") : "";
  const agoraHorario = agora?.data
    ? [
        formatHora(pick(agora.data, ["horarioInicio", "horaInicio", "hora_inicio", "inicio"], "")),
        formatHora(pick(agora.data, ["horarioFim", "horaFim", "hora_fim", "fim"], "")),
      ]
        .filter(Boolean)
        .join(" — ")
    : "";

  /* ---- Programação de hoje ------------------------------------------ */

  const mappedSemana = (semana.data || [])
    .map((p) => {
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
        horario: hi && hf ? hi + " – " + hf : hi || "",
      };
    })
    .filter((item) => item.dia === null || item.dia === todayIdx)
    .sort((a, b) => String(a.hi).localeCompare(String(b.hi)));

  return (
    <>
      {/* ============================ HERO ============================ */}

      <section className="tfm-hero">
        <div className="tfm-hero-overlay" />

        <div className="tfm-hero-content">
          <div className="tfm-hero-principal">
            <span className="tfm-hero-live">
              <span className="tfm-hero-live-dot" />
              Ao vivo
              <span className="tfm-hero-live-sep" />
              <span className="tfm-num">101,3 MHz</span> Bauru
            </span>

            <h1 className="tfm-hero-title">
              A TOP QUE <span className="tfm-hero-title-accent">TOCA</span> VOCÊ
            </h1>

            <p className="tfm-hero-subtitle">
              Você em primeiro lugar — música, notícia e a voz da região no ar
              24 horas por dia.
            </p>

            <div className="tfm-hero-acoes">
              <button
                type="button"
                className={`tfm-hero-cta ${playing ? "is-playing" : ""}`}
                onClick={alternar}
                disabled={!streamConfigurado}
                title={streamConfigurado ? undefined : "URL do stream ainda não configurada"}
              >
                {playing ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
                {playing ? "Pausar transmissão" : "Ouvir ao vivo"}
              </button>
            </div>
          </div>

          {/* Só aparece quando a API devolve programa para o horário atual. */}
          {agoraTitulo && (
            <Link to="/programacao" className="tfm-hero-agora">
              <span className="tfm-hero-agora-eyebrow">
                <span className="tfm-hero-live-dot" />
                No ar agora
              </span>
              <span className="tfm-hero-agora-titulo">{agoraTitulo}</span>
              {agoraApresentador && (
                <span className="tfm-hero-agora-apresentador">com {agoraApresentador}</span>
              )}
              {agoraHorario && <span className="tfm-hero-agora-horario tfm-num">{agoraHorario}</span>}
            </Link>
          )}
        </div>
      </section>

      {/* ========================== NOTÍCIAS ========================== */}

      <section className="tfm-home-section tfm-home-section-white">
        <div className="tfm-home-inner">
          <div className="tfm-section-header">
            <div>
              <span className="tfm-eyebrow">Da redação</span>
              <h2 className="tfm-section-title">Notícias</h2>
            </div>
            <Link to="/noticias" className="tfm-see-all">
              Ver todas →
            </Link>
          </div>

          {noticias.loading && <Loading light label="Carregando notícias…" />}

          {!noticias.loading && noticias.error && (
            <ErrorMessage light message={noticias.error} onRetry={noticias.refetch} />
          )}

          {!noticias.loading && !noticias.error && destaques.length === 0 && (
            <ErrorMessage light message="Nenhuma notícia publicada no momento." />
          )}

          {!noticias.loading && !noticias.error && destaques.length > 0 && (
            <Destaques itens={destaques} />
          )}
        </div>
      </section>

      {/* ===================== PROGRAMAÇÃO DE HOJE ===================== */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <div className="tfm-section-header">
            <div>
              <span className="tfm-eyebrow">Grade de hoje</span>
              <h2 className="tfm-section-title">Programação — {todayLabel}</h2>
            </div>
            <Link to="/programacao" className="tfm-see-all">
              Semana completa →
            </Link>
          </div>

          {semana.loading && <Loading light label="Carregando grade de hoje…" />}

          {!semana.loading && semana.error && (
            <ErrorMessage light message={semana.error} onRetry={semana.refetch} />
          )}

          {!semana.loading && !semana.error && (
            <Reveal>
              <WeeklySchedule items={mappedSemana} onAirId={agoraId} onAirTitulo={agoraTitulo} />
            </Reveal>
          )}
        </div>
      </section>

      {/* ========================== PROGRAMAS ========================== */}

      <section className="tfm-home-section tfm-home-section-dark">
        <div className="tfm-home-inner">
          <div className="tfm-section-header tfm-section-header--dark">
            <div>
              <span className="tfm-eyebrow tfm-eyebrow--dark">Na antena</span>
              <h2 className="tfm-section-title tfm-section-title-dark">Programas</h2>
            </div>
            <Link to="/programas" className="tfm-see-all tfm-see-all--dark">
              Ver todos →
            </Link>
          </div>

          {programas.loading && <Loading label="Carregando programas…" />}

          {!programas.loading && programas.error && (
            <ErrorMessage message={programas.error} onRetry={programas.refetch} />
          )}

          {!programas.loading && !programas.error && mappedProgramas.length > 0 && (
            <ProgramCarousel items={mappedProgramas} />
          )}
        </div>
      </section>

      {/* ========================== PROMOÇÃO ========================== */}

      <PromoBand />

      {/* =========================== EQUIPE =========================== */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <div className="tfm-section-header">
            <div>
              <span className="tfm-eyebrow">Quem fala com você</span>
              <h2 className="tfm-section-title">Equipe</h2>
            </div>
            <Link to="/equipe" className="tfm-see-all">
              Conhecer todos →
            </Link>
          </div>

          {equipe.loading && <Loading light label="Carregando equipe…" />}

          {!equipe.loading && equipe.error && (
            <ErrorMessage light message={equipe.error} onRetry={equipe.refetch} />
          )}

          {!equipe.loading && !equipe.error && (
            <div className="tfm-home-team-grid">
              {mappedEquipe.map((item, i) => (
                <Reveal key={item.id} delay={i * 70}>
                  <TeamCard item={item} light />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
