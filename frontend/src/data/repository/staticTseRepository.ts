import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import { withBasePath } from "@/lib/basePath";
import { slugify } from "@/lib/slugify";
import type {
  CampaignDonation,
  CampaignFinance,
  CandidateProfile,
  ConnectionCategory,
  ConnectionEdge,
  ConnectionEdgeType,
  ConnectionGraphData,
  ConnectionNode,
  ConnectionNodeType,
  ElectionConfig,
  ElectoralHistory,
  EvidenceRef,
  FinanceParty,
  LegislativeProject,
  OfficeConfig,
  OfficeSlug,
  PropositionsSection,
  RollCallVotesSection,
  StateInfo,
  UfCode,
  VotingRecord,
} from "@/types/domain";

import type { LastroRepository } from "./types";
import type {
  TseCampaignFinance,
  TseCandidateProfile,
  TseConnection,
  TseConnectionsFile,
  TseDonorOrSupplier,
  TseElectoralHistory,
  TseIndex,
  TseIndexEntry,
  TsePresidentialTicket,
  TsePresidentialTicketsFile,
  TsePropositions,
  TseRollCallVotes,
} from "./tseExportTypes";

/**
 * Lê os JSONs estáticos exportados por `lastro_etl.export.static_export`
 * (ver docs/frontend-data-contract.md) direto do disco, em `public/data/`
 * por padrão. Usa `node:fs` (não `fetch`) porque roda em build time /
 * Server Components — o mesmo processo Node que gera o site estático, não
 * o navegador. A busca client-side (ver src/components/CandidateSearch.tsx)
 * recebe os dados já embutidos na página pelo server component, sem fazer
 * fetch nenhum.
 *
 * `dataDir` é injetável (default: `public/data` real) só pra teste —
 * `etl/tests/tse_fixtures.py`-style: fixtures sintéticas num diretório
 * temporário, nunca os 695 candidatos reais.
 *
 * Nomes completos, nomes de urna e nomes de município são dados públicos
 * do TSE — não são segredo. CPF, HMAC, pepper e e-mail nunca chegam a
 * esses JSONs em primeiro lugar (ver `static_export.py`); esta classe não
 * precisa (e não faz) nenhuma filtragem adicional.
 */

// Nomes completos das UFs — só pra exibição, mesmo conjunto que
// src/data/mock/states.ts já usava. Puramente geográfico, não é dado do
// TSE nem precisa vir do pipeline.
const UF_NAMES: Record<string, string> = {
  sc: "Santa Catarina",
  sp: "São Paulo",
  rj: "Rio de Janeiro",
  mg: "Minas Gerais",
  rs: "Rio Grande do Sul",
};

const DEFAULT_DATA_DIR = path.join(process.cwd(), "public", "data");

async function readJson<T>(filePath: string): Promise<T | undefined> {
  try {
    const raw = await readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

async function listDirs(dirPath: string): Promise<string[]> {
  return readdir(dirPath).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [] as string[];
    throw error;
  });
}

/** Determinístico (mesmo id -> mesma cor sempre) — nunca um dado real, só estética. */
function colorFor(seed: string): string {
  const palette = ["#2F5D50", "#8A4B2E", "#3B5B8C", "#7A3B69", "#4B6B3A", "#8C5B2F"];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % palette.length;
  return palette[Math.abs(hash) % palette.length];
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ageFrom(birthDateBr: string | null): number | undefined {
  if (!birthDateBr) return undefined;
  const [day, month, year] = birthDateBr.split("/").map(Number);
  if (!day || !month || !year) return undefined;
  const birth = new Date(Date.UTC(year, month - 1, day));
  const now = new Date();
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const hasHadBirthdayThisYear =
    now.getUTCMonth() > birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() >= birth.getUTCDate());
  if (!hasHadBirthdayThisYear) age -= 1;
  return age;
}

