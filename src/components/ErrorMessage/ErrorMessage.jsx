export default function ErrorMessage({
  message = "Não foi possível carregar os dados agora.",
  onRetry,
  light = false,
}) {
  return (
    <div
      role="status"
      style={{
        background: light ? "var(--tfm-light-surface)" : "var(--tfm-surface-2)",
        border: "1px solid " + (light ? "var(--tfm-light-border)" : "var(--tfm-border-soft)"),
        borderRadius: "var(--tfm-radius-lg)",
        padding: 24,
        fontSize: "var(--tfm-text-md)",
        color: light ? "var(--tfm-light-text-secondary)" : "var(--tfm-text-secondary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <span>{message}</span>
      {onRetry && (
        // Mesmo botão do resto do site: raio médio, caixa alta, 700.
        <button
          type="button"
          onClick={onRetry}
          style={{
            minHeight: 40,
            padding: "0 18px",
            background: "var(--tfm-red)",
            color: "#fff",
            border: "none",
            borderRadius: "var(--tfm-radius-md)",
            fontSize: "var(--tfm-text-xs)",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          Tentar de novo
        </button>
      )}
    </div>
  );
}
