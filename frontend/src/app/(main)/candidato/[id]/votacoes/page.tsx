import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { VotingListView } from "@/components/VotingListView";
import { IS_DEMO_DATA } from "@/config/dataMode";
import { repository } from "@/data/repository";

interface VotacoesPageProps {
  params: Promise<{ id: string }>;
}

export default async function VotacoesPage({ params }: VotacoesPageProps) {
  // Votações ainda não têm fonte real (o pipeline TSE não ingere isso
  // nesta fase) — mostrar a tela normal com uma lista vazia seria "Este
  // candidato não votou em nada", não "não temos esse dado ainda". Ver
  // docs/DECISIONS.md e a regra real×mock desta integração.
  if (!IS_DEMO_DATA) {
    return (
      <PlaceholderScreen
        title="Votações"
        description="Dados ainda não disponíveis nesta versão."
      />
    );
  }

  const { id } = await params;
  const votes = await repository.listVotesByCandidate(id);

  return <VotingListView votes={votes} />;
}
