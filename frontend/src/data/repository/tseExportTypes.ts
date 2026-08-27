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
  uf: string;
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
  meta: TseMeta;
}
