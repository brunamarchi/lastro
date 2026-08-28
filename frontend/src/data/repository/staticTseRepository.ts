import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import { withBasePath } from "@/lib/basePath";
import { slugify } from "@/lib/slugify";
import type {
  CampaignDonation,
  CampaignFinance,
  CandidateProfile,
  ConnectionGraphData,
  ElectionConfig,
  ElectoralHistory,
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

  // As quatro seções abaixo (votações, projetos, doações, grafo de
  // conexões) não têm fonte real ainda — nenhuma delas foi ingerida pelo
  // pipeline TSE (Fase 1B.2 só cobre candidatura + patrimônio). Retornar
  // vazio/undefined é intencional: a UI mostra "dados ainda não
  // disponíveis" em vez de inventar ou reaproveitar fixture. O parâmetro
  // fica sem uso de propósito — é exigido pela interface `LastroRepository`.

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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getConnectionGraph(candidateId: string): Promise<ConnectionGraphData | undefined> {
    return undefined;
  }
}
