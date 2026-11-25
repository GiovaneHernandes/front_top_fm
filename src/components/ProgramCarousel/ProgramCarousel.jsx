import { useCallback, useEffect, useRef, useState } from "react";
import ProgramCard from "../ProgramCard/ProgramCard";
import TeamCard from "../TeamCard/TeamCard";
import "./ProgramCarousel.css";
import "./EquipeCarousel.css";

function visiveisPara(largura) {
  if (largura >= 1400) return 4;
  if (largura >= 1060) return 3;
  if (largura >= 700) return 2;
  return 1;
}

export default function ProgramCarousel({
  items = [],
  intervalo = 4000,
  modoEquipe = false,
}) {
  const [capacidade, setCapacidade] = useState(() =>
    visiveisPara(typeof window === "undefined" ? 1280 : window.innerWidth)
  );

  const [indice, setIndice] = useState(0);
  const [comPonteiro, setComPonteiro] = useState(false);
  const [comFoco, setComFoco] = useState(false);

  const [abaOculta, setAbaOculta] = useState(
    () => typeof document !== "undefined" && document.hidden
  );

  const [semMovimento, setSemMovimento] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  const arrasteRef = useRef(null);

  // Com dois ou mais integrantes, reserva um fora da tela
  // para que seja possível avançar mesmo em um desktop largo.
  const porVez = modoEquipe
    ? Math.min(capacidade, Math.max(1, items.length - 1))
    : capacidade;

  const ultimo = Math.max(0, items.length - porVez);
  const atual = Math.min(indice, ultimo);
  const temControles = ultimo > 0;

  const avancar = useCallback(() => {
    setIndice((anterior) => (anterior >= ultimo ? 0 : anterior + 1));
  }, [ultimo]);

  const voltar = useCallback(() => {
    setIndice((anterior) => {
      const posicao = Math.min(anterior, ultimo);
      return posicao === 0 ? ultimo : posicao - 1;
    });
  }, [ultimo]);

  useEffect(() => {
    function redimensionar() {
      setCapacidade(visiveisPara(window.innerWidth));
    }

    window.addEventListener("resize", redimensionar);
    return () => window.removeEventListener("resize", redimensionar);
  }, []);

  useEffect(() => {
    setIndice((anterior) => Math.min(anterior, ultimo));
  }, [ultimo]);

  useEffect(() => {
    function atualizarVisibilidade() {
      setAbaOculta(document.hidden);
    }

    document.addEventListener("visibilitychange", atualizarVisibilidade);
    return () =>
      document.removeEventListener("visibilitychange", atualizarVisibilidade);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    function atualizarMovimento() {
      setSemMovimento(media.matches);
    }

    media.addEventListener("change", atualizarMovimento);
    return () => media.removeEventListener("change", atualizarMovimento);
  }, []);

  useEffect(() => {
    if (
      !temControles ||
      comPonteiro ||
      comFoco ||
      abaOculta ||
      semMovimento
    ) {
      return;
    }

    const timer = window.setInterval(avancar, intervalo);
    return () => window.clearInterval(timer);
  }, [
    temControles,
    comPonteiro,
    comFoco,
    abaOculta,
    semMovimento,
    avancar,
    intervalo,
  ]);

  function iniciarArraste(event) {
    if (!event.isPrimary || event.button !== 0) return;

    arrasteRef.current = {
      x: event.clientX,
      y: event.clientY,
    };
  }

  function finalizarArraste(event) {
    const inicio = arrasteRef.current;
    arrasteRef.current = null;

    if (!inicio || !temControles) return;

    const dx = event.clientX - inicio.x;
    const dy = event.clientY - inicio.y;

    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;

    if (dx < 0) avancar();
    else voltar();
  }

  if (items.length === 0) return null;

  return (
    <div
      className={
        modoEquipe ? "tfm-carousel tfm-equipe-carousel" : "tfm-carousel"
      }
      style={modoEquipe ? { "--tfm-n": porVez } : undefined}
      role="region"
      aria-roledescription="carrossel"
      aria-label={modoEquipe ? "Equipe da Top FM" : "Programas da Top FM"}
      onMouseEnter={() => setComPonteiro(!modoEquipe)}
      onMouseLeave={() => setComPonteiro(false)}
      onFocusCapture={(event) => {
        const focoNoCard = Boolean(event.target.closest(".tfm-carousel-slide"));
        setComFoco(!modoEquipe || focoNoCard);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setComFoco(false);
        }
      }}
    >
      <div
        className="tfm-carousel-viewport"
        onPointerDown={iniciarArraste}
        onPointerUp={finalizarArraste}
        onPointerCancel={() => {
          arrasteRef.current = null;
        }}
      >
        <div
          className="tfm-carousel-track"
          style={{ "--tfm-i": atual, "--tfm-n": porVez }}
          aria-live="off"
        >
          {items.map((item, posicao) => {
            const foraDaTela = posicao < atual || posicao >= atual + porVez;

            return (
              <div
                key={item.id}
                className="tfm-carousel-slide"
                inert={foraDaTela ? "" : undefined}
              >
                {modoEquipe ? (
                  <TeamCard item={item} light />
                ) : (
                  <ProgramCard item={item} />
                )}
              </div>
            );
          })}
        </div>
      </div>

            {temControles && (
        <div className="tfm-carousel-controles">
          <div className="tfm-carousel-pontos">
            {Array.from({ length: ultimo + 1 }, (_, posicao) => (
              <button
                key={posicao}
                type="button"
                className={`tfm-carousel-ponto ${posicao === atual ? "ativo" : ""}`}
                aria-label={
                  modoEquipe
                    ? `Ver equipe a partir de ${items[posicao].nome}`
                    : `Ir para o programa ${posicao + 1}`
                }
                aria-current={posicao === atual ? "true" : undefined}
                onClick={() => setIndice(posicao)}
              />
            ))}
          </div>

          <div className="tfm-carousel-setas">
            <button
              type="button"
              className="tfm-carousel-seta"
              aria-label={modoEquipe ? "Integrante anterior" : "Programa anterior"}
              onClick={voltar}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>

            <button
              type="button"
              className="tfm-carousel-seta"
              aria-label={modoEquipe ? "Próximo integrante" : "Próximo programa"}
              onClick={avancar}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}