// Mesmo padrão dos rótulos do site (mono, caixa alta). A prop `light` já era
// passada por várias páginas, mas era ignorada: o cinza-claro do texto sumia
// sobre o fundo claro.
export default function Loading({ label = "Carregando…", light = false }) {
  return (
    <p
      role="status"
      style={{
        margin: 0,
        padding: "24px 0",
        fontFamily: "var(--tfm-font-mono)",
        fontSize: "var(--tfm-text-xs)",
        letterSpacing: "var(--tfm-tracking-wide)",
        textTransform: "uppercase",
        color: light ? "var(--tfm-light-text-muted)" : "var(--tfm-text-secondary)",
      }}
    >
      {label}
    </p>
  );
}
