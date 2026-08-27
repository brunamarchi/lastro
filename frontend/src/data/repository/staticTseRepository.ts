import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import { withBasePath } from "@/lib/basePath";
import { slugify } from "@/lib/slugify";
import type {
  CampaignDonation,
  CandidateProfile,
  ConnectionGraphData,
  ElectionConfig,
  LegislativeProject,
  OfficeConfig,
  OfficeSlug,
  StateInfo,
  UfCode,
  VotingRecord,
} from "@/types/domain";

import type { LastroRepository } from "./types";
import type { TseCandidateProfile, TseIndex, TseIndexEntry } from "./tseExportTypes";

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

function toCandidateProfile(profile: TseCandidateProfile, uf: UfCode, year: string): CandidateProfile {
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
    // `photoPath` no contrato é relativo a `<uf>/<ano>/` (ex.: "photos/<id>.jpg").
    // O diretório público real é servido em `/data/<uf>/<ano>/...`; basePath
    // do GitHub Pages é aplicado aqui, uma única vez, na origem do dado —
    // nunca recomputado nos componentes (ver src/lib/basePath.ts).
    photoUrl: profile.photoPath
      ? withBasePath(`/data/${uf}/${year}/${profile.photoPath}`)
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
    return undefined;
  }

  async listAllCandidates(): Promise<CandidateProfile[]> {
    const all: CandidateProfile[] = [];
    for (const uf of await this.listUfsWithData()) {
      const index = await this.loadIndex(uf);
      if (!index) continue;
      all.push(...(await this.profilesFor(uf, index.candidates)));
    }
    return all;
  }

  async listCandidatesByOffice(uf: string, office: string): Promise<CandidateProfile[]> {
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
