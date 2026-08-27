import { getCandidateById, getCandidatesByOffice, MOCK_CANDIDATES } from "@/data/mock/candidates";
import { getConnectionGraph } from "@/data/mock/connections";
import { getDonationsByCandidate } from "@/data/mock/donations";
import { getElectionConfig } from "@/data/mock/elections";
import { getProjectsByCandidate } from "@/data/mock/projects";
import { MOCK_STATES } from "@/data/mock/states";
import { getVotesByCandidate } from "@/data/mock/votes";
import type { LastroRepository } from "@/data/repository/types";

/**
 * Adapter que serve as fixtures sintéticas de src/data/mock. É a única
 * implementação de `LastroRepository` nesta fase — nada fora deste arquivo
 * (e de src/data/mock) sabe que os dados são inventados. Os `await`
 * artificiais aqui são só documentação de que a interface é assíncrona por
 * contrato (o futuro adapter de JSON estático faz fetch de verdade); em
 * memória eles resolvem no mesmo tick.
 */
export class MockLastroRepository implements LastroRepository {
  async listStates() {
    return MOCK_STATES;
  }

  async getElectionConfig(uf: string) {
    return getElectionConfig(uf);
  }

  async getCandidate(id: string) {
    return getCandidateById(id);
  }

  async listAllCandidates() {
    return MOCK_CANDIDATES;
  }

  async listCandidatesByOffice(uf: string, office: string) {
    return getCandidatesByOffice(uf, office);
  }

  async searchCandidates(uf: string, query: string) {
    const normalized = query.trim().toLowerCase();
    const inUf = MOCK_CANDIDATES.filter((candidate) => candidate.uf === uf);
    if (!normalized) return inUf;
    return inUf.filter(
      (candidate) =>
        candidate.name.toLowerCase().includes(normalized) ||
        candidate.party.toLowerCase().includes(normalized) ||
        candidate.ballotNumber.includes(normalized),
    );
  }

  async listVotesByCandidate(candidateId: string) {
    return getVotesByCandidate(candidateId);
  }

  async listProjectsByCandidate(candidateId: string) {
    return getProjectsByCandidate(candidateId);
  }

  async listDonationsByCandidate(candidateId: string) {
    return getDonationsByCandidate(candidateId);
  }

  async getConnectionGraph(candidateId: string) {
    return getConnectionGraph(candidateId);
  }
}