function toFinanceParty(d: TseDonorOrSupplier): FinanceParty {
  return {
    type: d.type,
    name: d.name ?? "Não identificado",
    isCandidateOrParty: d.isCandidateOrParty,
    totalBrl: d.totalBrl,
    transactionCount: d.transactionCount,
  };
}

function toCampaignFinance(finance: TseCampaignFinance): CampaignFinance {
  if (finance.status === "not_found") return { status: "not_found" };
  return {
    status: "available",
    totalRevenueBrl: finance.totalRevenueBrl,
    totalExpenseBrl: finance.totalExpenseBrl,
    revenueByFonte: finance.revenueByFonte?.map((r) => ({ label: r.fonte, totalBrl: r.totalBrl })),
    expenseByCategory: finance.expenseByCategory?.map((e) => ({
      label: e.origem,
      totalBrl: e.totalBrl,
    })),
    topDonors: finance.topDonors?.map(toFinanceParty),
    topSuppliers: finance.topSuppliers?.map(toFinanceParty),
    originalDonors: finance.originalDonors?.map((d) => ({
      type: d.type,
      name: d.name ?? "Não identificado",
      amountBrl: d.amountBrl,
      date: d.date ?? undefined,
    })),
  };
}

function toElectoralHistory(history: TseElectoralHistory): ElectoralHistory {
  return {
    status: history.status,
    candidacies: history.candidacies.map((c) => ({
      year: c.year,
      office: c.office,
      party: c.party.acronym,
      ballotNumber: c.ballotNumber ?? undefined,
      resultDescription: c.electionResult?.description,
      resultPending: c.electionResult?.pending_determination ?? false,
    })),
  };
}

function toPropositions(props: TsePropositions): PropositionsSection {
  return {
    status: props.status,
    items: props.items.map((p) => ({
      id: p.propositionId,
      type: p.type ?? "—",
      number: p.number,
      year: p.year,
      summary: p.summary ?? "",
      presentedAt: p.presentedAt ?? undefined,
      sourceUrl: p.url,
    })),
  };
}

const CAMARA_ROLL_CALL_SEARCH_URL = "https://www.camara.leg.br/plenario/votacoes";

function toRollCallVotes(votes: TseRollCallVotes): RollCallVotesSection {
  return {
    status: votes.status,
    items: votes.items.map((v) => ({
      id: v.votacaoId,
      propositionId: v.propositionId,
      date: v.date ?? undefined,
      description: v.description ?? "",
      officialVote: v.officialVote ?? "Não informado",
      approved: v.approved === 1 ? true : v.approved === 0 ? false : undefined,
      // Ficha da proposição quando existe (mesmo padrão de `propositions.url`);
      // sem propositionId, aponta pra busca de votações do Plenário — nunca
      // uma URL inventada por votação individual (a API não expõe uma).
      sourceUrl: v.propositionId
        ? `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${v.propositionId}`
        : CAMARA_ROLL_CALL_SEARCH_URL,
    })),
  };
}

/**
 * `photoDir` é o segmento de diretório real onde o pipeline gravou as fotos
 * (`sc` pra candidaturas estaduais, `br` pra chapa presidencial — ver
 * `export_presidential_ticket`) — pode divergir de `uf` (campo de exibição
 * da cédula) no caso de Presidente/Vice, que não têm UF própria no TSE mas
 * são mostrados dentro da cédula de cada estado.
 */
