/**
 * Forma exata dos JSONs que `lastro_etl.export.static_export` gera — ver
 * docs/frontend-data-contract.md (fonte de verdade do contrato; este
 * arquivo só espelha os tipos pro TypeScript, não redefine o contrato).
 */

export interface TseMeta {
  source: string;
  sourceGeneratedAt: string;
  lastroProcessedAt: string;
  datasetHash: Record<string, string>;
  /** `null` só em `br/<ano>/presidential-tickets.json` — cargo nacional, não tem UF própria. */
  uf: string | null;
  year: number;
}

export interface TseIndexEntry {
  id: string;
  fullName: string | null;
  ballotName: string | null;
  ballotNumber: string | null;
  officeSlug: string;
  officeName: string;
  partyAcronym: string;
  uf: string | null;
}

export interface TseIndex {
  meta: TseMeta;
  candidates: TseIndexEntry[];
}

export interface TseOfficeFile {
  officeName: string;
  officeSlug: string;
  uf: string;
  candidates: TseIndexEntry[];
}

export interface TseDeclaredAsset {
  type: string | null;
  description: string | null;
  valueBrl: string | null;
}

export interface TseCandidacyStatus {
  tse_code: string;
  description: string;
  pending_determination: boolean;
}

/**
 * Três estados, nunca `null`/campo ausente — cada um significa uma coisa
 * diferente pro usuário (ver docs/frontend-data-contract.md, "Estados de
 * disponibilidade por domínio"): `available` tem dado real; `not_found` é
 * a fonte foi consultada e não achou nada (resultado real, não erro);
 * `not_applicable` é o domínio nem se aplica a este candidato.
 */
export type TseDomainStatus = "available" | "not_found" | "not_applicable";

export interface TseFonteBreakdown {
  fonte: string;
  totalBrl: number;
}

export interface TseOrigemBreakdown {
  origem: string;
  totalBrl: number;
}

export interface TseDonorOrSupplier {
  donorId?: string | null;
  supplierId?: string | null;
  type: "PF" | "PJ" | null;
  name: string | null;
  isCandidateOrParty: boolean;
  totalBrl: number;
  transactionCount: number;
}

export interface TseOriginalDonor {
  donorId: string | null;
  type: "PF" | "PJ" | null;
  name: string | null;
  amountBrl: number;
  date: string | null;
}

export interface TseCampaignFinance {
  status: "available" | "not_found";
  totalRevenueBrl?: number;
  totalExpenseBrl?: number;
  revenueByFonte?: TseFonteBreakdown[];
  expenseByCategory?: TseOrigemBreakdown[];
  topDonors?: TseDonorOrSupplier[];
  topSuppliers?: TseDonorOrSupplier[];
  originalDonors?: TseOriginalDonor[];
  recordCount?: number;
}

export interface TseElectoralHistoryEntry {
  year: number;
  office: string;
  party: { acronym: string; name: string };
  ballotNumber: string | null;
  electionResult: TseCandidacyStatus | null;
}

export interface TseElectoralHistory {
  status: "available" | "not_found";
  candidacies: TseElectoralHistoryEntry[];
}

export interface TseProposition {
  propositionId: string;
  type: string | null;
  number: number | null;
  year: number | null;
  summary: string | null;
  presentedAt: string | null;
  url: string;
}

export interface TsePropositions {
  status: TseDomainStatus;
  items: TseProposition[];
}

export interface TseRollCallVote {
  votacaoId: string;
  propositionId: string | null;
  date: string | null;
  description: string | null;
  approved: number | null;
  officialVote: string | null;
  voteRegisteredAt: string | null;
}

export interface TseRollCallVotes {
  status: TseDomainStatus;
  items: TseRollCallVote[];
}

export interface TseCandidateProfile {
  id: string;
  fullName: string | null;
  ballotName: string | null;
  ballotNumber: string | null;
  office: { name: string; level: string };
  party: { acronym: string; name: string; number: string };
  federation: { acronym: string; name: string } | null;
  coalition: { name: string } | null;
  uf: string | null;
  birthDate: string | null;
  bornInMunicipality: { municipality_name: string; uf: string } | null;
  educationLevel: string | null;
  occupation: string | null;
  candidacyStatus: TseCandidacyStatus | null;
  declaredAssets: TseDeclaredAsset[];
  totalDeclaredAssetsBrl: number;
  /** Relativo ao mesmo diretório de `<uf>/<ano>/` (ex.: `"photos/<id>.jpg"`); `null` = sem foto divulgável no TSE. */
  photoPath: string | null;
  campaignFinance: TseCampaignFinance;
  electoralHistory: TseElectoralHistory;
  propositions: TsePropositions;
  rollCallVotes: TseRollCallVotes;
  meta: TseMeta;
}

export interface TsePresidentialTicket {
  ballotNumber: string;
  party: { acronym: string; name: string; number: string };
  federation: { acronym: string; name: string } | null;
  coalition: { name: string } | null;
  president: TseCandidateProfile | null;
  vicePresident: TseCandidateProfile | null;
}

export interface TsePresidentialTicketsFile {
  meta: TseMeta;
  tickets: TsePresidentialTicket[];
}

/**
 * `connections.json` (Fase 1D — Bloco F). Ver docs/frontend-data-contract.md
 * — cada conexão é derivada de dado já ingerido, sempre com ao menos uma
 * evidência real. `subject_type`/`object_type` variam por `connection_type`
 * (ver tabela no contrato); este arquivo só espelha a forma, não reinterpreta.
 */
export type TseConnectionType =
  | "party_membership"
  | "running_mate"
  | "senate_alternate"
  | "campaign_donor"
  | "campaign_supplier"
  | "authored_proposition";

export type TseConnectionEntityType = "candidacy" | "person" | "party" | "donor" | "supplier" | "proposition";

export interface TseConnectionEvidence {
  source_url: string;
  source_identifier: string;
}

export interface TseConnection {
  connection_type: TseConnectionType;
  subject_type: TseConnectionEntityType;
  subject_id: string;
  object_type: TseConnectionEntityType;
  object_id: string;
  object_label: string;
  evidence: TseConnectionEvidence[];
}

export interface TseConnectionsFile {
  connections: TseConnection[];
  countsByType: Record<string, number>;
}
