import { Link } from "react-router-dom";

import { useApiResource } from "../../hooks/useApiResource";
import {
  pick,
  pickImagem,
  formatHora,
} from "../../utils/format";

import Img from "../../components/Img/Img";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";

import "./Programas.css";

const DIAS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

function formatarDias(valor) {
  if (Array.isArray(valor)) {
    return valor
      .map((dia) => {
        const texto = String(dia).trim();

        return /^[0-6]$/.test(texto)
          ? DIAS[Number(texto)]
          : texto;
      })
      .filter(Boolean)
      .join(", ");
  }

  if (typeof valor === "number") {
    return DIAS[valor] || "";
  }

  return typeof valor === "string" ? valor.trim() : "";
}

export default function Programas() {
  const programas = useApiResource("programas");

  const lista = (
    Array.isArray(programas.data) ? programas.data : []
  ).map((programa) => {
    const dias = formatarDias(
      pick(programa, ["dias", "diasSemana"], "")
    );

    const inicio = formatHora(
      pick(
        programa,
        ["horarioInicio", "horaInicio", "hora_inicio"],
        ""
      )
    );

    const fim = formatHora(
      pick(
        programa,
        ["horarioFim", "horaFim", "hora_fim"],
        ""
      )
    );

    const intervalo =
      inicio && fim
        ? `${inicio} às ${fim}`
        : inicio
          ? `A partir das ${inicio}`
          : "";

    return {
      id: pick(programa, ["id", "_id"]),
      titulo: pick(
        programa,
        ["titulo", "nome"],
        "Programa"
      ),
      apresentador: pick(
        programa,
        ["apresentador"],
        ""
      ),
      descricao: pick(
        programa,
        ["descricao", "resumo"],
        ""
      ),
      imagem: pickImagem(programa),
      horario: [dias, intervalo]
        .filter(Boolean)
        .join(" · "),
    };
  });

  const carregado =
    !programas.loading && !programas.error;

  return (
    <>
      {/* Cabeçalho original */}
      <section className="tfm-page-hero">
        <div className="tfm-page-hero-inner">
          <span className="tfm-page-hero-eyebrow">
            Na antena
          </span>

          <h1
            id="tfm-programas-titulo"
            className="tfm-page-hero-title"
          >
            Programas
          </h1>

          <p className="tfm-page-hero-lead">
            Quem comanda cada faixa do dia na 101,3 — do
            primeiro café à madrugada.
          </p>
        </div>
      </section>

      {/* Lista de programas */}
      <section
        className="tfm-programas-page"
        aria-labelledby="tfm-programas-titulo"
      >
        <div className="tfm-programas-inner">
          <div className="tfm-programas-cabecalho">
            {carregado && lista.length > 0 && (
              <p className="tfm-programas-contagem">
                {lista.length}{" "}
                {lista.length === 1
                  ? "programa para conhecer"
                  : "programas para conhecer"}
              </p>
            )}

            <Link
              to="/programacao"
              className="tfm-programas-ver-grade"
            >
              Ver programação

              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 12h16" />
                <path d="m14 6 6 6-6 6" />
              </svg>
            </Link>
          </div>

          {programas.loading && (
            <Loading
              light
              label="Carregando programas…"
            />
          )}

          {!programas.loading && programas.error && (
            <ErrorMessage
              light
              message={programas.error}
              onRetry={programas.refetch}
            />
          )}

          {carregado && lista.length === 0 && (
            <p className="tfm-programas-vazio">
              Nenhum programa disponível no momento.
            </p>
          )}

          {carregado && lista.length > 0 && (
            <div className="tfm-programas-grid">
              {lista.map((programa) => (
                <article
                  key={programa.id}
                  className="tfm-programa-editorial"
                >
                  <div className="tfm-programa-editorial-imagem">
                    {programa.imagem ? (
                      <Img
                        src={programa.imagem}
                        alt=""
                        className="tfm-programa-editorial-foto"
                      />
                    ) : (
                      <div
                        className="tfm-programa-editorial-sem-foto"
                        aria-hidden="true"
                      >
                        <span>TOP FM</span>
                        <strong>101,3</strong>
                      </div>
                    )}
                  </div>

                  <div className="tfm-programa-editorial-texto">
                    {programa.horario && (
                      <p className="tfm-programa-editorial-horario">
                        {programa.horario}
                      </p>
                    )}

                    <h2>{programa.titulo}</h2>

                    {programa.apresentador && (
                      <p className="tfm-programa-editorial-apresentador">
                        Com {programa.apresentador}
                      </p>
                    )}

                    {programa.descricao && (
                      <p className="tfm-programa-editorial-descricao">
                        {programa.descricao}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}