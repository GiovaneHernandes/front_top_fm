import { PROMOCAO } from "../../config/radio";
import "./PromoBand.css";

/*
 * Faixa de promoção / campanha institucional.
 *
 * O conteúdo padrão vem de PROMOCAO (config/radio.js), mas todas as chaves
 * são props: no dia em que existir um endpoint de campanhas, basta passar
 * <PromoBand {...campanhaDaApi} /> e o layout continua o mesmo.
 *
 * Serve para show, evento, sorteio, ação comercial ou chamada de parceiro.
 */
export default function PromoBand({
  etiqueta = PROMOCAO.etiqueta,
  titulo = PROMOCAO.titulo,
  texto = PROMOCAO.texto,
  cta = PROMOCAO.cta,
  href = PROMOCAO.href,
  imagem = PROMOCAO.imagem,
}) {
  return (
    <section className="tfm-promo" aria-label={etiqueta}>
      <div
        className="tfm-promo-fundo"
        style={imagem ? { backgroundImage: `url("${imagem}")` } : undefined}
        aria-hidden="true"
      />

      <div className="tfm-promo-inner">
        <p className="tfm-promo-etiqueta">{etiqueta}</p>

        <h2 className="tfm-promo-titulo">{titulo}</h2>

        {texto && <p className="tfm-promo-texto">{texto}</p>}

        {href && (
          <a
            className="tfm-promo-cta"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {cta}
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
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </a>
        )}
      </div>
    </section>
  );
}
