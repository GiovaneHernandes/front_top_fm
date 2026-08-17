import { useMemo } from "react";
import { Link } from "react-router-dom";

import { useApiResource } from "../../hooks/useApiResource";

import {
  pick,
  pickImagem,
  formatDate,
  formatHora,
  todayIndexSP,
  normalizeDia,
  nomeCategoria,
  mapaCategorias,
} from "../../utils/format";

import { DIAS_SEMANA } from "../../config/radio";

import { usePlayer } from "../../context/PlayerContext";

import NewsCard from "../../components/NewsCard/NewsCard";
import ProgramCarousel from "../../components/ProgramCarousel/ProgramCarousel";
import TeamCard from "../../components/TeamCard/TeamCard";
import WeeklySchedule from "../../components/WeeklySchedule/WeeklySchedule";
import NumerosBand from "../../components/NumerosBand/NumerosBand";
import OnAirBand from "../../components/OnAirBand/OnAirBand";
import PromoBand from "../../components/PromoBand/PromoBand";
import SocialBand from "../../components/SocialBand/SocialBand";
import Equalizer from "../../components/Equalizer/Equalizer";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";

import "./Home.css";

/*
 * Régua de sintonia do hero. Estática de propósito: é o dial de um receptor
 * de FM, não um dado da API. O 101,3 é o único ponto aceso.
 */
const DIAL_FM = ["87", "90", "93", "96", "99", "101.3", "104", "107"];

