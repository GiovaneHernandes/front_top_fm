import { useEffect, useRef, useState } from "react";

import henriqueJuliano from "./fotos/henrique-juliano.jpg";
import matheusKauan from "./fotos/matheus-kauan.jpg";
import simoneMendes from "./fotos/simone-mendes.jpg";
import maiaraMaraisa from "./fotos/maiara-maraisa.webp";
import anaCastela from "./fotos/ana-castela.jpg";
import luanSantana from "./fotos/luan-santana.jpg";
import luanPereira from "./fotos/luan-pereira.jpg";
import { usePlayer } from "../../context/PlayerContext";

import "./Hero.css";

const INTERVALO = 6500;

const ARTISTAS = [
  { foto: simoneMendes, foco: "50% 35%", celular: "50% 35%" },
  { foto: henriqueJuliano, foco: "65% 35%", celular: "68% 35%" },
  { foto: maiaraMaraisa, foco: "55% 28%", celular: "54% 25%" },
  { foto: matheusKauan, foco: "50% 30%", celular: "48% 25%" },
  { foto: anaCastela, foco: "45% 28%", celular: "43% 28%" },
  { foto: luanSantana, foco: "50% 45%", celular: "48% 42%" },
  { foto: luanPereira, foco: "50% 40%", celular: "48% 38%" },
];

export default function Hero() {
  const ref = useRef(null);
  const { playing, buffering, alternar, streamConfigurado } = usePlayer();
  const conectando = buffering && !playing;

  const [atual, setAtual] = useState(0);
  const [destino, setDestino] = useState(0);
  const [solicitadas, setSolicitadas] = useState([0]);
  const [estado, setEstado] = useState({});

  const [movimentoReduzido, setMovimentoReduzido] = useState(false);
  const [visivel, setVisivel] = useState(true);
  const [naTela, setNaTela] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    function atualizarMovimento() {
      setMovimentoReduzido(media.matches);
    }

    function atualizarVisibilidade() {
      setVisivel(!document.hidden);
    }

    atualizarMovimento();
    atualizarVisibilidade();

    media.addEventListener("change", atualizarMovimento);
    document.addEventListener("visibilitychange", atualizarVisibilidade);

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entrada]) => {
            setNaTela(entrada.isIntersecting);
          })
        : null;

    if (ref.current) observer?.observe(ref.current);

    return () => {
      media.removeEventListener("change", atualizarMovimento);
      document.removeEventListener("visibilitychange", atualizarVisibilidade);
      observer?.disconnect();
    };
  }, []);

  // Prepara a próxima foto enquanto a atual ainda está na tela.
  useEffect(() => {
    const seguinte = (atual + 1) % ARTISTAS.length;

    setSolicitadas((lista) => {
      if (lista.includes(destino) && lista.includes(seguinte)) return lista;
      return [...new Set([...lista, destino, seguinte])];
    });
  }, [atual, destino]);

  useEffect(() => {
    if (estado[destino] === "pronta") {
      setAtual(destino);
      return;
    }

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

  useEffect(() => {
    if (
      movimentoReduzido ||
      !visivel ||
      !naTela ||
      estado[atual] !== "pronta" ||
      destino !== atual
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setDestino((atual + 1) % ARTISTAS.length);
    }, INTERVALO);

    return () => window.clearTimeout(timer);
  }, [atual, destino, estado, movimentoReduzido, visivel, naTela]);

  function marcar(indice, valor) {
    setEstado((anterior) => ({ ...anterior, [indice]: valor }));
  }

  return (
    <section
      ref={ref}
      className="tfm-artistas-hero"
      aria-labelledby="tfm-hero-titulo"
    >
      <div className="tfm-artistas-fotos" aria-hidden="true">
        {ARTISTAS.map((artista, indice) => {
          if (!solicitadas.includes(indice)) return null;

          return (
            <img
              key={artista.foto}
              src={artista.foto}
              alt=""
              decoding="async"
              fetchpriority={indice === 0 ? "high" : "low"}
              className={
                atual === indice && estado[indice] === "pronta"
                  ? "is-active"
                  : ""
              }
              style={{
                "--foto-posicao": artista.foco,
                "--foto-mobile": artista.celular,
              }}
              onLoad={() => marcar(indice, "pronta")}
              onError={() => marcar(indice, "erro")}
            />
          );
        })}
      </div>

      <div className="tfm-artistas-inner">
        <div className="tfm-artistas-texto">
          <h1
            id="tfm-hero-titulo"
            className="tfm-hero-slogan"
            aria-label="Top FM - 101.3. Você em primeiro lugar!"
          >
            <span className="tfm-slogan-radio">TOP FM - 101.3</span>
            <span className="tfm-slogan-chamada">VOCÊ EM</span>
            <span className="tfm-slogan-destaque">1º LUGAR!</span>
          </h1>
          <button
  type="button"
  className="tfm-artistas-ouvir"
  onClick={alternar}
  disabled={!streamConfigurado || conectando}
>
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    {playing ? (
      <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
    ) : (
      <path d="M7 4v16l14-8z" />
    )}
  </svg>

  {playing ? "Pausar transmissão" : conectando ? "Conectando…" : "Ouvir ao vivo"}
</button>
        </div>
        
      </div>
    </section>
  );
}