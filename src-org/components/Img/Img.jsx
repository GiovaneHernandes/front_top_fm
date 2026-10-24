import { useState } from "react";

// Mostra a imagem da API quando existe; se não houver URL ou o carregamento
// falhar, mantém o mesmo bloco cinza que o layout já usava como placeholder.
export default function Img({ src, alt = "", className = "", style }) {
  const [falhou, setFalhou] = useState(false);

  if (!src || falhou) {
    return <div className={className} style={style} aria-hidden="true" />;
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
