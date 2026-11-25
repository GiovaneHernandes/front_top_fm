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
        <button
          type="button"
          onClick={onRetry}
          style={{
            background: "var(--tfm-red)",
            color: "#fff",
            border: "none",
            borderRadius: "var(--tfm-radius-pill)",
            padding: "8px 18px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Tentar de novo
        </button>
      )}
    </div>
  );
}
