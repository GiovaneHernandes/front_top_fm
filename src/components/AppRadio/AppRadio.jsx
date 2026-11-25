import { usePlayer } from "../../context/PlayerContext";
import "./AppRadio.css";

export default function AppRadio() {
  const {
    playing,
    buffering,
    erro,
    alternar,
    streamConfigurado,
  } = usePlayer();

  const conectando = buffering && !playing;

  const icone = (
    <span
      aria-hidden="true"
      className={playing ? "tfm-app-icone pausa" : "tfm-app-icone"}
    />
  );

  let textoBotao = "Ouvir pelo site";
  if (conectando) textoBotao = "Conectando…";
  if (playing) textoBotao = "Pausar rádio";

  return (
    <section className="tfm-app-radio" aria-labelledby="tfm-app-titulo">
      <div className="tfm-app-faixa">
        <div className="tfm-app-miolo">
          <div className="tfm-app-chamada">
            <p className="tfm-app-editoria">Aplicativo Top FM</p>

            <h2 id="tfm-app-titulo">
              A Top FM
              <br />
              na sua mão.
            </h2>

            <button
              type="button"
              className="tfm-app-ouvir"
              onClick={alternar}
              disabled={!streamConfigurado || conectando}
            >
              {icone}
              {textoBotao}
            </button>

            {(erro || !streamConfigurado) && (
              <p className="tfm-app-status" role="status">
                {erro || "Transmissão indisponível."}
              </p>
            )}
          </div>

          <div className="tfm-app-celular" aria-hidden="true">
            <div className="tfm-app-tela">
              <div className="tfm-app-ilha" />

              <div className="tfm-app-marca">
                <img src="/logo.png" alt="" loading="lazy" />
                <div>
                  <strong>Top FM</strong>
                  <small>101,3 FM · Bauru</small>
                </div>
              </div>

              <img
                className="tfm-app-estudio"
                src="/estudio.jpg"
                alt=""
                loading="lazy"
              />

              <div className="tfm-app-sintonia">
                <span />
                Rádio ao vivo
              </div>

              <strong className="tfm-app-frequencia">
                101,3 <small>FM</small>
              </strong>

              <div className="tfm-app-play">{icone}</div>
              <div className="tfm-app-gesto" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}