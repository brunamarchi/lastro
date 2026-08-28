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
  | "vice-governador"
  | "senador"
  | "1o-suplente"
  | "2o-suplente"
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
  /**
   * Número de vagas vem de `consulta_vagas`, dataset que o pipeline TSE
   * ainda não ingere (Fase 1B.2 só cobre candidatura + patrimônio) — por
   * isso é opcional. `undefined` significa "não sabemos ainda", nunca "0".
   */
  seats?: number;
}

export interface ElectionConfig {
  id: string;
  year: number;
  name: string;
  uf: UfCode;
  offices: OfficeConfig[];
}

/**
 * "Disponível" quando o pipeline TSE já ingeriu candidaturas reais pra esse
 * cargo/UF; "em preparação" quando o cargo é uma escolha real do eleitor
 * mas o backend ainda não tem os dados (hoje, só Presidente — o pipeline só
 * ingere candidaturas por UF, não o dataset nacional). Nunca "indisponível"
 * silenciosamente: a UI sempre mostra o cargo, com um estado explícito.
 */
export type BallotDataAvailability = "available" | "pending";

/**
 * Um cargo na cédula que o eleitor de fato vota. Deliberadamente distinto
 * de `OfficeConfig`: `OfficeConfig`/`ElectionConfig.offices` é derivado dos
 * cargos que aparecem nas candidaturas reais (inclui Vice-Governador,
 * 1º/2º Suplente — que existem como candidatura própria mas não são um
 * voto separado); `ElectionBallotOfficeConfig` é uma lista explícita e
 * curada de cargos-voto, nunca `distinct(candidate.office)`.
 */
export interface ElectionBallotOfficeConfig {
  /** Cargo real (existe no dado ingerido, ou vai existir — ver `dataAvailability`). */
  office: OfficeSlug;
  /** Texto de exibição na cédula — não reaproveita `DS_CARGO` cru do TSE. */
  label: string;
  /** Posição na cédula (1 = topo). Explícito, nunca ordem de inserção/alfabética. */
  order: number;
  /** Quantos candidatos o eleitor escolhe pra esse cargo nesta eleição/UF. */
  choicesAllowed: number;
  dataAvailability: BallotDataAvailability;
}

export interface ElectionBallotConfig {
  id: string;
  year: number;
  uf: UfCode;
  /** Sempre ordenado por `order` crescente — ver `getElectionBallotConfig`. */
  offices: ElectionBallotOfficeConfig[];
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
  /** Só existe nas fixtures sintéticas — o pipeline TSE não gera texto de campanha. */
  shortBio?: string;
  /** Iniciais + cor usadas para o avatar gerado — usado como fallback quando não há foto. */
  avatarInitials: string;
  avatarColor: string;
  /**
   * Path já resolvido (com basePath do GitHub Pages aplicado, ver
   * src/lib/basePath.ts) pra foto oficial do candidato exportada pelo
   * pipeline TSE (`photoPath` no contrato — ver
   * docs/frontend-data-contract.md). `undefined` quando o candidato não
   * tem foto divulgável no TSE — nunca uma URL inventada, nunca hotlink
   * pro CDN do TSE.
   */
  photoUrl?: string;
}

export interface DeclaredAsset {
  type: string;
  description: string;
  /** Como o TSE publica: string, formato brasileiro ("500000,00"). */
  valueBrl: string;
}

export interface CandidacyStatus {
  description: string;
  pendingDetermination: boolean;
}

/**
 * Três estados, nunca confundir com `undefined`/ausência: `available` tem
 * dado real; `not_found` é a fonte foi consultada e não achou nada pra
 * este candidato (resultado real, não erro/falha de carregamento);
 * `not_applicable` é o domínio nem se aplica (ex.: Votações da Câmara pra
 * quem nunca foi deputado federal). Ver docs/frontend-data-contract.md.
 */
export type DomainStatus = "available" | "not_found" | "not_applicable";

export interface FinanceBreakdownItem {
  label: string;
  totalBrl: number;
}

export interface FinanceParty {
  type: "PF" | "PJ" | null;
  name: string;
  isCandidateOrParty: boolean;
  totalBrl: number;
  transactionCount: number;
}

export interface OriginalDonor {
  type: "PF" | "PJ" | null;
  name: string;
  amountBrl: number;
  date?: string;
}

/**
 * `donorId`/`supplierId` do contrato NUNCA chegam aqui — são só chave de
 * agregação interna do pipeline (HMAC), a UI não tem motivo pra conhecer
 * nem exibir esse identificador pseudonimizado.
 */
export interface CampaignFinance {
  status: "available" | "not_found";
  totalRevenueBrl?: number;
  totalExpenseBrl?: number;
  revenueByFonte?: FinanceBreakdownItem[];
  expenseByCategory?: FinanceBreakdownItem[];
  topDonors?: FinanceParty[];
  topSuppliers?: FinanceParty[];
  originalDonors?: OriginalDonor[];
}

export interface ElectoralHistoryEntry {
  year: number;
  office: string;
  party: string;
  ballotNumber?: string;
  resultDescription?: string;
  /** `true` quando a Justiça Eleitoral ainda não tinha determinado o resultado no momento da extração. */
  resultPending: boolean;
}

