import type { CampaignDonation } from "@/types/domain";

/**
 * Doações de campanha — DADOS DE DEMONSTRAÇÃO. Ordenação padrão (maior valor
 * total primeiro) é responsabilidade da UI/repositório, não desta fixture.
 */
export const MOCK_DONATIONS: CampaignDonation[] = [
  {
    id: "donation-1",
    candidateId: "julia-martins",
    donorName: "João Silva",
    donorType: "pessoa-fisica",
    amount: 20_000,
    date: "2026-08-15",
  },
  {
    id: "donation-2",
    candidateId: "julia-martins",
    donorName: "Verde Soluções Ambientais Ltda.",
    donorType: "pessoa-juridica",
    amount: 15_000,
    date: "2026-08-10",
  },
  {
    id: "donation-3",
    candidateId: "julia-martins",
    donorName: "Instituto Educar Mais",
    donorType: "pessoa-juridica",
    amount: 8_500,
    date: "2026-08-05",
  },
  {
    id: "donation-4",
    candidateId: "carlos-eduardo",
    donorName: "Metalúrgica Ferraz & Cia",
    donorType: "pessoa-juridica",
    amount: 45_000,
    date: "2026-08-01",
  },
];

export function getDonationsByCandidate(candidateId: string): CampaignDonation[] {
  return MOCK_DONATIONS
    .filter((donation) => donation.candidateId === candidateId)
    .sort((a, b) => b.amount - a.amount);
}
