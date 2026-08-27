import { VotingListView } from "@/components/VotingListView";
import { repository } from "@/data/repository";

interface VotacoesPageProps {
  params: Promise<{ id: string }>;
}

export default async function VotacoesPage({ params }: VotacoesPageProps) {
  const { id } = await params;
  const votes = await repository.listVotesByCandidate(id);

  return <VotingListView votes={votes} />;
}