export default function Home({ agora }) {
  /*
   * ------------------------------------------------------------------
   * API
   * ------------------------------------------------------------------
   */

  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const programas = useApiResource("programas");
  const equipe = useApiResource("equipe");
  const semana = useApiResource("semana");

  /*
   * ------------------------------------------------------------------
   * Player
   * ------------------------------------------------------------------
   */

  const { playing, alternar, streamConfigurado } = usePlayer();

  /*
   * ------------------------------------------------------------------
   * Data atual
   * ------------------------------------------------------------------
   */

  const todayIdx = todayIndexSP();

  const todayLabel = DIAS_SEMANA[todayIdx];

  /*
   * ------------------------------------------------------------------
   * Categorias
   * ------------------------------------------------------------------
   */

  const catMap = useMemo(
    () => mapaCategorias(categorias.data),
    [categorias.data]
  );

  /*
   * ------------------------------------------------------------------
   * Notícias
   * ------------------------------------------------------------------
   */

  const mappedNews = (noticias.data || []).map((n) => ({
    id: pick(n, ["id", "_id"]),

    titulo: pick(n, ["titulo", "nome"], "Sem título"),

    resumo: pick(n, ["resumo", "descricaoCurta", "subtitulo"], ""),

    categoria: nomeCategoria(n, catMap),

    imagem: pickImagem(n),

    data: formatDate(pick(n, ["dataPublicacao", "createdAt", "data"], "")),
  }));

  /*
   * Primeira notícia = manchete
   *
   * Próximas quatro = coluna lateral
   */

  const homeFeatured = mappedNews[0];

  const homeNewsPreview = mappedNews.slice(1, 5);

  /*
   * ------------------------------------------------------------------
   * Programas
   * ------------------------------------------------------------------
   *
   * Além dos campos normais do programa,
   * adicionamos "nome" e "cargo".
   *
   * Assim o ProgramCarousel poderá utilizar
   * exatamente o mesmo TeamCard usado na Equipe.
   */

  const mappedProgramas = (programas.data || []).map((p) => {
    const dias = pick(p, ["dias", "diasSemana"], "");

    const hi = formatHora(
      pick(p, ["horarioInicio", "horaInicio", "hora_inicio"], "")
    );

    const hf = formatHora(pick(p, ["horarioFim", "horaFim", "hora_fim"], ""));

    const titulo = pick(p, ["titulo", "nome"], "Programa");

    const apresentador = pick(p, ["apresentador"], "");

    const horario = [dias, hi && hf ? hi + " — " + hf : ""]
      .filter(Boolean)
      .join(" · ");

    return {
      id: pick(p, ["id", "_id"]),

      /*
       * Campos do programa
       */

      titulo,

      apresentador,

      descricao: pick(p, ["descricao", "resumo"], ""),

      imagem: pickImagem(p),

      horario,

      /*
       * Campos compatíveis
       * com TeamCard
       */

      nome: titulo,

      cargo: apresentador || horario || "Programa Top FM",

      instagram: "",
    };
  });

  /*
   * ------------------------------------------------------------------
   * Equipe
   * ------------------------------------------------------------------
   */

  const mappedEquipe = (equipe.data || []).slice(0, 4).map((m) => ({
    id: pick(m, ["id", "_id"]),

    nome: pick(m, ["nome"], "Membro da equipe"),

    cargo: pick(m, ["cargo", "funcao"], ""),

    imagem: pickImagem(m),

    instagram: pick(m, ["instagram"], ""),
  }));

  /*
   * ------------------------------------------------------------------
   * Programa no ar
   * ------------------------------------------------------------------
   */

  const agoraTitulo = agora?.data ? pick(agora.data, ["titulo", "nome"]) : null;

  const agoraId = agora?.data
    ? pick(agora.data, ["programaId", "id", "_id"], null)
    : null;

  const agoraApresentador = agora?.data
    ? pick(agora.data, ["apresentador"], "")
    : "";

  const agoraHorario = agora?.data
    ? [
        formatHora(
          pick(
            agora.data,
            ["horarioInicio", "horaInicio", "hora_inicio", "inicio"],
            ""
          )
        ),
        formatHora(
          pick(agora.data, ["horarioFim", "horaFim", "hora_fim", "fim"], "")
        ),
      ]
        .filter(Boolean)
        .join(" — ")
    : "";

  /*
   * ------------------------------------------------------------------
   * Programação de hoje
   * ------------------------------------------------------------------
   */

  const mappedSemana = (semana.data || [])
    .map((p) => {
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

        horario: hi && hf ? hi + " – " + hf : hi || "",
      };
    })

    /*
     * Somente programação
     * correspondente ao dia atual
     */

    .filter((item) => item.dia === null || item.dia === todayIdx)

    /*
     * Ordenação pelo horário
     */

    .sort((a, b) => String(a.hi).localeCompare(String(b.hi)));

  /*
   * ==================================================================
   * RENDER
   * ==================================================================
   */

  return (
    <>
      {/* =============================================================
          HERO
      ============================================================= */}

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
                title={
                  streamConfigurado
                    ? undefined
                    : "URL do stream ainda não configurada"
                }
              >
                {playing ? (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
                {playing ? "Pausar transmissão" : "Ouvir ao vivo"}
              </button>

              <span className={`tfm-hero-sinal ${playing ? "is-playing" : ""}`}>
                <Equalizer ativo={playing} barras={5} />
                {playing ? "No ar" : "Toque para sintonizar"}
              </span>
            </div>
          </div>

          {/* Cartão do programa no ar — só aparece quando a API devolve
              algum programa para o horário atual. */}
          {agoraTitulo && (
            <Link to="/programacao" className="tfm-hero-agora">
              <span className="tfm-hero-agora-eyebrow">
                <span className="tfm-hero-live-dot" />
                No ar agora
              </span>

              <span className="tfm-hero-agora-titulo">{agoraTitulo}</span>

              {agoraApresentador && (
                <span className="tfm-hero-agora-apresentador">
                  com {agoraApresentador}
                </span>
              )}

              {agoraHorario && (
                <span className="tfm-hero-agora-horario tfm-num">
                  {agoraHorario}
                </span>
              )}
            </Link>
          )}
        </div>

        {/* Régua de sintonia no rodapé do hero */}
        <div className="tfm-hero-dial" aria-hidden="true">
          <div className="tfm-hero-dial-inner">
            {DIAL_FM.map((marca) => (
              <span
                key={marca}
                className={`tfm-hero-dial-marca ${
                  marca === "101.3" ? "is-ativa" : ""
                }`}
              >
                {marca}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================================
          NOTÍCIAS — layout editorial
      ============================================================= */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <div className="tfm-home-section-header">
            <div>
              <span className="tfm-eyebrow">Da redação</span>
              <h2 className="tfm-section-title">Notícias</h2>
            </div>

            <Link to="/noticias" className="tfm-home-see-all">
              Ver todas →
            </Link>
          </div>

          {noticias.loading && <Loading label="Carregando notícias…" />}

          {!noticias.loading && noticias.error && (
            <ErrorMessage
              light
              message={noticias.error}
              onRetry={noticias.refetch}
            />
          )}

          {!noticias.loading && !noticias.error && mappedNews.length === 0 && (
            <ErrorMessage
              light
              message="Nenhuma notícia publicada no momento."
            />
          )}

          {!noticias.loading && !noticias.error && homeFeatured && (
            <div className="tfm-home-noticias">
              <Reveal className="tfm-home-noticias-destaque">
                <NewsCard item={homeFeatured} variant="overlay" />
              </Reveal>

              {homeNewsPreview.length > 0 && (
                <div className="tfm-home-noticias-lista">
                  <p className="tfm-home-noticias-lista-titulo">
                    Últimas do portal
                  </p>

                  {homeNewsPreview.map((item, i) => (
                    <Reveal key={item.id} delay={70 + i * 60}>
                      <NewsCard item={item} variant="list" />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =============================================================
          NO AR AGORA
          Usa o PlayerContext existente — não há segundo player.
      ============================================================= */}

      <OnAirBand agora={agora} diaLabel={todayLabel} />

      {/* =============================================================
          PROGRAMAÇÃO DE HOJE — linha do tempo
      ============================================================= */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <div className="tfm-home-section-header">
            <div>
              <span className="tfm-eyebrow">Grade de hoje</span>
              <h2 className="tfm-section-title">Programação — {todayLabel}</h2>
            </div>

            <Link to="/programacao" className="tfm-home-see-all">
              Semana completa →
            </Link>
          </div>

          <div className="tfm-home-timeline-wrap">
            {semana.loading && <Loading label="Carregando grade de hoje…" />}

            {!semana.loading && semana.error && (
              <ErrorMessage
                light
                message={semana.error}
                onRetry={semana.refetch}
              />
            )}

            {!semana.loading && !semana.error && (
              <Reveal>
                <WeeklySchedule
                  items={mappedSemana}
                  onAirId={agoraId}
                  onAirTitulo={agoraTitulo}
                />
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* =============================================================
          PROGRAMAS
          Continua sendo CARROSSEL
      ============================================================= */}

      <section className="tfm-home-section tfm-home-section-dark">
        <div className="tfm-home-inner">
          <div className="tfm-home-section-header">
            <div>
              <span className="tfm-eyebrow">Na antena</span>
              <h2 className="tfm-section-title tfm-section-title-dark">
                Programas
              </h2>
            </div>

            <Link
              to="/programas"
              className="tfm-home-see-all tfm-home-see-all-dark"
            >
              Ver todos →
            </Link>
          </div>

          {programas.loading && <Loading label="Carregando programas…" />}

          {!programas.loading && programas.error && (
            <ErrorMessage
              message={programas.error}
              onRetry={programas.refetch}
            />
          )}

          {!programas.loading &&
            !programas.error &&
            mappedProgramas.length > 0 && (
              <ProgramCarousel items={mappedProgramas} />
            )}
        </div>
      </section>

      {/* =============================================================
          PROMOÇÃO / CAMPANHA
      ============================================================= */}

      <PromoBand />

      {/* =============================================================
          EQUIPE
      ============================================================= */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <div className="tfm-home-section-header">
            <div>
              <span className="tfm-eyebrow">Quem fala com você</span>
              <h2 className="tfm-section-title">Equipe</h2>
            </div>

            <Link to="/equipe" className="tfm-home-see-all">
              Conhecer todos →
            </Link>
          </div>

          {equipe.loading && <Loading label="Carregando equipe…" />}

          {!equipe.loading && equipe.error && (
            <ErrorMessage
              light
              message={equipe.error}
              onRetry={equipe.refetch}
            />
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

      {/* =============================================================
          NÚMEROS / INSTITUCIONAL
      ============================================================= */}

      <NumerosBand />

      {/* =============================================================
          REDES SOCIAIS
      ============================================================= */}

      <SocialBand />
    </>
  );
}
