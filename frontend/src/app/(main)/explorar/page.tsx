import { CandidateSearch } from "@/components/CandidateSearch";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { repository } from "@/data/repository";

/**
 * Busca é sempre local: a lista completa de candidatos (nome, partido,
 * número, sem CPF/HMAC/dado sensível — ver StaticTseRepository) é
 * embutida na página estática no build; `CandidateSearch` (client
 * component) filtra em memória no navegador, sem chamada de rede, sem API,
 * sem serverless — condizente com o resto do produto (ver
 * docs/architecture.md).
 */
export default async function ExplorarPage() {
  const candidates = await repository.listAllCandidates();

  if (candidates.length === 0) {
    return (
      <PlaceholderScreen
        title="Explorar"
        description="Ainda não temos candidatos disponíveis para busca nesta versão."
      />
    );
  }

  return <CandidateSearch candidates={candidates} />;
}
