import { useState } from "react";

// Mostra a imagem da API quando existe. Sem URL, ou se o arquivo falhar, o
// bloco vira o selo da marca (grafite + logo) em vez de um retângulo cinza.
// O tamanho continua vindo da className, então nenhum card muda de altura.
// `semLogo` mantém o bloco vazio — útil em miniaturas muito pequenas.
export default function Img({ src, alt = "", className = "", style, semLogo = false }) {
  const [falhou, setFalhou] = useState(false);

  if (!src || falhou) {
    return (
      <div className={`tfm-img-vazia ${className}`.trim()} style={style} aria-hidden="true">
        {!semLogo && <img src="/logo.png" alt="" className="tfm-img-vazia-logo" />}
      </div>
    );
  }

  return (
    <div className={className} style={{ ...style, overflow: "hidden" }}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFalhou(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </div>
  );
}
