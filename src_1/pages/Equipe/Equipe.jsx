import { useApiResource } from "../../hooks/useApiResource";
import { pick, pickImagem } from "../../utils/format";
import TeamCard from "../../components/TeamCard/TeamCard";
import Loading from "../../components/Loading/Loading";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import "./Equipe.css";

export default function Equipe() {
  const equipe = useApiResource("equipe");

  const list = (equipe.data || []).map((m) => ({
    id: pick(m, ["id", "_id"]),
    nome: pick(m, ["nome"], "Membro da equipe"),
    cargo: pick(m, ["cargo", "funcao"], ""),
    descricao: pick(m, ["descricao", "bio"], ""),
    imagem: pickImagem(m),
    instagram: pick(m, ["instagram"], ""),
  }));

  return (
    <>
      <section className="tfm-page-hero">
        <h1 className="tfm-page-hero-title">Equipe</h1>
      </section>
      <section className="tfm-equipe-page">
        <div className="tfm-equipe-inner">
          {equipe.loading && <Loading label="Carregando equipe…" />}
          {!equipe.loading && equipe.error && (
            <ErrorMessage message={equipe.error} onRetry={equipe.refetch} />
          )}
          {!equipe.loading && !equipe.error && list.length === 0 && (
            <ErrorMessage message="Nenhum membro ativo cadastrado." />
          )}
          {!equipe.loading && !equipe.error && list.length > 0 && (
            <div className="tfm-equipe-grid">
              {list.map((item) => (
                <TeamCard key={item.id} item={item} light />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
