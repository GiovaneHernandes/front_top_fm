import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useColunistasPublicos from "../../hooks/useColunistasPublicos";
import { buscarColunistas } from "../../services/colunistas.js";
import "./ColunistasPublicos.css";

const POR_PAGINA = 12;

export function ordenarMaterias(itens = []) {
  const tempo = (noticia) => {
    const valor = Date.parse(noticia.createdAt || "");
    return Number.isFinite(valor) ? valor : -Infinity;
  };
  return [...itens].filter(Boolean).sort((a, b) => {
    const primeiro = tempo(a);
    const segundo = tempo(b);
    return primeiro === segundo ? 0 : primeiro > segundo ? -1 : 1;
  });
}

export function RecursoColunistas({ slug, children }) {
  const recurso = useColunistasPublicos(slug);
  if (recurso.loading) {
    return <p className="tfm-autores-estado" role="status">{slug === undefined ? "Carregando colunistas…" : "Carregando perfil…"}</p>;
  }
  if (recurso.error) {
    return (
      <div className="tfm-autores-estado" role="alert">
        <p>{recurso.error}</p>
        {!recurso.notFound && <button type="button" onClick={recurso.refetch}>Tentar novamente</button>}
      </div>
    );
  }
  return children(recurso.data);
}

export function FotoColunista({ autor }) {
  const [falhou, setFalhou] = useState(null);
  const foto = typeof autor.foto === "string" ? autor.foto : "";
  const iniciais = String(autor.nome || "").trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("");
  if (!foto || falhou === foto) {
    return <span className="tfm-autor-foto tfm-autor-foto--vazia" aria-hidden="true">{iniciais}</span>;
  }
  return <img className="tfm-autor-foto" src={foto} alt="" loading="lazy" onError={() => setFalhou(foto)} />;
}

function Seta({ voltar = false }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={voltar ? "m14 6-6 6 6 6" : "m10 6 6 6-6 6"} />
    </svg>
  );
}

function Vitrine({ autores }) {
  const faixaRef = useRef(null);
  const [pagina, setPagina] = useState(0);
  const [chamadas, setChamadas] = useState({});
  const [tentativa, setTentativa] = useState(0);
  const total = Math.ceil(autores.length / POR_PAGINA);
  const atual = Math.min(pagina, Math.max(0, total - 1));
  const visiveis = autores.slice(atual * POR_PAGINA, (atual + 1) * POR_PAGINA);
  const chave = JSON.stringify(visiveis.map((autor) => autor.slug).filter(Boolean));

  useEffect(() => {
    const controller = new AbortController();
    const fila = [...new Set(JSON.parse(chave))];
    let proximo = 0;
    setChamadas({});

    // A lista pública não contém matérias. Consulta os perfis visíveis,
    // com no máximo três requisições simultâneas.
    async function carregar() {
      while (proximo < fila.length && !controller.signal.aborted) {
        const slug = fila[proximo++];
        try {
          const perfil = await buscarColunistas(slug, controller.signal);
          const noticia = ordenarMaterias(perfil.noticias)[0] || null;
          if (!controller.signal.aborted) {
            setChamadas((antes) => ({ ...antes, [slug]: { noticia } }));
          }
        } catch {
          if (!controller.signal.aborted) {
            setChamadas((antes) => ({ ...antes, [slug]: { erro: true } }));
          }
        }
      }
    }
    for (let i = 0; i < Math.min(3, fila.length); i++) carregar();
    return () => controller.abort();
  }, [chave, tentativa]);

  function moverNomes(direcao) {
    const faixa = faixaRef.current;
    if (!faixa) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    faixa.scrollBy({ left: direcao * faixa.clientWidth * 0.8, behavior: reduzir ? "auto" : "smooth" });
  }

  if (!autores.length) return <p>Nenhum colunista publicado no momento.</p>;
  const houveErro = visiveis.some((autor) => chamadas[autor.slug]?.erro);

  return (
    <>
      <nav className="tfm-autores-navegacao" aria-label="Escolha um colunista">
        <button className="tfm-autores-seta" type="button" aria-label="Rolar nomes para a esquerda" onClick={() => moverNomes(-1)}><Seta voltar /></button>
        <div className="tfm-autores-nomes" ref={faixaRef}>
          {autores.filter((autor) => autor.slug).map((autor) => (
            <Link key={autor.id ?? autor.slug} to={`/colunistas/${encodeURIComponent(autor.slug)}`}>{autor.nome}</Link>
          ))}
        </div>
        <button className="tfm-autores-seta" type="button" aria-label="Rolar nomes para a direita" onClick={() => moverNomes(1)}><Seta /></button>
      </nav>

      <ul className="tfm-autores-lista">
        {visiveis.map((autor) => {
          const chamada = chamadas[autor.slug];
          const Corpo = (
            <>
              <FotoColunista autor={autor} />
              <div className="tfm-autor-texto">
                <span className="tfm-autor-nome">{autor.nome}</span>
                {chamada?.noticia ? (
                  <h3>{chamada.noticia.titulo}</h3>
                ) : (
                  <p className="tfm-autor-aviso">
                    {!autor.slug ? "Perfil indisponível" : !chamada ? "Carregando última publicação…" : chamada.erro ? "Publicação indisponível. Acesse o perfil." : "Nenhuma matéria publicada ainda."}
                  </p>
                )}
              </div>
            </>
          );
          return (
            <li key={autor.id ?? autor.slug}>
              {autor.slug ? (
                <Link className="tfm-autor-link" to={`/colunistas/${encodeURIComponent(autor.slug)}`}>{Corpo}</Link>
              ) : <div className="tfm-autor-link">{Corpo}</div>}
            </li>
          );
        })}
      </ul>

      {houveErro && <button className="tfm-autores-repetir" type="button" onClick={() => setTentativa((valor) => valor + 1)}>Tentar carregar as publicações novamente</button>}

      {total > 1 && (
        <div className="tfm-autores-paginacao">
          <button className="tfm-autores-seta" type="button" disabled={atual === 0} aria-label="Página anterior de colunistas" onClick={() => setPagina(atual - 1)}><Seta voltar /></button>
          <span role="status" aria-live="polite">{atual + 1} de {total}</span>
          <button className="tfm-autores-seta" type="button" disabled={atual === total - 1} aria-label="Próxima página de colunistas" onClick={() => setPagina(atual + 1)}><Seta /></button>
        </div>
      )}
    </>
  );
}

export default function ColunistasPublicos({ pagina = false }) {
  const tituloId = useId();
  const Titulo = pagina ? "h1" : "h2";
  return (
    <section id="colunistas" className="tfm-autores" aria-labelledby={tituloId}>
      <div className="tfm-autores-cabecalho">
        <Titulo id={tituloId}>Colunistas</Titulo>
        {!pagina && <Link to="/colunistas">Ver todos</Link>}
      </div>
      <RecursoColunistas>{(autores) => <Vitrine autores={autores} />}</RecursoColunistas>
    </section>
  );
}