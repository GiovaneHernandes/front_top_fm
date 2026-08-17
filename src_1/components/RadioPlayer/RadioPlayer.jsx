import { usePlayer } from "../../context/PlayerContext";
import { pick, pickImagem } from "../../utils/format";
import Img from "../Img/Img";
import "./RadioPlayer.css";

// O <audio> mora no PlayerProvider — aqui é só a barra.
// Trocar o programa no ar nunca reinicia a transmissão.
export default function RadioPlayer({ agora }) {
  const { playing, buffering, erro, volume, setVolume, alternar, streamConfigurado } = usePlayer();

  const programa = agora?.data;
  const temPrograma = !!(programa && pick(programa, ["titulo", "nome"]));
  const titulo = temPrograma ? pick(programa, ["titulo", "nome"]) : "Top FM Bauru";
  const subtitulo = temPrograma
    ? pick(programa, ["apresentador"], "101,3 MHz")
    : "101,3 MHz — Programação musical";
  const capa = temPrograma ? pickImagem(programa) : "";

  const legenda = erro || (!streamConfigurado ? "Stream não configurado" : subtitulo);

  return (
    <div className="tfm-player">
      <div className="tfm-player-inner">
        <button
          type="button"
          aria-label={playing ? "Pausar transmissão" : "Ouvir ao vivo"}
          onClick={alternar}
          disabled={!streamConfigurado}
          title={streamConfigurado ? undefined : "URL do stream ainda não configurada"}
          className="tfm-player-btn"
        >
          {playing ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>

        {/* Igual ao header: só diz "no ar" quando o áudio está mesmo tocando. */}
        <div className={`tfm-player-status ${playing ? "tfm-player-status--no-ar" : ""}`}>
          <span className="tfm-player-status-dot" />
          <span>{buffering ? "Conectando" : playing ? "No ar" : "Em pausa"}</span>
        </div>

        {capa ? (
          <Img src={capa} alt="" className="tfm-player-thumb" />
        ) : (
          <div className="tfm-player-thumb" />
        )}

        <div className="tfm-player-info">
          <div className="tfm-player-title">{titulo}</div>
          <div className={`tfm-player-subtitle ${erro ? "tfm-player-subtitle--erro" : ""}`}>{legenda}</div>
        </div>

        <div className="tfm-player-volume">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--tfm-text-muted)" }}><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  );
}