import { useState } from "react";

import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem } from "../../utils/format";

import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";

import "./Equipe.css";

function linkInstagram(valor) {
  if (typeof valor !== "string") return "";

  const texto = valor.trim();
  if (!texto) return "";

  let endereco = texto;

  if (/^(www\.)?instagram\.com\//i.test(texto)) {
    endereco = `https://${texto}`;
  } else if (/^@?[a-z0-9._]+$/i.test(texto)) {
    endereco = `https://www.instagram.com/${texto.replace(/^@/, "")}/`;
  }

  try {
    const url = new URL(endereco);
    const dominio = url.hostname.toLowerCase();

    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }

    if (
      dominio !== "instagram.com" &&
      dominio !== "www.instagram.com"
    ) {
      return "";
    }

    if (url.pathname === "/") return "";

    url.protocol = "https:";
    return url.href;
  } catch {
    return "";
  }
}

function IconeInstagram() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function Integrante({ membro }) {
  const [imagemComErro, setImagemComErro] = useState(null);

  const mostrarImagem =
    membro.imagem && membro.imagem !== imagemComErro;

  const instagram = linkInstagram(membro.instagram);

  const iniciais = String(membro.nome)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <article className="tfm-integrante">
      <div className="tfm-integrante-retrato">
        {mostrarImagem ? (
          <img
            className="tfm-integrante-foto"
            src={membro.imagem}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImagemComErro(membro.imagem)}
          />
        ) : (
          <div
            className="tfm-integrante-iniciais"
            aria-hidden="true"
          >
            {iniciais}
          </div>
        )}
      </div>

      <div className="tfm-integrante-info">
        <h3>{membro.nome}</h3>

        {membro.cargo && (
          <p className="tfm-integrante-cargo">
            {membro.cargo}
          </p>
        )}

        {membro.descricao && (
          <p className="tfm-integrante-descricao">
            {membro.descricao}
          </p>
        )}

        {instagram && (
          <a
            className="tfm-integrante-instagram"
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram de ${membro.nome} — abre em nova aba`}
          >
            <IconeInstagram />
            <span>Instagram</span>
            <span
              className="tfm-integrante-seta"
              aria-hidden="true"
            >
              ↗
            </span>
          </a>
        )}
      </div>
    </article>
  );
}

export default function Equipe() {
  const equipe = useApiResource("equipe");

  const lista = (
    Array.isArray(equipe.data) ? equipe.data : []
  ).map((membro) => ({
    id: pick(membro, ["id", "_id"]),
    nome: pick(
      membro,
      ["nome"],
      "Membro da equipe"
    ),
    cargo: pick(
      membro,
      ["cargo", "funcao"],
      ""
    ),
    descricao: pick(
      membro,
      ["descricao", "bio"],
      ""
    ),
    imagem: pickImagem(membro),
    instagram: pick(membro, ["instagram"], ""),
  }));

  const carregado =
    !equipe.loading && !equipe.error;

  return (
    <>
      {/* Cabeçalho original */}
      <section className="tfm-page-hero">
        <div className="tfm-page-hero-inner">
          <span className="tfm-page-hero-eyebrow">
            Quem fala com você
          </span>

          <h1 className="tfm-page-hero-title">
            Equipe
          </h1>

          <p className="tfm-page-hero-lead">
            As vozes, os bastidores e o time comercial
            que fazem a Top FM sair do estúdio todos
            os dias.
          </p>
        </div>
      </section>

      {/* Integrantes */}
      <section
        className="tfm-equipe-page"
        aria-label="Integrantes da Top FM"
      >
        <div className="tfm-equipe-inner">
          {equipe.loading && (
            <Loading
              light
              label="Carregando equipe…"
            />
          )}

          {!equipe.loading && equipe.error && (
            <ErrorMessage
              light
              message={equipe.error}
              onRetry={equipe.refetch}
            />
          )}

          {carregado && lista.length === 0 && (
            <p className="tfm-equipe-vazia">
              Nenhum integrante disponível no momento.
            </p>
          )}

          {carregado && lista.length > 0 && (
            <>
              <div className="tfm-equipe-abertura">
                <h2>Conheça nossa equipe</h2>

                <span className="tfm-equipe-total">
                  {lista.length}{" "}
                  {lista.length === 1
                    ? "integrante"
                    : "integrantes"}
                </span>
              </div>

              <div className="tfm-equipe-grid">
                {lista.map((membro) => (
                  <Integrante
                    key={membro.id}
                    membro={membro}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}