import { useEffect, useRef, useState } from "react";
import { usePlayer } from "../../context/PlayerContext";
import henriqueJuliano from "./fotos/henrique-juliano.jpg";
import matheusKauan from "./fotos/matheus-kauan.jpg";
import simoneMendes from "./fotos/simone-mendes.jpg";
import maiaraMaraisa from "./fotos/maiara-maraisa.webp";
import anaCastela from "./fotos/ana-castela.jpg";
import luanSantana from "./fotos/luan-santana.jpg";
import luanPereira from "./fotos/luan-pereira.jpg";
import "./Hero.css";

const ARTISTAS = [
  {
    nome: "Henrique & Juliano",
    foto: henriqueJuliano,
    foco: "65% 35%",
    celular: "68% 35%",
  },
  {
    nome: "Matheus & Kauan",
    foto: matheusKauan,
    foco: "50% 30%",
    celular: "48% 25%",
  },
  {
    nome: "Simone Mendes",
    foto: simoneMendes,
    foco: "50% 35%",
    celular: "50% 35%",
  },
  {
    nome: "Maiara & Maraisa",
    foto: maiaraMaraisa,
    foco: "55% 28%",
    celular: "54% 25%",
  },
  {
    nome: "Ana Castela",
    foto: anaCastela,
    foco: "45% 28%",
    celular: "43% 28%",
  },
  {
    nome: "Luan Santana",
    foto: luanSantana,
    foco: "50% 45%",
    celular: "48% 42%",
  },
  {
    nome: "Luan Pereira",
    foto: luanPereira,
    foco: "50% 40%",
    celular: "48% 38%",
  },
];
const INTERVALO = 6500;
function Icone({ nome }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {nome === "play" && (
        <path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none" />
      )}
      {nome === "pause" && <path d="M8 5v14M16 5v14" strokeWidth="3" />}
      {nome === "anterior" && <path d="m14 6-6 6 6 6" />}
      {nome === "proximo" && <path d="m10 6 6 6-6 6" />}
    </svg>
  );
}
export default function Hero() {
  const { playing, buffering, erro, alternar, streamConfigurado } = usePlayer();
  const [atual, setAtual] = useState(0);
  const [destino, setDestino] = useState(0);
  const [solicitadas, setSolicitadas] = useState([0]);
  const [estado, setEstado] = useState({});
  const [automatico, setAutomatico] = useState(true);
  const [movimentoReduzido, setMovimentoReduzido] = useState(false);
  const [visivel, setVisivel] = useState(true);
  const [naTela, setNaTela] = useState(true);
  const [hover, setHover] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizarMovimento = () => {
      setMovimentoReduzido(media.matches);
      if (media.matches) setAutomatico(false);
    };
    const atualizarVisibilidade = () => setVisivel(!document.hidden);
    atualizarMovimento();
    atualizarVisibilidade();
    media.addEventListener("change", atualizarMovimento);
    document.addEventListener("visibilitychange", atualizarVisibilidade);
    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => setNaTela(entry.isIntersecting))
        : null;
    if (ref.current) observer?.observe(ref.current);
    return () => {
      media.removeEventListener("change", atualizarMovimento);
      document.removeEventListener("visibilitychange", atualizarVisibilidade);
      observer?.disconnect();
    };
  }, []);
  // A foto atual permanece visível enquanto a próxima carrega.
  useEffect(() => {
    const seguinte = (atual + 1) % ARTISTAS.length;
    setSolicitadas((lista) => [...new Set([...lista, destino, seguinte])]);
  }, [atual, destino]);
  useEffect(() => {
    if (estado[destino] === "pronta") setAtual(destino);
    if (estado[destino] === "erro") {
      for (let passo = 1; passo < ARTISTAS.length; passo++) {
        const candidato = (destino + passo) % ARTISTAS.length;
        if (estado[candidato] !== "erro") {
          setDestino(candidato);
          break;
        }
      }
    }
  }, [destino, estado]);
  const podeRodar =
    automatico && !movimentoReduzido && visivel && naTela && !hover;
  useEffect(() => {
    if (!podeRodar || estado[atual] !== "pronta" || destino !== atual) return;
    const timer = window.setTimeout(
      () => setDestino((atual + 1) % ARTISTAS.length),
      INTERVALO,
    );
    return () => window.clearTimeout(timer);
  }, [atual, destino, estado, podeRodar]);
  function navegar(passo) {
    setAutomatico(false);
    for (let offset = 1; offset < ARTISTAS.length; offset++) {
      const candidato =
        (atual + passo * offset + ARTISTAS.length) % ARTISTAS.length;
      if (estado[candidato] !== "erro") {
        setDestino(candidato);
        break;
      }
    }
  }
  function marcar(index, valor) {
    setEstado((anterior) => ({ ...anterior, [index]: valor }));
  }
  const conectando = buffering && !playing;
  const mensagem = !streamConfigurado
    ? "Transmissão indisponível no momento."
    : erro;
  const temAlternativa = ARTISTAS.some(
    (_, index) => index !== atual && estado[index] !== "erro",
  );
  return (
    <section
      ref={ref}
      className="tfm-artistas-hero"
      aria-label="Rádio Top FM"
      onFocusCapture={(event) => {
        if (!event.target.closest("[data-rotacao]")) setAutomatico(false);
      }}
    >
      <div className="tfm-artistas-fotos" aria-hidden="true">
        {ARTISTAS.map(
          (artista, index) =>
            solicitadas.includes(index) && (
              <img
                key={artista.foto}
                src={artista.foto}
                alt=""
                decoding="async"
                fetchpriority={index === 0 ? "high" : "low"}
                className={
                  atual === index && estado[index] === "pronta"
                    ? "is-active"
                    : ""
                }
                style={{
                  "--foto-posicao": artista.foco,
                  "--foto-mobile": artista.celular,
                }}
                onLoad={() => marcar(index, "pronta")}
                onError={() => marcar(index, "erro")}
              />
            ),
        )}
      </div>
      <div className="tfm-artistas-inner">
        <div className="tfm-artistas-texto">
          <h1>
            A Top que
            <br />
            toca você
          </h1>
          <button
            type="button"
            className="tfm-artistas-ouvir"
            onClick={alternar}
            disabled={!streamConfigurado || conectando}
          >
            <Icone nome={playing ? "pause" : "play"} />
            {playing
              ? "Pausar transmissão"
              : conectando
                ? "Conectando…"
                : "Ouvir ao vivo"}
          </button>
          {mensagem && (
            <p className="tfm-artistas-mensagem" role="status">
              {mensagem}
            </p>
          )}
        </div>
        <div className="tfm-artistas-rodape">
          <p
            className="tfm-artistas-nome"
            aria-live={automatico ? "off" : "polite"}
            aria-atomic="true"
          >
            {estado[atual] === "pronta" ? ARTISTAS[atual].nome : "Top FM"}
          </p>
          {temAlternativa && (
            <div
              className="tfm-artistas-controles"
              onMouseEnter={() => setHover(true)}
              onMouseLeave={() => setHover(false)}
              role="group"
              aria-label="Fotos dos artistas"
            >
              <button
                type="button"
                onClick={() => navegar(-1)}
                aria-label="Foto anterior"
              >
                <Icone nome="anterior" />
              </button>
              <button
                type="button"
                onClick={() => navegar(1)}
                aria-label="Próxima foto"
              >
                <Icone nome="proximo" />
              </button>
              {!movimentoReduzido && (
                <button
                  type="button"
                  data-rotacao
                  onClick={() => setAutomatico((valor) => !valor)}
                  aria-label={
                    automatico
                      ? "Pausar troca de fotos"
                      : "Retomar troca de fotos"
                  }
                >
                  <Icone nome={automatico ? "pause" : "play"} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
