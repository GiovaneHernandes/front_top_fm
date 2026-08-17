import { useEffect, useRef, useState } from "react";

/*
 * Entrada suave ao aparecer na viewport.
 *
 * Usa IntersectionObserver (API nativa) em vez de biblioteca de animação —
 * são ~20 linhas contra ~30 KB de dependência. O observer é desconectado no
 * primeiro cruzamento: o bloco anima uma vez e não fica sendo observado
 * durante o resto da rolagem.
 *
 * Quando o navegador não tem IntersectionObserver, o conteúdo já entra
 * visível — nunca fica invisível por falta de suporte.
 */
export default function Reveal({
  as: Tag = "div",
  className = "",
  delay = 0,
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisivel(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            setVisivel(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`tfm-reveal ${visivel ? "is-in" : ""} ${className}`.trim()}
      style={{ ...style, "--tfm-reveal-delay": `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
