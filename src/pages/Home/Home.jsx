import { useMemo } from "react";
import { Link } from "react-router-dom";

import { useApiResource } from "../../hooks/useApiResource";
import {
  pick,
  pickImagem,
  formatHora,
  mapaCategorias,
  mapearNoticia,
} from "../../utils/format";

import Hero from "../../components/Hero/Hero";
import Destaques from "../../components/Destaques/Destaques";
import ProgramCarousel from "../../components/ProgramCarousel/ProgramCarousel";
import TeamCard from "../../components/TeamCard/TeamCard";
import PromoBand from "../../components/PromoBand/PromoBand";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import NoticiasHome from "./NoticiasHome";
import AppRadio from "../../components/AppRadio/AppRadio";

import "../Noticias/Noticias.css";
import "./Home.css";

export default function Home() {
  const noticias = useApiResource("noticias");
  const categorias = useApiResource("categorias");
  const programas = useApiResource("programas");
  const equipe = useApiResource("equipe");

  const catMap = useMemo(
    () => mapaCategorias(categorias.data),
    [categorias.data]
  );

  const destaques = useMemo(() => {
    const itens = (noticias.data || []).map((noticia) => {
      const data = pick(noticia, ["dataPublicacao", "createdAt", "data"], "");
      const timestamp = Date.parse(data);

      return {
        noticia,
        timestamp: Number.isFinite(timestamp) ? timestamp : -Infinity,
      };
    });

    itens.sort((a, b) => {
      if (a.timestamp === b.timestamp) return 0;
      return a.timestamp > b.timestamp ? -1 : 1;
    });

  return itens.slice(0, 5).map(({ noticia }) => ({
    ...mapearNoticia(noticia, catMap),
    conteudo: pick(noticia, ["conteudo", "texto", "corpo"], ""),
  }));
  }, [noticias.data, catMap]);

  const mappedProgramas = (programas.data || []).map((programa) => {
    const dias = pick(programa, ["dias", "diasSemana"], "");

    const inicio = formatHora(
      pick(programa, ["horarioInicio", "horaInicio", "hora_inicio"], "")
    );

    const fim = formatHora(
      pick(programa, ["horarioFim", "horaFim", "hora_fim"], "")
    );

    const intervalo = inicio && fim ? `${inicio} — ${fim}` : "";

    return {
      id: pick(programa, ["id", "_id"]),
      titulo: pick(programa, ["titulo", "nome"], "Programa"),
      apresentador: pick(programa, ["apresentador"], ""),
      descricao: pick(programa, ["descricao", "resumo"], ""),
      imagem: pickImagem(programa),
      horario: [dias, intervalo].filter(Boolean).join(" · "),
    };
  });

  const mappedEquipe = (equipe.data || []).map((membro) => ({
    id: pick(membro, ["id", "_id"]),
    nome: pick(membro, ["nome"], "Membro da equipe"),
    cargo: pick(membro, ["cargo", "funcao"], ""),
    imagem: pickImagem(membro),
    instagram: pick(membro, ["instagram"], ""),
  }));

  return (
    <>
      <Hero />

      {/* Notícias */}
      <section
        className="tfm-nw tfm-home-capa"
        aria-labelledby="titulo-noticias-home"
      >
        <div className="tfm-nw-inner">
          <header className="tfm-nw-cabecalho">
            <h2 id="titulo-noticias-home" className="tfm-nw-h2">
              Notícias
            </h2>

            <Link to="/noticias" className="tfm-nw-link-seta">
              Ver todas <span aria-hidden="true">→</span>
            </Link>
          </header>

          {noticias.loading && (
            <Loading light label="Carregando notícias…" />
          )}

          {!noticias.loading && noticias.error && (
            <ErrorMessage
              light
              message={noticias.error}
              onRetry={noticias.refetch}
            />
          )}

          {!noticias.loading && !noticias.error && destaques.length === 0 && (
            <ErrorMessage light message="Nenhuma notícia publicada no momento." />
          )}

          {!noticias.loading && !noticias.error && destaques.length > 0 && (
            <NoticiasHome itens={destaques} />
          )}
        </div>
      </section>
      {/* Programas */}
      <section className="tfm-home-section tfm-home-section-dark">
        <div className="tfm-home-inner">
          <div className="tfm-section-header tfm-section-header--dark">
            <div>
              <span className="tfm-eyebrow tfm-eyebrow--dark">
                Na antena
              </span>
              <h2 className="tfm-section-title tfm-section-title-dark">
                Programas
              </h2>
            </div>

            <Link to="/programas" className="tfm-see-all tfm-see-all--dark">
              Ver todos →
            </Link>
          </div>

          {programas.loading && (
            <Loading label="Carregando programas…" />
          )}

          {!programas.loading && programas.error && (
            <ErrorMessage
              message={programas.error}
              onRetry={programas.refetch}
            />
          )}

          {!programas.loading && !programas.error && mappedProgramas.length > 0 && (
            <ProgramCarousel items={mappedProgramas} />
          )}
        </div>
      </section>

      <PromoBand />

      {/* Equipe */}
      <section className="tfm-home-section tfm-home-section-light">
        <div className="tfm-home-inner">
          <div className="tfm-section-header">
            <div>
              <span className="tfm-eyebrow">Quem fala com você</span>
              <h2 className="tfm-section-title">Equipe</h2>
            </div>

            <Link to="/equipe" className="tfm-see-all">
              Conhecer todos →
            </Link>
          </div>

          {equipe.loading && (
            <Loading light label="Carregando equipe…" />
          )}

          {!equipe.loading && equipe.error && (
            <ErrorMessage
              light
              message={equipe.error}
              onRetry={equipe.refetch}
            />
          )}

          {!equipe.loading && !equipe.error && (
            mappedEquipe.length > 0 ? (
              <ProgramCarousel items={mappedEquipe} modoEquipe />
            ) : (
              <p>Nenhum integrante publicado no momento.</p>
            )
          )}
        </div>
      </section>

      <AppRadio />
    </>
  );
}