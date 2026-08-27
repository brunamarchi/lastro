import type {
  CampaignDonation,
  CandidateProfile,
  ConnectionGraphData,
  ElectionConfig,
  LegislativeProject,
  StateInfo,
  VotingRecord,
} from "@/types/domain";

/**
 * Contrato que a UI consome para ler dados eleitorais. Hoje só existe
 * `MockLastroRepository` (src/data/repository/mockAdapter.ts). Quando o
 * pipeline TSE exportar JSON estático, um `StaticJsonLastroRepository`
 * implementa esta mesma interface e a UI não muda uma linha.
 */
export interface LastroRepository {
  listStates(): Promise<StateInfo[]>;
  getElectionConfig(uf: string): Promise<ElectionConfig | undefined>;
  getCandidate(id: string): Promise<CandidateProfile | undefined>;
  listAllCandidates(): Promise<CandidateProfile[]>;
  listCandidatesByOffice(uf: string, office: string): Promise<CandidateProfile[]>;
  searchCandidates(uf: string, query: string): Promise<CandidateProfile[]>;
  listVotesByCandidate(candidateId: string): Promise<VotingRecord[]>;
  listProjectsByCandidate(candidateId: string): Promise<LegislativeProject[]>;
  listDonationsByCandidate(candidateId: string): Promise<CampaignDonation[]>;
  getConnectionGraph(candidateId: string): Promise<ConnectionGraphData | undefined>;
}
