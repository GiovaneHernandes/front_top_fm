import { useEffect, useState } from "react";
import Bastidores from "../../components/Bastidores/Bastidores";
import "./QuemSomos.css";

// Altere os caminhos quando conseguir as novas imagens.
const BANNER = "/estudio.jpg";

const FOTOS = [
  {
    src: "/estudio.jpg",
    alt: "Estúdio da Top FM Bauru",
  },
  {
    src: "/on-air.jpg",
    alt: "Bastidores da Top FM",
  },
];

const MAPA = "/cobertura.png";

const DIFERENCIAIS = [
  {
    titulo: "Perto dos artistas",
    texto:
      "Entrevistas e encontros com grandes nomes da música sertaneja.",
  },
  {
    titulo: "Presente na região",
    texto:
      "Cobertura de shows, eventos e flashes ao vivo em estabelecimentos parceiros.",
  },
  {
    titulo: "O ouvinte participa",
    texto:
      "Promoções, prêmios e experiências exclusivas nos camarins dos artistas.",
  },
  {
    titulo: "Além do rádio",
    texto:
      "Transmissão simultânea pelo rádio, internet e redes sociais.",
  },
];

function GaleriaHistoria() {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [falhas, setFalhas] = useState([]);

  const fotos = FOTOS.filter(
    (foto) => foto.src && !falhas.includes(foto.src)
  );

  const quantidade = fotos.length;
  const indice = quantidade ? atual % quantidade : 0;

  useEffect(() => {
    if (quantidade < 2 || pausado) return;

    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (media.matches) return;

    const timer = window.setInterval(() => {
      setAtual((anterior) => (anterior + 1) % quantidade);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [quantidade, pausado]);

  function mover(direcao) {
    if (!quantidade) return;

    setAtual((anterior) =>
      (anterior + direcao + quantidade) % quantidade
    );
  }

  return (
    <div
      className="tfm-qs-galeria"
      role="region"
      aria-label="Fotos da história da Top FM"
      aria-roledescription="carrossel"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocusCapture={() => setPausado(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPausado(false);
        }
      }}
    >
      {fotos.map((foto, i) => (
        <img
          key={foto.src}
          src={foto.src}
          alt={foto.alt}
          className={i === indice ? "ativa" : ""}
          aria-hidden={i !== indice}
          decoding="async"
          onError={() =>
            setFalhas((anteriores) =>
              [...new Set([...anteriores, foto.src])]
            )
          }
        />
      ))}

      {quantidade === 0 && (
        <div className="tfm-qs-sem-foto">
          TOP FM
        </div>
      )}

      {quantidade > 1 && (
        <>
          <button
            type="button"
            className="tfm-qs-seta tfm-qs-anterior"
            onClick={() => mover(-1)}
            aria-label="Foto anterior"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className="tfm-qs-seta tfm-qs-proxima"
            onClick={() => mover(1)}
            aria-label="Próxima foto"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          <div className="tfm-qs-pontos">
            {fotos.map((foto, i) => (
              <button
                key={foto.src}
                type="button"
                className={i === indice ? "ativo" : ""}
                onClick={() => setAtual(i)}
                aria-label={`Mostrar foto ${i + 1}`}
                aria-current={i === indice ? "true" : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function QuemSomos() {
  return (
    <div className="tfm-qs">


      {/* BANNER INSTITUCIONAL */}

      <section
        className="tfm-qs-banner"
        style={{
          backgroundImage: `url("${BANNER}")`,
        }}
      >
        <div className="tfm-qs-banner-conteudo">
          <h2>Uma história feita com você</h2>

          <p>
            Desde 2004, a trilha sonora de Bauru e região.
          </p>
        </div>
      </section>

      {/* NOSSA HISTÓRIA */}

      <section className="tfm-qs-historia">
        <div className="tfm-qs-container">

          <div className="tfm-qs-titulo">
            <h2>Nossa história</h2>

            <p>
              Dos clássicos aos sucessos de hoje, o sertanejo
              na frequência 101,3 FM.
            </p>
          </div>

          <div className="tfm-qs-historia-grid">

            <GaleriaHistoria />

            <div className="tfm-qs-historia-texto">
              <p>
                A Top FM Bauru está no ar desde 2004, transmitindo
                pela frequência 101,3 MHz e também pela internet,
                com uma programação dedicada à música sertaneja.
              </p>

              <p>
                Ao longo da nossa trajetória, acompanhamos as
                transformações do sertanejo sem deixar de lado
                suas raízes. Os grandes sucessos da atualidade
                dividem espaço com os clássicos das décadas de
                80 e 90 e com o tradicional sertanejo raiz.
              </p>

              <p>
                Nossa missão é fazer a diferença na vida dos
                ouvintes e dos artistas. Mantemos as portas do
                estúdio abertas para os grandes nomes do gênero
                e participamos dos principais shows e eventos
                da região.
              </p>

              <p>
                A proximidade com o público faz parte da nossa
                identidade. Por meio de promoções, prêmios,
                entrevistas e transmissões externas, levamos
                a experiência da rádio para além do estúdio.
              </p>

              <p>
                Hoje, a Top FM acompanha seus ouvintes pelo
                rádio, pela internet e pelas redes sociais,
                mantendo o compromisso que sempre nos guiou.
              </p>

              <strong>
                Top FM. Você em primeiro lugar.
              </strong>
            </div>

          </div>
        </div>
      </section>

      {/* COBERTURA */}

      <section className="tfm-qs-cobertura">
        <div className="tfm-qs-container">

          <div className="tfm-qs-cobertura-grid">

            <div className="tfm-qs-cobertura-texto">

              <h2>Área de cobertura</h2>

              <p>
                O sinal da Top FM alcança 92 municípios,
                passando por Bauru, Marília, Jaú, Lins,
                Avaré e Ourinhos, no centro-oeste paulista.
                A cobertura chega também a Jacarezinho e
                Ribeirão Claro, no Paraná.
              </p>

              <div className="tfm-qs-numeros">
                <div>
                  <strong>92</strong>
                  <span>Cidades cobertas</span>
                </div>

                <div>
                  <strong>+2 milhões</strong>
                  <span>Habitantes na área de cobertura</span>
                </div>

                <div>
                  <strong>+350 mil h</strong>
                  <span>De conteúdo disponível</span>
                </div>
              </div>

            </div>

            <img
              src={MAPA}
              alt="Mapa da cobertura da Top FM Bauru"
              className="tfm-qs-mapa"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />

          </div>
        </div>
      </section>

      {/* DIFERENCIAIS */}

      <section className="tfm-qs-diferenciais">
        <div className="tfm-qs-container">

          <div className="tfm-qs-titulo">
            <h2>Nossos diferenciais</h2>

            <p>
              Dentro e fora do estúdio, sempre perto de você.
            </p>
          </div>

          <div className="tfm-qs-diferenciais-grid">
            {DIFERENCIAIS.map((item) => (
              <article key={item.titulo}>
                <h3>{item.titulo}</h3>
                <p>{item.texto}</p>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* BASTIDORES */}

      <div className="tfm-qs-container tfm-qs-bastidores">
        <Bastidores />
      </div>

    </div>
  );
}