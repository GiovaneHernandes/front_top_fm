import { REDES_SOCIAIS } from "../../config/radio";
import "./SocialBand.css";

/*
 * Faixa de redes sociais do rodapé da home.
 *
 * As entradas vêm de REDES_SOCIAIS (config/radio.js). Qualquer rede ainda sem
 * URL cadastrada é filtrada fora — nada de link morto no ar. Para publicar
 * TikTok, YouTube ou WhatsApp, basta preencher a URL no config.
 */

const ICONES = {
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  tiktok: (
    <>
      <path d="M15 3v10.5a4 4 0 1 1-3.2-3.92" />
      <path d="M15 3a5.5 5.5 0 0 0 5.5 5.5" />
    </>
  ),
  youtube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10.5 9.2 5 2.8-5 2.8z" fill="currentColor" stroke="none" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M21 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.6-4.9A8.4 8.4 0 1 1 21 11.6z" />
      <path d="M8.9 9c.3 2.6 2.4 4.7 5 5l1-1.4 1.8.8" />
    </>
  ),
  site: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.4 9h17.2M3.4 15h17.2" />
      <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z" />
    </>
  ),
};

export default function SocialBand({
  titulo = "Siga a Top FM Bauru",
  texto = "Bastidores, promoções e flashes ao vivo direto do estúdio — 101,3 MHz.",
  redes = REDES_SOCIAIS,
}) {
  const ativas = (redes || []).filter((rede) => !!rede.href);

  if (!ativas.length) return null;

  return (
    <section className="tfm-social" aria-label="Redes sociais da Top FM Bauru">
      <div className="tfm-social-inner">
        <div className="tfm-social-cabecalho">
          <span className="tfm-eyebrow">Redes sociais</span>
          <h2 className="tfm-social-titulo">{titulo}</h2>
          <p className="tfm-social-texto">{texto}</p>
        </div>

        <div
          className="tfm-social-grid"
          style={{ "--tfm-social-n": ativas.length }}
        >
          {ativas.map((rede) => (
            <a
              key={rede.id}
              className={`tfm-social-card tfm-social-card--${rede.id}`}
              href={rede.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="tfm-social-icone" aria-hidden="true">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {ICONES[rede.id] || ICONES.site}
                </svg>
              </span>

              <span className="tfm-social-nome">{rede.nome}</span>
              <span className="tfm-social-handle">{rede.handle}</span>
              {rede.descricao && (
                <span className="tfm-social-descricao">{rede.descricao}</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
