import { notFound } from "next/navigation";

import { RollCallVotesView } from "@/components/RollCallVotesView";
import { repository } from "@/data/repository";

interface VotacoesPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Votos nominais na Câmara (Fase 1C — Bloco E, cobertura parcial). Ver
 * RollCallVotesView pra o porquê de `not_found` nunca virar "nunca votou".
 * `rollCallVotes` sempre existe quando o dado vem do pipeline TSE real
 * (default `not_applicable`, nunca `undefined`).
 */
export default async function VotacoesPage({ params }: VotacoesPageProps) {
  const { id } = await params;
  const candidate = await repository.getCandidate(id);
  if (!candidate) notFound();

  const votes = candidate.rollCallVotes ?? { status: "not_applicable" as const, items: [] };
  return <RollCallVotesView votes={votes} />;
}
