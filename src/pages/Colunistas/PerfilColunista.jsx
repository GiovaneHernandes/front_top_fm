import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import { pickImagem } from "../../utils/format";

function Foto({ src, className }) {
  const [imagemComErro, setImagemComErro] = useState(null);

  if (!src || src === imagemComErro) return null;

  return (
    <img
      src={src}
      alt=""
      className={className}
      loading="lazy"
      onError={() => setImagemComErro(src)}
    />
  );
}

function Perfil({ slug }) {
  const [autor, setAutor] = useState(null);
  const [erro, setErro] = useState("");
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function carregar() {
      try {
        const { data } = await api.get(
          `/colunistas/publicos/${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (!data || typeof data.nome !== "string") {
          setErro("A API retornou um perfil sem nome.");
          return;
        }

        setAutor(data);
      } catch (error) {
        if (controller.signal.aborted) return;

        if (error.response?.status === 404) {
          setNaoEncontrado(true);
        } else {
          setErro("Não foi possível carregar o perfil do colunista.");
        }
      }
    }

    carregar();
    return () => controller.abort();
  }, [slug, tentativa]);

  if (naoEncontrado) {
    return <p role="status">Colunista não encontrado.</p>;
  }

  if (erro) {
    return (
      <div>
        <p role="alert">{erro}</p>
        <button
          type="button"
          onClick={() => {
            setErro("");
            setTentativa((valor) => valor + 1);
          }}
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!autor) {
    return <p role="status">Carregando perfil…</p>;
  }

  const materias = Array.isArray(autor.noticias) ? autor.noticias : [];

  return (
    <>
      <header className="tfm-indice-header">
        <Foto src={pickImagem(autor)} className="tfm-autor-foto" />

        <h1>{autor.nome}</h1>

        {autor.cargo && <p>{autor.cargo}</p>}
        {autor.descricaoPublica && <p>{autor.descricaoPublica}</p>}
        {autor.biografia && autor.biografia !== autor.descricaoPublica && (
          <p>{autor.biografia}</p>
        )}
      </header>

      <section aria-labelledby="titulo-materias-colunista">
        <div className="tfm-indice-lista-topo">
          <h2 id="titulo-materias-colunista">Matérias publicadas</h2>
        </div>

        {materias.length === 0 ? (
          <p>Nenhuma matéria publicada no momento.</p>
        ) : (
          <div className="tfm-discover">
            {materias.map((materia) => (
              <article
                key={materia.id}
                className="tfm-discover-item tfm-discover-breve"
              >
                <Link
                  to={`/noticias/${materia.id}`}
                  className="tfm-discover-link"
                >
                  <Foto
                    src={pickImagem(materia)}
                    className="tfm-discover-foto"
                  />

                  <div className="tfm-discover-texto">
                    <h3>{materia.titulo}</h3>

                    {materia.categoria?.nome && (
                      <span className="tfm-discover-editoria">
                        {materia.categoria.nome}
                      </span>
                    )}
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function PerfilColunista() {
  const { slug } = useParams();

  return (
    <div className="tfm-nw tfm-indice">
      <div className="tfm-indice-inner tfm-autor-perfil">
        <Link to="/noticias#colunistas">Voltar aos colunistas</Link>
        <Perfil key={slug} slug={slug} />
      </div>
    </div>
  );
}