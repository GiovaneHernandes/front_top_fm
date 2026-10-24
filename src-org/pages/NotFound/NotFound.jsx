import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section style={{ maxWidth: 720, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
      <h1 style={{ fontFamily: "var(--tfm-font-display)", fontSize: 64, margin: 0 }}>404</h1>
      <p style={{ color: "var(--tfm-text-secondary)", fontSize: 18 }}>
        Essa página não existe — ou saiu do ar.
      </p>
      <Link to="/" style={{ fontWeight: 700 }}>
        ← Voltar para a home
      </Link>
    </section>
  );
}
