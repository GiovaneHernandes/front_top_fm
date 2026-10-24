import NewsCard from "../NewsCard/NewsCard";
import Reveal from "../Reveal/Reveal";
import "./Destaques.css";

/*
 * Destaques: manchete + até cinco linhas ao lado.
 *
 * O mesmo bloco abre a home e a página de Notícias. Com poucas notícias a
 * coluna lateral só encolhe; com uma só, a manchete fica sozinha numa
 * largura de leitura, sem esticar a foto pela tela inteira.
 *
 * `itens` já deve vir ordenado (mais recente primeiro) e mapeado por
 * mapearNoticia() — ver utils/format.js.
 */
export default function Destaques({ itens = [] }) {
  const [lead, ...resto] = itens;
  if (!lead) return null;

  const linhas = resto.slice(0, 5);

  return (
    <div className={`tfm-destaques ${linhas.length ? "" : "is-solo"}`.trim()}>
      <Reveal className="tfm-destaques-lead">
        <NewsCard item={lead} variant="lead" />
      </Reveal>

      {linhas.length > 0 && (
        <div className="tfm-destaques-lista">
          {linhas.map((item, i) => (
            <Reveal key={item.id} delay={60 + i * 50}>
              <NewsCard item={item} variant="row" />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
