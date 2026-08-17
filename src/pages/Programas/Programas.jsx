import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem, formatHora } from "../../utils/format";
import ProgramCard from "../../components/ProgramCard/ProgramCard";
import Reveal from "../../components/Reveal/Reveal";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Programas.css";

export default function Programas() {
  const programas = useApiResource("programas");

  const list = (programas.data || []).map((p) => {
    const dias = pick(p, ["dias", "diasSemana"], "");
    const hi = formatHora(
      pick(p, ["horarioInicio", "horaInicio", "hora_inicio"], "")
    );
    const hf = formatHora(pick(p, ["horarioFim", "horaFim", "hora_fim"], ""));
    return {
      id: pick(p, ["id", "_id"]),
      titulo: pick(p, ["titulo", "nome"], "Programa"),
      apresentador: pick(p, ["apresentador"], ""),
      descricao: pick(p, ["descricao", "resumo"], ""),
      imagem: pickImagem(p),
      horario: [dias, hi && hf ? `${hi} às ${hf}` : ""]
        .filter(Boolean)
        .join(" · "),
    };
  });

  return (
    <>
      <section className="tfm-page-hero">
        <div className="tfm-page-hero-inner">
          <span className="tfm-page-hero-eyebrow">Na antena</span>
          <h1 className="tfm-page-hero-title">Programas</h1>
          <p className="tfm-page-hero-lead">
            Quem comanda cada faixa do dia na 101,3 — do primeiro café à
            madrugada.
          </p>
        </div>
      </section>

      <section className="tfm-programas-page">
        <div className="tfm-programas-inner">
          {programas.loading && <Loading light label="Carregando programas…" />}

          {!programas.loading && programas.error && (
            <ErrorMessage
              light
              message={programas.error}
              onRetry={programas.refetch}
            />
          )}

          {!programas.loading && !programas.error && list.length === 0 && (
            <ErrorMessage light message="Nenhum programa ativo no momento." />
          )}

          {!programas.loading && !programas.error && list.length > 0 && (
            <>
              <div className="tfm-programas-sep">
                <h2 className="tfm-programas-sep-titulo">
                  <span className="tfm-num">{list.length}</span>{" "}
                  {list.length === 1 ? "programa" : "programas"} no ar
                </h2>
                <span className="tfm-dial-rule" aria-hidden="true" />
              </div>

              <div className="tfm-programas-grid">
                {list.map((item, i) => (
                  <Reveal key={item.id} delay={Math.min(i, 5) * 60}>
                    <ProgramCard item={item} />
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}