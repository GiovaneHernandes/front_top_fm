import "./NumerosBand.css";

// Dados do Mídia Kit Top FM 2026 (fonte IBGE para população).
const NUMEROS = [
  { valor: "101,3", unidade: "MHz", rotulo: "Frequência em Bauru" },
  { valor: "92", rotulo: "Municípios no alcance do sinal" },
  { valor: "2", unidade: "milhões", rotulo: "Habitantes cobertos" },
  { valor: "2004", rotulo: "No ar desde" },
];

export default function NumerosBand() {
  return (
    <section className="tfm-numeros" aria-label="A Top FM em números">
      <div className="tfm-numeros-inner">
        <p className="tfm-numeros-eyebrow">A Top FM em números</p>
        <div className="tfm-numeros-grid">
          {NUMEROS.map((n) => (
            <div className="tfm-numero" key={n.rotulo}>
              <div className="tfm-numero-valor">
                {n.valor}
                {n.unidade && <span className="tfm-numero-unidade">{n.unidade}</span>}
              </div>
              <div className="tfm-numero-rotulo">{n.rotulo}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}