function toCandidateProfile(
  profile: TseCandidateProfile,
  uf: UfCode,
  year: string,
  photoDir: string = uf,
): CandidateProfile {
  const name = profile.fullName ?? profile.ballotName ?? "Nome não informado";
  return {
    id: profile.id,
    name: profile.ballotName ?? name,
    party: profile.party.acronym,
    ballotNumber: profile.ballotNumber ?? "",
    office: slugify(profile.office.name) as OfficeSlug,
    uf,
    avatarInitials: initialsFor(profile.ballotName ?? name),
    avatarColor: colorFor(profile.id),
    // `photoPath` no contrato é relativo a `<photoDir>/<ano>/` (ex.: "photos/<id>.jpg").
    // O diretório público real é servido em `/data/<photoDir>/<ano>/...`; basePath
    // do GitHub Pages é aplicado aqui, uma única vez, na origem do dado —
    // nunca recomputado nos componentes (ver src/lib/basePath.ts).
    photoUrl: profile.photoPath
      ? withBasePath(`/data/${photoDir}/${year}/${profile.photoPath}`)
      : undefined,
    age: ageFrom(profile.birthDate),
    birthplace: profile.bornInMunicipality
      ? `${profile.bornInMunicipality.municipality_name}/${profile.bornInMunicipality.uf}`
      : undefined,
    profession: profile.occupation ?? undefined,
    educationLevel: profile.educationLevel ?? undefined,
    declaredAssets: profile.declaredAssets.map((asset) => ({
      type: asset.type ?? "Bem declarado",
      description: asset.description ?? "",
      valueBrl: asset.valueBrl ?? "0",
    })),
    totalDeclaredAssetsBrl: profile.totalDeclaredAssetsBrl,
    candidacyStatus: profile.candidacyStatus
      ? {
          description: profile.candidacyStatus.description,
          pendingDetermination: profile.candidacyStatus.pending_determination,
        }
      : undefined,
    campaignFinance: toCampaignFinance(profile.campaignFinance),
    electoralHistory: toElectoralHistory(profile.electoralHistory),
    propositions: toPropositions(profile.propositions),
    rollCallVotes: toRollCallVotes(profile.rollCallVotes),
  };
}

const CONNECTION_CATEGORY: Record<ConnectionEdgeType, ConnectionCategory> = {
  party_membership: "politica",
  running_mate: "politica",
  senate_alternate: "politica",
  campaign_donor: "campanha",
  campaign_supplier: "campanha",
  authored_proposition: "projetos",
};

function connectionEdgeLabel(type: ConnectionEdgeType, centerIsSubject: boolean): string {
  switch (type) {
    case "party_membership":
      return "Filiado a";
    case "campaign_donor":
      return "Recebeu de";
    case "campaign_supplier":
      return "Contratou";
    case "authored_proposition":
      return "Autor de";
    case "running_mate":
      return centerIsSubject ? "Vice" : "Presidente";
    case "senate_alternate":
      return centerIsSubject ? "Suplente" : "Senador";
  }
}

function connectionOtherNodeType(type: ConnectionEdgeType, otherIsObject: boolean): ConnectionNodeType {
  switch (type) {
    case "party_membership":
      return "partido";
    case "campaign_donor":
      return "doador";
    case "campaign_supplier":
      return "fornecedor";
    case "authored_proposition":
      return "projeto";
    case "running_mate":
      return otherIsObject ? "vice" : "candidato";
    case "senate_alternate":
      return otherIsObject ? "suplente" : "candidato";
  }
}

function connectionEdgeDescription(
  type: ConnectionEdgeType,
  objectLabel: string,
  centerIsSubject: boolean,
): string {
  switch (type) {
    case "party_membership":
      return `Filiação partidária a ${objectLabel}, conforme cadastro do TSE.`;
    case "campaign_donor":
      return "Doação de campanha registrada na prestação de contas eleitoral de 2026 (TSE).";
    case "campaign_supplier":
      return "Contratação de fornecedor de campanha registrada na prestação de contas eleitoral de 2026 (TSE).";
    case "authored_proposition":
      return "Projeto de autoria registrado na Câmara dos Deputados.";
    case "running_mate":
      return centerIsSubject
        ? `Compõem a mesma chapa presidencial — vice desta candidatura.`
        : "Compõem a mesma chapa presidencial.";
    case "senate_alternate":
      return centerIsSubject
        ? "Compõem a mesma candidatura ao Senado, na condição de suplente."
        : "Compõem a mesma candidatura ao Senado.";
  }
}

