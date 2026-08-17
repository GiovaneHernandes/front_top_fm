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

import {
  DIAS_SEMANA,
  INSTAGRAM_URL,
  SITE_URL,
} from "../../config/radio";

import { usePlayer } from "../../context/PlayerContext";

import NewsCard from "../../components/NewsCard/NewsCard";
import ProgramCarousel from "../../components/ProgramCarousel/ProgramCarousel";
import TeamCard from "../../components/TeamCard/TeamCard";
import WeeklySchedule from "../../components/WeeklySchedule/WeeklySchedule";
import NumerosBand from "../../components/NumerosBand/NumerosBand";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";

import "./Home.css";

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

  const {
    playing,
    alternar,
    streamConfigurado,
  } = usePlayer();

  /*
   * ------------------------------------------------------------------
   * Data atual
   * ------------------------------------------------------------------
   */

  const todayIdx = todayIndexSP();

  const todayLabel =
    DIAS_SEMANA[todayIdx];

  /*
   * ------------------------------------------------------------------
   * Categorias
   * ------------------------------------------------------------------
   */

  const catMap = useMemo(
    () =>
      mapaCategorias(
        categorias.data
      ),
    [categorias.data]
  );

  /*
   * ------------------------------------------------------------------
   * Notícias
   * ------------------------------------------------------------------
   */

  const mappedNews = (
    noticias.data || []
  ).map((n) => ({
    id: pick(
      n,
      ["id", "_id"]
    ),

    titulo: pick(
      n,
      ["titulo", "nome"],
      "Sem título"
    ),

    resumo: pick(
      n,
      [
        "resumo",
        "descricaoCurta",
        "subtitulo",
      ],
      ""
    ),

    categoria:
      nomeCategoria(
        n,
        catMap
      ),

    imagem:
      pickImagem(n),

    data: formatDate(
      pick(
        n,
        [
          "dataPublicacao",
          "createdAt",
          "data",
        ],
        ""
      )
    ),
  }));

  /*
   * Primeira notícia = destaque
   *
   * Próximas quatro = cards menores
   */

  const homeFeatured =
    mappedNews[0];

  const homeNewsPreview =
    mappedNews.slice(1, 5);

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

  const mappedProgramas = (
    programas.data || []
  ).map((p) => {
    const dias = pick(
      p,
      [
        "dias",
        "diasSemana",
      ],
      ""
    );

    const hi = formatHora(
      pick(
        p,
        [
          "horarioInicio",
          "horaInicio",
          "hora_inicio",
        ],
        ""
      )
    );

    const hf = formatHora(
      pick(
        p,
        [
          "horarioFim",
          "horaFim",
          "hora_fim",
        ],
        ""
      )
    );

    const titulo = pick(
      p,
      ["titulo", "nome"],
      "Programa"
    );

    const apresentador =
      pick(
        p,
        ["apresentador"],
        ""
      );

    const horario = [
      dias,

      hi && hf
        ? `${hi} às ${hf}`
        : "",
    ]
      .filter(Boolean)
      .join(" · ");

    return {
      id: pick(
        p,
        ["id", "_id"]
      ),

      /*
       * Campos do programa
       */

      titulo,

      apresentador,

      descricao: pick(
        p,
        [
          "descricao",
          "resumo",
        ],
        ""
      ),

      imagem:
        pickImagem(p),

      horario,

      /*
       * Campos compatíveis
       * com TeamCard
       */

      nome: titulo,

      cargo:
        apresentador ||
        horario ||
        "Programa Top FM",

      instagram: "",
    };
  });

  /*
   * ------------------------------------------------------------------
   * Equipe
   * ------------------------------------------------------------------
   */

  const mappedEquipe = (
    equipe.data || []
  )
    .slice(0, 4)
    .map((m) => ({
      id: pick(
        m,
        ["id", "_id"]
      ),

      nome: pick(
        m,
        ["nome"],
        "Membro da equipe"
      ),

      cargo: pick(
        m,
        [
          "cargo",
          "funcao",
        ],
        ""
      ),

      imagem:
        pickImagem(m),

      instagram: pick(
        m,
        ["instagram"],
        ""
      ),
    }));

  /*
   * ------------------------------------------------------------------
   * Programa no ar
   * ------------------------------------------------------------------
   */

  const agoraTitulo =
    agora?.data
      ? pick(
          agora.data,
          [
            "titulo",
            "nome",
          ]
        )
      : null;

  const agoraId =
    agora?.data
      ? pick(
          agora.data,
          [
            "programaId",
            "id",
            "_id",
          ],
          null
        )
      : null;

  /*
   * ------------------------------------------------------------------
   * Programação de hoje
   * ------------------------------------------------------------------
   */

  const mappedSemana = (
    semana.data || []
  )
    .map((p) => {
      const dia =
        normalizeDia(
          pick(
            p,
            [
              "diaSemana",
              "dia_semana",
              "dia",
            ],
            null
          )
        );

      const hi =
        formatHora(
          pick(
            p,
            [
              "horarioInicio",
              "hora_inicio",
              "inicio",
            ],
            ""
          )
        );

      const hf =
        formatHora(
          pick(
            p,
            [
              "horarioFim",
              "hora_fim",
              "fim",
            ],
            ""
          )
        );

      const programa =
        p.programa || {};

      return {
        id: pick(
          p,
          ["id", "_id"]
        ),

        programaId: pick(
          p,
          [
            "programaId",
            "programa_id",
          ],

          pick(
            programa,
            ["id", "_id"],
            null
          )
        ),

        dia,

        hi,

        titulo: pick(
          p,
          [
            "titulo",
            "nome",
          ],

          pick(
            programa,
            [
              "titulo",
              "nome",
            ],
            "Programa"
          )
        ),

        apresentador: pick(
          p,
          ["apresentador"],

          pick(
            programa,
            ["apresentador"],
            ""
          )
        ),

        imagem:
          pickImagem(p) ||
          pickImagem(programa),

        horario:
          hi && hf
            ? `${hi} – ${hf}`
            : hi || "",
      };
    })

    /*
     * Somente programação
     * correspondente ao dia atual
     */

    .filter(
      (item) =>
        item.dia === null ||
        item.dia === todayIdx
    )

    /*
     * Ordenação pelo horário
     */

    .sort(
      (a, b) =>
        String(
          a.hi
        ).localeCompare(
          String(b.hi)
        )
    );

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
          <span className="tfm-hero-live">
            <span className="tfm-hero-live-dot" />

            AO VIVO — 101,3 MHz Bauru
          </span>

          <h1 className="tfm-hero-title">
            A TOP QUE{" "}
            <span className="tfm-hero-title-accent">
              TOCA
            </span>{" "}
            VOCÊ
          </h1>

          <p className="tfm-hero-subtitle">
            Você em primeiro lugar
          </p>

          <button
            type="button"
            className="tfm-hero-cta"
            onClick={alternar}
            disabled={
              !streamConfigurado
            }
            title={
              streamConfigurado
                ? undefined
                : "URL do stream ainda não configurada"
            }
          >
            {playing
              ? "❚❚ Pausar"
              : "▶ Ouvir ao vivo"}
          </button>
        </div>
      </section>

      {/* =============================================================
          NOTÍCIAS
      ============================================================= */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <div className="tfm-home-section-header">
            <h2 className="tfm-section-title">
              Notícias
            </h2>

            <Link
              to="/noticias"
              className="tfm-home-see-all"
            >
              Ver todas →
            </Link>
          </div>

          {noticias.loading && (
            <Loading label="Carregando notícias…" />
          )}

          {!noticias.loading &&
            noticias.error && (
              <ErrorMessage
                light
                message={
                  noticias.error
                }
                onRetry={
                  noticias.refetch
                }
              />
            )}

          {!noticias.loading &&
            !noticias.error &&
            mappedNews.length ===
              0 && (
              <ErrorMessage
                light
                message="Nenhuma notícia publicada no momento."
              />
            )}

          {!noticias.loading &&
            !noticias.error &&
            homeFeatured && (
              <>
                <div
                  style={{
                    marginTop: 28,
                  }}
                >
                  <NewsCard
                    item={
                      homeFeatured
                    }
                    featured
                  />
                </div>

                <div className="tfm-home-news-grid">
                  {homeNewsPreview.map(
                    (item) => (
                      <NewsCard
                        key={
                          item.id
                        }
                        item={item}
                        compact
                      />
                    )
                  )}
                </div>
              </>
            )}
        </div>
      </section>

      {/* =============================================================
          NÚMEROS / INSTITUCIONAL
      ============================================================= */}

      <NumerosBand />

      {/* =============================================================
          PROGRAMAÇÃO DE HOJE
      ============================================================= */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <h2 className="tfm-section-title">
            Programação de hoje —{" "}
            {todayLabel}
          </h2>

          <div
            style={{
              marginTop: 24,
            }}
          >
            {semana.loading && (
              <Loading label="Carregando grade de hoje…" />
            )}

            {!semana.loading &&
              semana.error && (
                <ErrorMessage
                  light
                  message={
                    semana.error
                  }
                  onRetry={
                    semana.refetch
                  }
                />
              )}

            {!semana.loading &&
              !semana.error && (
                <WeeklySchedule
                  items={
                    mappedSemana
                  }
                  onAirId={
                    agoraId
                  }
                  onAirTitulo={
                    agoraTitulo
                  }
                />
              )}
          </div>
        </div>
      </section>

      {/* =============================================================
          PROGRAMAS
          Continua sendo CARROSSEL
      ============================================================= */}

      <section className="tfm-home-section">
        <div className="tfm-home-inner">
          <div className="tfm-home-section-header">
            <h2 className="tfm-section-title tfm-section-title-dark">
              Programas
            </h2>

            <Link
              to="/programas"
              className="tfm-home-see-all"
            >
              Ver todos →
            </Link>
          </div>

          {programas.loading && (
            <Loading label="Carregando programas…" />
          )}

          {!programas.loading &&
            programas.error && (
              <ErrorMessage
                message={
                  programas.error
                }
                onRetry={
                  programas.refetch
                }
              />
            )}

          {!programas.loading &&
            !programas.error &&
            mappedProgramas.length >
              0 && (
              <ProgramCarousel
                items={
                  mappedProgramas
                }
              />
            )}
        </div>
      </section>

      {/* =============================================================
          EQUIPE
      ============================================================= */}

      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <h2 className="tfm-section-title">
            Equipe
          </h2>

          {equipe.loading && (
            <Loading label="Carregando equipe…" />
          )}

          {!equipe.loading &&
            equipe.error && (
              <ErrorMessage
                light
                message={
                  equipe.error
                }
                onRetry={
                  equipe.refetch
                }
              />
            )}

          {!equipe.loading &&
            !equipe.error && (
              <div className="tfm-home-team-grid">
                {mappedEquipe.map(
                  (item) => (
                    <TeamCard
                      key={
                        item.id
                      }
                      item={
                        item
                      }
                      light
                    />
                  )
                )}
              </div>
            )}
        </div>
      </section>

      {/* =============================================================
          REDES SOCIAIS
      ============================================================= */}

      <section className="tfm-social-cta">
        <div className="tfm-home-inner tfm-social-cta-inner">
          <div>
            <h2 className="tfm-social-cta-title">
              Siga a Top FM Bauru
            </h2>

            <p className="tfm-social-cta-text">
              Acompanhe bastidores,
              promoções e flashes ao
              vivo direto do estúdio.
            </p>
          </div>

          <div className="tfm-social-cta-buttons">
            <a
              href={
                INSTAGRAM_URL
              }
              target="_blank"
              rel="noopener noreferrer"
              className="tfm-social-cta-btn"
            >
              Instagram —
              @TOPFMBAURU
            </a>

            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="tfm-social-cta-btn"
            >
              www.TOPFMBAURU.com.br
            </a>
          </div>
        </div>
      </section>
    </>
  );
}