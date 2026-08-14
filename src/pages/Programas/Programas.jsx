import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem, formatHora } from "../../utils/format";
import ProgramCard from "../../components/ProgramCard/ProgramCard";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Programas.css";

export default function Programas() {
  const programas = useApiResource("programas");

  const list = (programas.data || []).map((p) => {
    const dias = pick(p, ["dias", "diasSemana"], "");
    const hi = formatHora(pick(p, ["horarioInicio", "horaInicio", "hora_inicio"], ""));
    const hf = formatHora(pick(p, ["horarioFim", "horaFim", "hora_fim"], ""));
    return {
      id: pick(p, ["id", "_id"]),
      titulo: pick(p, ["titulo", "nome"], "Programa"),
      apresentador: pick(p, ["apresentador"], ""),
      descricao: pick(p, ["descricao", "resumo"], ""),
      imagem: pickImagem(p),
      horario: [dias, hi && hf ? `${hi} às ${hf}` : ""].filter(Boolean).join(" · "),
    };
  });

  return (
    <>
      <section className="tfm-page-hero">
        <h1 className="tfm-page-hero-title">Programas</h1>
      </section>
      <section className="tfm-programas-page">
        <div className="tfm-programas-inner">
          {programas.loading && <Loading label="Carregando programas…" />}
          {!programas.loading && programas.error && (
            <ErrorMessage message={programas.error} onRetry={programas.refetch} />
          )}
          {!programas.loading && !programas.error && list.length === 0 && (
            <ErrorMessage message="Nenhum programa ativo no momento." />
          )}
          {!programas.loading && !programas.error && list.length > 0 && (
            <div className="tfm-programas-grid">
              {list.map((item) => (
                <ProgramCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
