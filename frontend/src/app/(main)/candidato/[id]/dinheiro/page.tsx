import { notFound } from "next/navigation";

import { MoneyView } from "@/components/MoneyView";
import { repository } from "@/data/repository";

interface DinheiroPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Prestação de contas real (Fase 1C — Bloco B). `campaignFinance` sempre
 * existe quando o dado vem do pipeline TSE real (default `not_found`,
 * nunca `undefined`) — só fica `undefined` em fixtures sintéticas antigas
 * de teste, tratadas aqui como "sem dado" também.
 */
export default async function DinheiroPage({ params }: DinheiroPageProps) {
  const { id } = await params;
  const candidate = await repository.getCandidate(id);
  if (!candidate) notFound();

  if (!candidate.campaignFinance) {
    return <MoneyView finance={{ status: "not_found" }} />;
  }

  return <MoneyView finance={candidate.campaignFinance} />;
}
