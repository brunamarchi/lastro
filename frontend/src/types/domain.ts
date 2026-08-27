/**
 * Tipos de domínio do MVP de frontend.
 *
 * IMPORTANTE: estes tipos descrevem o formato que a UI consome, não o schema
 * do Postgres/Evidence Engine (ver etl/). A camada de repositório (ver
 * src/data/repository) é o único lugar que sabe de onde os dados vêm — hoje,
 * fixtures sintéticas (src/data/mock); no futuro, um adapter que lê os JSONs
 * estáticos exportados pelo pipeline TSE. A UI nunca importa de src/data/mock
 * diretamente.
 */

export type UfCode = "sc" | "sp" | "rj" | "mg" | "rs";

export interface StateInfo {
  code: UfCode;
  name: string;
  /** Se falso, a UF pode aparecer no seletor mas ainda não tem dados de demonstração. */
  hasDemoData: boolean;
}

export type OfficeSlug =
  | "presidente"
  | "governador"
  | "senador"
  | "deputado-federal"
  | "deputado-estadual";

/**
 * Configuração de um cargo dentro de uma cédula. `seats` é o número de votos
 * que o eleitor pode expressar para esse cargo nesta eleição/UF — não é
 * hardcoded em componente algum, vem da configuração da eleição.
 */
export interface OfficeConfig {
  slug: OfficeSlug;
  name: string;
  /** "nacional" cargos não variam por UF (Presidente); "estadual" variam. */
  scope: "nacional" | "estadual";
  seats: number;
}

export interface ElectionConfig {
  id: string;
  year: number;
  name: string;
  uf: UfCode;
  offices: OfficeConfig[];
}

export type PartyAcronym = string;

export interface Party {
  acronym: PartyAcronym;
  name: string;
}

export interface CandidateSummary {
  id: string;
  name: string;
  party: PartyAcronym;
  ballotNumber: string;
  office: OfficeSlug;
  uf: UfCode;
  shortBio: string;
  /** Iniciais + cor usadas para o avatar gerado — nunca uma foto real. */
  avatarInitials: string;
  avatarColor: string;
}

export interface CandidateProfile extends CandidateSummary {
  age: number;
  birthplace: string;
  maritalStatus: string;
  profession: string;
  timeInState: string;
  previousElections: string;
  attendanceRate: number;
  projectsFiled: number;
  campaignSpending: number;
  bio: string;
}

export type VoteStance = "a-favor" | "contra" | "abstencao" | "ausente" | "sem-registro";

export interface VotingRecord {
  id: string;
  candidateId: string;
  theme: string;
  category: string;
  billIdentifier: string;
  date: string;
  votingType: string;
  stance: VoteStance;
  summary: string;
}

export interface LegislativeProject {
  id: string;
  candidateId: string;
  title: string;
  identifier: string;
  status: string;
  filedAt: string;
  summary: string;
}

export interface CampaignDonation {
  id: string;
  candidateId: string;
  donorName: string;
  donorType: "pessoa-fisica" | "pessoa-juridica";
  amount: number;
  date: string;
}

export type ConnectionNodeType = "pessoa" | "partido" | "empresa" | "frente" | "orgao";

export interface ConnectionNode {
  id: string;
  type: ConnectionNodeType;
  label: string;
  sublabel?: string;
  /** Presente quando o node representa um candidato navegável no app. */
  candidateId?: string;
}

export type ConnectionEdgeType =
  | "filiacao"
  | "doacao"
  | "participacao"
  | "projeto-conjunto"
  | "vinculo-institucional";

export interface EvidenceRef {
  label: string;
  detail: string;
  /** Sempre um mock nesta fase — nunca um documento real. */
  isDemo: true;
}

export interface ConnectionEdge {
  id: string;
  source: string;
  target: string;
  type: ConnectionEdgeType;
  label: string;
  description: string;
  date?: string;
  amount?: number;
  evidence: EvidenceRef[];
}

export interface ConnectionGraphData {
  centerNodeId: string;
  nodes: ConnectionNode[];
  edges: ConnectionEdge[];
}