/** Nunca inventa uma URL — só descreve, a partir do domínio real, de onde a evidência veio. */
function describeEvidenceSource(sourceUrl: string): string {
  if (sourceUrl.includes("camara.leg.br")) return "Câmara dos Deputados — API de Dados Abertos";
  if (sourceUrl.includes("prestacao_contas")) return "TSE — Prestação de Contas Eleitorais";
  if (sourceUrl.includes("consulta_cand")) return "TSE — Cadastro de Candidaturas";
  return "Tribunal Superior Eleitoral";
}

function toEvidenceRefs(evidence: TseConnection["evidence"]): EvidenceRef[] {
  return evidence.map((item) => ({
    label: describeEvidenceSource(item.source_url),
    sourceUrl: item.source_url,
    sourceIdentifier: item.source_identifier,
  }));
}

interface CandidacyDirectoryEntry {
  label: string;
  sublabel: string;
  candidateId: string;
}

export class StaticTseRepository implements LastroRepository {
  private readonly dataDir: string;

  constructor(dataDir: string = DEFAULT_DATA_DIR) {
    this.dataDir = dataDir;
  }

  private file(...segments: string[]): string {
    return path.join(this.dataDir, ...segments);
  }

  private async listUfsWithData(): Promise<UfCode[]> {
    const entries = await listDirs(this.dataDir);
    return entries.filter((entry): entry is UfCode => entry in UF_NAMES);
  }

  private async latestYearDir(uf: string): Promise<string | undefined> {
    const entries = await listDirs(this.file(uf));
    const years = entries.filter((entry) => /^\d{4}$/.test(entry)).sort();
    return years.at(-1);
  }

  private async loadIndex(uf: string): Promise<TseIndex | undefined> {
    const year = await this.latestYearDir(uf);
    if (!year) return undefined;
    return readJson<TseIndex>(this.file(uf, year, "index.json"));
  }

  private async loadFullProfile(uf: string, id: string): Promise<CandidateProfile | undefined> {
    const year = await this.latestYearDir(uf);
    if (!year) return undefined;
    const raw = await readJson<TseCandidateProfile>(
      this.file(uf, year, "candidates", `${id}.json`),
    );
    return raw ? toCandidateProfile(raw, uf as UfCode, year) : undefined;
  }

  private async profilesFor(uf: string, entries: TseIndexEntry[]): Promise<CandidateProfile[]> {
    const profiles = await Promise.all(entries.map((entry) => this.loadFullProfile(uf, entry.id)));
    return profiles.filter((profile): profile is CandidateProfile => profile !== undefined);
  }

  /**
   * Presidente/Vice não têm `candidates/<id>.json` próprio — a chapa
   * nacional é exportada só em `br/<ano>/presidential-tickets.json` (ver
   * `export_presidential_ticket`), sem `offices/`/`candidates/` (cargo não
   * varia por UF). `displayUf` é a UF da cédula onde a chapa está sendo
   * mostrada — puramente de exibição, nunca afeta o caminho da foto.
   */
  private async listPresidentialCandidates(displayUf: UfCode): Promise<CandidateProfile[]> {
    const year = await this.latestYearDir("br");
    if (!year) return [];
    const file = await readJson<TsePresidentialTicketsFile>(
      this.file("br", year, "presidential-tickets.json"),
    );
    if (!file) return [];

    const profiles: CandidateProfile[] = [];
    for (const ticket of file.tickets) {
      const president = this.presidentialCandidateProfile(ticket.president, displayUf, year, ticket);
      if (!president) continue;
      const vice = this.presidentialCandidateProfile(ticket.vicePresident, displayUf, year, ticket);
      // Vice nunca aparece como candidato independente na cédula — só
      // aninhado dentro do Presidente (ver ElectionBallotOfficeConfig e
      // CandidateProfile.runningMate).
      if (vice) president.runningMate = vice;
      profiles.push(president);
    }
    return profiles;
  }