export interface ElectoralHistory {
  status: "available" | "not_found";
  candidacies: ElectoralHistoryEntry[];
}

export interface RealProposition {
  id: string;
  type: string;
  number: number | null;
  year: number | null;
  summary: string;
  presentedAt?: string;
  sourceUrl: string;
}

export interface PropositionsSection {
  status: DomainStatus;
  items: RealProposition[];
}

export interface RealRollCallVote {
  id: string;
  propositionId: string | null;
  date?: string;
  description: string;
  /** Valor oficial verbatim (ex.: "Sim", "Não", "Abstenção") — nunca traduzido pra orientação política. */
  officialVote: string;
  /** Resultado da votação em si (aprovada/rejeitada) — distinto do voto individual do parlamentar (`officialVote`). */
  approved?: boolean;
  /** Link pra Câmara — ficha da proposição quando `propositionId` existe, senão a busca de votações do Plenário (nunca uma URL inventada). */
  sourceUrl: string;
}

export interface RollCallVotesSection {
  status: DomainStatus;
  items: RealRollCallVote[];
}

/**
 * Campos abaixo divididos em dois grupos:
 * - sempre presentes quando a candidatura vem do pipeline TSE real
 *   (idade, naturalidade, ocupação, escolaridade, patrimônio, situação);
 * - só existem nas fixtures sintéticas (maritalStatus, attendanceRate,
 *   projectsFiled, campaignSpending, bio, timeInState, previousElections)
 *   — por isso são opcionais aqui. `StaticTseRepository` nunca inventa um
 *   valor pra esses; `MockLastroRepository` continua preenchendo todos.
 */
export interface CandidateProfile extends CandidateSummary {
  age?: number;
  birthplace?: string;
  profession?: string;
  educationLevel?: string;
  declaredAssets?: DeclaredAsset[];
  totalDeclaredAssetsBrl?: number;
  candidacyStatus?: CandidacyStatus;

  /** Dinheiro de campanha real (Fase 1C — Bloco B). `undefined` só nas fixtures sintéticas/mock. */
  campaignFinance?: CampaignFinance;
  /** Candidaturas da mesma pessoa em eleições anteriores (Fase 1C — Bloco C). */
  electoralHistory?: ElectoralHistory;
  /** Proposições de autoria na Câmara — só quando a pessoa tem mandato federal identificado. */
  propositions?: PropositionsSection;
  /** Votos nominais na Câmara — cobertura parcial, ver contrato. */
  rollCallVotes?: RollCallVotesSection;
  /** Presente só na chapa presidencial — nunca é uma escolha de cédula própria. */
  runningMate?: CandidateProfile;

  maritalStatus?: string;
  timeInState?: string;
  previousElections?: string;
  attendanceRate?: number;
  projectsFiled?: number;
  campaignSpending?: number;
  bio?: string;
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

/**
 * Vocabulário 1:1 com `connection_type`/tipo de entidade do backend (ver
 * docs/frontend-data-contract.md, "connections.json — conexões derivadas").
 * Deliberadamente não-genérico ("doador"/"fornecedor", não "empresa") —
 * cada tipo mapeia exatamente para o que o Evidence Engine derivou, sem
 * reinterpretação nem agrupamento novo no frontend.
 */
export type ConnectionNodeType =
  | "candidato"
  | "partido"
  | "vice"
  | "suplente"
  | "doador"
  | "fornecedor"
  | "projeto";

export interface ConnectionNode {
  id: string;
  type: ConnectionNodeType;
  label: string;
  sublabel?: string;
  /** Presente quando o node representa um candidato navegável no app. */
  candidateId?: string;
}

/** Mesmos 6 tipos que `lastro_etl.export.connections_export` deriva — nenhum outro existe. */
export type ConnectionEdgeType =
  | "party_membership"
  | "running_mate"
  | "senate_alternate"
  | "campaign_donor"
  | "campaign_supplier"
  | "authored_proposition";

/**
 * Categoria de exibição/filtro (agrupamento puramente visual, não um dado
 * novo) — ver ConnectionTypeFilters. "Política" = filiação/chapa/suplência;
 * "Campanha" = dinheiro; "Projetos" = autoria legislativa.
 */
export type ConnectionCategory = "politica" | "campanha" | "projetos";

export interface EvidenceRef {
  /** Rótulo amigável derivado da fonte (ex.: "TSE — Prestação de Contas") — nunca inventado, sempre a partir de `sourceUrl`/`sourceIdentifier` reais. */
  label: string;
  /** URL oficial real de onde o dado veio — sempre navegável, nunca um placeholder. */
  sourceUrl: string;
  /** Identificador do registro na fonte (ex. `SQ_RECEITA=...`) — não é PII, é a chave interna do dataset oficial. */
  sourceIdentifier: string;
  /** `true` só nas fixtures sintéticas (src/data/mock) — nunca no dado real do pipeline TSE. */
  isDemo?: boolean;
}

export interface ConnectionEdge {
  id: string;
  source: string;
  target: string;
  type: ConnectionEdgeType;
  category: ConnectionCategory;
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
