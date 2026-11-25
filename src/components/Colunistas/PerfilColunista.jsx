import { Link, useParams } from "react-router-dom";


import {
  FotoColunista,
  RecursoColunistas,
  ordenarMaterias,
} from "../../components/Colunistas/ColunistasPublicos";

import { Materia } from "../Home/NoticiasHome";

import "../Noticias/NoticiasIndice.css";

function dataPublicacao(valor) {
  if (!valor) return "";

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) return "";

  return data.toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
}

function linkSocial(valor, rede) {
  if (typeof valor !== "string" || !valor.trim()) {
    return null;
  }

  const texto = valor.trim();

  const dominio =
    rede === "instagram"
      ? "instagram.com"
      : "facebook.com";

  let candidato = texto;

  if (
    /^(www\.)?(instagram|facebook)\.com\//i.test(texto)
  ) {
    candidato = `https://${texto}`;
  } else if (/^@?[\w.]+$/.test(texto)) {
    candidato = `https://${dominio}/${texto.replace(/^@/, "")}`;
  }

  try {
    const url = new URL(candidato);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function Perfil({ autor }) {
  const [principal, ...outras] = ordenarMaterias(
    autor.noticias
  );

  const instagram = linkSocial(
    autor.instagram,
    "instagram"
  );

  const facebook = linkSocial(
    autor.facebook,
    "facebook"
  );

  function item(noticia) {
    return {
      id: noticia.id,
      titulo: noticia.titulo,
      resumo: noticia.resumo || "",
      imagem: noticia.imagemCapa || "",
      categoria: noticia.categoria?.nome || "",
      data: dataPublicacao(noticia.createdAt),
    };
  }

  return (
    <>
      <header className="tfm-autor-apresentacao">
        <FotoColunista autor={autor} />

        <div>
          <h1>{autor.nome}</h1>

          {autor.cargo && (
            <p className="tfm-autor-cargo">
              {autor.cargo}
            </p>
          )}

          {autor.descricaoPublica && (
            <p>{autor.descricaoPublica}</p>
          )}

          {autor.biografia &&
            autor.biografia !== autor.descricaoPublica && (
              <details className="tfm-autor-biografia">
                <summary>Sobre o colunista</summary>
                <p>{autor.biografia}</p>
              </details>
            )}

          {(instagram || facebook) && (
            <nav
              className="tfm-autor-redes"
              aria-label={`Redes sociais de ${autor.nome}`}
            >
              {instagram && (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram ↗
                </a>
              )}

              {facebook && (
                <a
                  href={facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Facebook ↗
                </a>
              )}
            </nav>
          )}
        </div>
      </header>

      <section
        className="tfm-autor-materias"
        aria-labelledby="tfm-autor-materias-titulo"
      >
        <h2 id="tfm-autor-materias-titulo">
          Últimas publicações
        </h2>

        {principal ? (
          <>
            <div className="tfm-autor-destaque">
              <Materia
                item={item(principal)}
                formato="abertura"
              />
            </div>

            {outras.length > 0 && (
              <div className="tfm-discover tfm-autor-materias-grid">
                {outras.map((noticia) => (
                  <Materia
                    key={noticia.id}
                    item={item(noticia)}
                    formato="breve"
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <p>Nenhuma matéria publicada no momento.</p>
        )}
      </section>
    </>
  );
}

export default function PerfilColunista() {
  const { slug } = useParams();

  return (
    <div className="tfm-colunistas-pagina">
      <div className="tfm-colunistas-inner">
        <Link
          className="tfm-autor-voltar"
          to="/colunistas"
        >
          ← Todos os colunistas
        </Link>

        <RecursoColunistas slug={slug ?? ""}>
          {(autor) => (
            <Perfil key={autor.slug} autor={autor} />
          )}
        </RecursoColunistas>
      </div>
    </div>
  );
}