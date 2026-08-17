import { pick, pickImagem, formatHora } from "../../utils/format";
import { usePlayer } from "../../context/PlayerContext";
import Img from "../Img/Img";
import Equalizer from "../Equalizer/Equalizer";
import Loading from "../Loading/Loading";
import "./OnAirBand.css";

/*
 * Faixa "No ar agora".
 *
 * Lê o mesmo objeto `agora` que já circula pelo App (hook useAgora, que se
 * atualiza sozinho a cada 45s) e comanda o áudio pelo PlayerContext — não
 * existe player novo aqui, é o mesmo <audio> que vive no PlayerProvider.
 *
 * Quando não há programa no horário, a faixa não some: vira a chamada da
 * programação musical, que também é conteúdo no ar.
 */
export default function OnAirBand({ agora, diaLabel }) {
  const { playing, buffering, alternar, streamConfigurado } = usePlayer();

  const programa = agora?.data;
  const titulo = programa ? pick(programa, ["titulo", "nome"], "") : "";
  const temPrograma = !!titulo;

  const apresentador = temPrograma
    ? pick(programa, ["apresentador"], "")
    : "";

  const horario = temPrograma
    ? [
        formatHora(
          pick(programa, ["horarioInicio", "horaInicio", "hora_inicio", "inicio"], "")
        ),
        formatHora(
          pick(programa, ["horarioFim", "horaFim", "hora_fim", "fim"], "")
        ),
      ]
        .filter(Boolean)
        .join(" — ")
    : "";

  const imagem = temPrograma ? pickImagem(programa) : "";

  const rotuloBotao = !streamConfigurado
    ? "Stream não configurado"
    : buffering
    ? "Conectando…"
    : playing
    ? "Pausar transmissão"
    : "Ouvir agora";

  return (
    <section className="tfm-onair" aria-label="No ar agora">
      <div className="tfm-onair-inner">
        <div className="tfm-onair-conteudo">
          <p className="tfm-onair-eyebrow">
            <span className="tfm-onair-dot" aria-hidden="true" />
            Ao vivo
            <span className="tfm-onair-freq tfm-num">101,3 MHz</span>
          </p>

          {agora?.loading && !temPrograma ? (
            <Loading label="Carregando programação ao vivo…" />
          ) : (
            <>
              <h2 className="tfm-onair-titulo">
                {temPrograma ? titulo : "Programação musical Top FM"}
              </h2>

              <p className="tfm-onair-apresentador">
                {temPrograma && apresentador
                  ? `com ${apresentador}`
                  : "Seleção musical sem interrupções, direto do estúdio."}
              </p>

              <div className="tfm-onair-meta">
                {diaLabel && (
                  <span className="tfm-onair-meta-item">{diaLabel}</span>
                )}
                {horario && (
                  <span className="tfm-onair-meta-item tfm-num">{horario}</span>
                )}
              </div>
            </>
          )}

          <div className="tfm-onair-acoes">
            <button
              type="button"
              className={`tfm-onair-btn ${playing ? "is-playing" : ""}`.trim()}
              onClick={alternar}
              disabled={!streamConfigurado}
              title={
                streamConfigurado
                  ? undefined
                  : "URL do stream ainda não configurada"
              }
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
              {rotuloBotao}
            </button>

            <span
              className={`tfm-onair-sinal ${playing ? "is-playing" : ""}`.trim()}
            >
              <Equalizer ativo={playing} barras={5} />
              {playing ? "Transmitindo" : "Em pausa"}
            </span>
          </div>
        </div>

        <div className="tfm-onair-arte">
          <Img
            src={imagem}
            alt={temPrograma ? titulo : "Estúdio da Top FM Bauru"}
            className="tfm-onair-arte-img"
          />
          <span className="tfm-onair-arte-tag">No ar</span>
        </div>
      </div>
    </section>
  );
}