  private presidentialCandidateProfile(
    raw: TseCandidateProfile | null,
    displayUf: UfCode,
    year: string,
    ticket: TsePresidentialTicket,
  ): CandidateProfile | undefined {
    if (!raw) return undefined;
    const profile = toCandidateProfile(raw, displayUf, year, "br");
    profile.office = "presidente";
    // Federação/coligação da chapa não têm campo próprio em CandidateProfile
    // hoje — nome do partido já cobre o essencial; `ticket` fica disponível
    // aqui caso seja preciso estender no futuro sem reabrir o contrato.
    void ticket;
    return profile;
  }

  private async getPresidentialCandidateById(id: string): Promise<CandidateProfile | undefined> {
    // Sem UF de exibição conhecida nesta chamada (getCandidate não recebe
    // UF) — "sc" é só o rótulo cosmético de fallback, não afeta os dados
    // reais do candidato (nome, partido, foto, chapa).
    const candidates = await this.listPresidentialCandidates("sc");
    for (const president of candidates) {
      if (president.id === id) return president;
      if (president.runningMate?.id === id) {
        // Vice consultado diretamente por id (ex.: navegação profunda) ainda
        // é um perfil completo — só não aparece list(ado) como cédula própria.
        return president.runningMate;
      }
    }
    return undefined;
  }

  async listStates(): Promise<StateInfo[]> {
    const ufsWithData = new Set(await this.listUfsWithData());
    return Object.entries(UF_NAMES).map(([code, name]) => ({
      code: code as UfCode,
      name,
      hasDemoData: ufsWithData.has(code as UfCode),
    }));
  }

  async getElectionConfig(uf: string): Promise<ElectionConfig | undefined> {
    const index = await this.loadIndex(uf);
    if (!index) return undefined;

    const officesBySlug = new Map<string, OfficeConfig>();
    for (const candidate of index.candidates) {
      if (!officesBySlug.has(candidate.officeSlug)) {
        officesBySlug.set(candidate.officeSlug, {
          slug: candidate.officeSlug as OfficeSlug,
          name: candidate.officeName,
          scope: candidate.uf ? "estadual" : "nacional",
          // Número de vagas vem de `consulta_vagas`, ainda não ingerida
          // pelo pipeline — omitido em vez de inventado (ver OfficeConfig).
        });
      }
    }

    return {
      id: `${index.meta.year}-${uf}`,
      year: index.meta.year,
      name: `Eleições ${index.meta.year}`,
      uf: uf as UfCode,
      offices: Array.from(officesBySlug.values()),
    };
  }

  async getCandidate(id: string): Promise<CandidateProfile | undefined> {
    // O id não carrega a UF — precisamos achar em qual UF esse candidato
    // está. Nesta fase só "sc" tem dado real; ver listStates().
    for (const uf of await this.listUfsWithData()) {
      const profile = await this.loadFullProfile(uf, id);
      if (profile) return profile;
    }
    // Presidente/Vice não têm candidates/<id>.json — só existem dentro de
    // br/<ano>/presidential-tickets.json (ver listPresidentialCandidates).
    return this.getPresidentialCandidateById(id);
  }

  async listAllCandidates(): Promise<CandidateProfile[]> {
    const ufs = await this.listUfsWithData();
    const all: CandidateProfile[] = [];
    for (const uf of ufs) {
      const index = await this.loadIndex(uf);
      if (index) all.push(...(await this.profilesFor(uf, index.candidates)));
    }
    // Presidente/Vice são nacionais (uma chapa só, não por UF) — listados
    // uma única vez aqui, não dentro do loop acima, senão duplicariam por
    // UF quando mais de um estado tiver dado real.
    if (ufs.length > 0) all.push(...(await this.listPresidentialCandidates(ufs[0])));
    return all;
  }

  async listCandidatesByOffice(uf: string, office: string): Promise<CandidateProfile[]> {
    if (office === "presidente") {
      return this.listPresidentialCandidates(uf as UfCode);
    }
    const index = await this.loadIndex(uf);
    if (!index) return [];
    const entries = index.candidates.filter((entry) => entry.officeSlug === office);
    return this.profilesFor(uf, entries);
  }

