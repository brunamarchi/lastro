import { notFound } from "next/navigation";

import { ProjectsView } from "@/components/ProjectsView";
import { repository } from "@/data/repository";

interface ProjetosPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Proposições de autoria na Câmara (Fase 1C — Bloco E). `propositions`
 * sempre existe quando o dado vem do pipeline TSE real (default
 * `not_applicable`, nunca `undefined`) — só fica `undefined` em fixtures
 * sintéticas antigas de teste.
 */
export default async function ProjetosPage({ params }: ProjetosPageProps) {
  const { id } = await params;
  const candidate = await repository.getCandidate(id);
  if (!candidate) notFound();

  const propositions = candidate.propositions ?? { status: "not_applicable" as const, items: [] };
  return <ProjectsView propositions={propositions} />;
}