  async searchCandidates(uf: string, query: string): Promise<CandidateProfile[]> {
    const index = await this.loadIndex(uf);
    if (!index) return [];
    const normalized = query.trim().toLowerCase();
    const entries = normalized
      ? index.candidates.filter(
          (entry) =>
            entry.fullName?.toLowerCase().includes(normalized) ||
            entry.ballotName?.toLowerCase().includes(normalized) ||
            entry.ballotNumber?.includes(normalized),
        )
      : index.candidates;
    return this.profilesFor(uf, entries);
  }

  // As três seções abaixo (votações, projetos, doações "soltas") não têm
  // método de listagem próprio no dado real — `rollCallVotes`/`propositions`/
  // `campaignFinance` já vêm embutidos no perfil completo do candidato
  // (`getCandidate`), que é o que as telas de Votações/Projetos/Dinheiro
  // consomem hoje. Estes três métodos continuam existindo só pra satisfazer
  // `LastroRepository` (usada também por `MockLastroRepository`, que ainda
  // representa esses domínios como listas soltas nas fixtures sintéticas).

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async listVotesByCandidate(candidateId: string): Promise<VotingRecord[]> {
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async listProjectsByCandidate(candidateId: string): Promise<LegislativeProject[]> {
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async listDonationsByCandidate(candidateId: string): Promise<CampaignDonation[]> {
    return [];
  }

  /**
   * `connections.json` só existe por UF (ver contrato) — nesta fase, só
   * "sc" tem dado real, então é a única fonte lida aqui. Já inclui as
   * conexões nacionais (chapa presidencial) derivadas junto da UF (ver
   * `export_connections`, nota sobre os dois `election_id`s).
   */
  private async loadConnectionsFile(): Promise<TseConnectionsFile | undefined> {
    const ufs = await this.listUfsWithData();
    if (ufs.length === 0) return undefined;
    const year = await this.latestYearDir(ufs[0]);
    if (!year) return undefined;
    return readJson<TseConnectionsFile>(this.file(ufs[0], year, "connections.json"));
  }

  /**
   * candidacyId -> nome/partido/cargo, cobrindo os 695 candidatos de SC e as
   * 26 pessoas das 13 chapas presidenciais — os dois universos que
   * `connections.json` referencia como `subject_type`/`object_type`
   * `"candidacy"`. Necessário porque `object_label` de conexões desse tipo
   * é um RÓTULO DE PAPEL ("VICE-PRESIDENTE", "2º SUPLENTE"), não o nome da
   * pessoa — o nome vem de cá.
   */
  private async buildCandidacyDirectory(): Promise<Map<string, CandidacyDirectoryEntry>> {
    const directory = new Map<string, CandidacyDirectoryEntry>();
    const ufs = await this.listUfsWithData();
    for (const uf of ufs) {
      const index = await this.loadIndex(uf);
      if (!index) continue;
      for (const entry of index.candidates) {
        const name = entry.ballotName ?? entry.fullName ?? "Nome não informado";
        directory.set(entry.id, {
          label: name,
          sublabel: `${entry.officeName} · ${entry.partyAcronym} · ${entry.ballotNumber ?? "—"}`,
          candidateId: entry.id,
        });
      }
      const year = await this.latestYearDir(uf);
      if (!year) continue;
      const ticketsFile = await readJson<TsePresidentialTicketsFile>(
        this.file("br", year, "presidential-tickets.json"),
      );
      if (!ticketsFile) continue;
      for (const ticket of ticketsFile.tickets) {
        for (const person of [ticket.president, ticket.vicePresident]) {
          if (!person) continue;
          const name = person.ballotName ?? person.fullName ?? "Nome não informado";
          directory.set(person.id, {
            label: name,
            sublabel: `${person.office.name} · ${person.party.acronym} · ${person.ballotNumber ?? "—"}`,
            candidateId: person.id,
          });
        }
      }
    }
    return directory;
  }

  async getConnectionGraph(candidateId: string): Promise<ConnectionGraphData | undefined> {
    const file = await this.loadConnectionsFile();
    if (!file) return undefined;

    const [directory, candidate] = await Promise.all([
      this.buildCandidacyDirectory(),
      this.getCandidate(candidateId),
    ]);
    if (!candidate) return undefined;

    // Bloco F liga `authored_proposition` à PESSOA (subject_type="person"),
    // não à candidatura — a única chave em comum entre os dois universos é
    // o `propositionId`, que já está em `candidate.propositions.items`
    // (resolvido pelo próprio pipeline). Achar o `subject_id` (personId)
    // desta candidatura via essa interseção — nunca inventando o vínculo,
    // só resolvendo um identificador que os dois arquivos já concordam.
    const ownPropositionIds = new Set((candidate.propositions?.items ?? []).map((p) => p.id));
    let personSubjectId: string | undefined;
    for (const connection of file.connections) {
      if (connection.connection_type !== "authored_proposition") continue;
      if (ownPropositionIds.has(connection.object_id)) {
        personSubjectId = connection.subject_id;
        break;
      }
    }

    const relevant = file.connections.filter((connection) => {
      if (connection.connection_type === "authored_proposition") {
        return personSubjectId !== undefined && connection.subject_id === personSubjectId;
      }
      if (connection.subject_id === candidateId) return true;
      return connection.object_type === "candidacy" && connection.object_id === candidateId;
    });

    if (relevant.length === 0) {
      return { centerNodeId: candidateId, nodes: [], edges: [] };
    }

    const propositionLabel = new Map(
      (candidate.propositions?.items ?? []).map((p) => [
        p.id,
        p.number ? `${p.type} ${p.number}/${p.year ?? ""}`.trim() : p.type,
      ]),
    );

    const nodes = new Map<string, ConnectionNode>();
    nodes.set(candidateId, {
      id: candidateId,
      type: "candidato",
      label: candidate.name,
      sublabel: `${candidate.party} · ${candidate.ballotNumber}`,
      candidateId,
    });

    const edges: ConnectionEdge[] = relevant.map((connection) => {
      const isAuthoredProposition = connection.connection_type === "authored_proposition";
      const centerIsSubject = isAuthoredProposition || connection.subject_id === candidateId;
      const otherId = isAuthoredProposition
        ? connection.object_id
        : centerIsSubject
          ? connection.object_id
          : connection.subject_id;
      const otherType = connectionOtherNodeType(connection.connection_type, centerIsSubject);

      if (!nodes.has(otherId)) {
        if (otherType === "partido") {
          nodes.set(otherId, { id: otherId, type: otherType, label: connection.object_id, sublabel: connection.object_label });
        } else if (otherType === "projeto") {
          nodes.set(otherId, {
            id: otherId,
            type: otherType,
            label: propositionLabel.get(otherId) ?? truncate(connection.object_label, 40),
            sublabel: connection.object_label,
          });
        } else if (otherType === "doador" || otherType === "fornecedor") {
          nodes.set(otherId, { id: otherId, type: otherType, label: connection.object_label });
        } else {
          // "candidato" | "vice" | "suplente" — resolvidos via directory (nome real, não o rótulo de papel).
          const entry = directory.get(otherId);
          nodes.set(otherId, {
            id: otherId,
            type: otherType,
            label: entry?.label ?? connection.object_label,
            sublabel: entry?.sublabel,
            candidateId: entry?.candidateId,
          });
        }
      }

      const source = centerIsSubject ? candidateId : otherId;
      const target = centerIsSubject ? otherId : candidateId;

      return {
        id: `${connection.connection_type}:${connection.subject_id}:${connection.object_id}`,
        source,
        target,
        type: connection.connection_type,
        category: CONNECTION_CATEGORY[connection.connection_type],
        label: connectionEdgeLabel(connection.connection_type, centerIsSubject),
        description: connectionEdgeDescription(connection.connection_type, connection.object_label, centerIsSubject),
        evidence: toEvidenceRefs(connection.evidence),
      };
    });

    return { centerNodeId: candidateId, nodes: [...nodes.values()], edges };
  }
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
