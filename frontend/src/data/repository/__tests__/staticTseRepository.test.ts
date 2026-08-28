import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { StaticTseRepository } from "@/data/repository/staticTseRepository";
import type {
  TseCandidateProfile,
  TseIndex,
  TsePresidentialTicketsFile,
} from "@/data/repository/tseExportTypes";

/**
 * Fixtures sintéticas escritas num diretório temporário — nunca os 695
 * candidatos reais de `public/data/sc/2026/` (mesmo espírito de
 * `etl/tests/tse_fixtures.py`: reproduz a FORMA real do contrato
 * (docs/frontend-data-contract.md), com dado inventado).
 */

const META = {
  source: "Tribunal Superior Eleitoral",
  sourceGeneratedAt: "27/08/2026",
  lastroProcessedAt: "2026-08-27T12:00:00-03:00",
  datasetHash: { consultaCand: "test-hash" },
  uf: "SC",
  year: 2026,
};

function indexFixture(): TseIndex {
  return {
    meta: META,
    candidates: [
      {
        id: "cand-1",
        fullName: "MARIA EXEMPLO DA SILVA",
        ballotName: "MARIA EXEMPLO",
        ballotNumber: "22222",
        officeSlug: "deputado-estadual",
        officeName: "DEPUTADO ESTADUAL",
        partyAcronym: "PL",
        uf: "SC",
      },
      {
        id: "cand-2",
        fullName: "JOAO EXEMPLO SOUZA",
        ballotName: "JOAO SOUZA",
        ballotNumber: "13000",
        officeSlug: "senador",
        officeName: "SENADOR",
        partyAcronym: "PT",
        uf: "SC",
      },
    ],
  };
}

/** Espelha os defaults que `_build_candidate_profile` grava quando o pipeline não tem enriquecimento pra esse candidato. */
const NO_ENRICHMENT = {
  campaignFinance: { status: "not_found" as const },
  electoralHistory: { status: "not_found" as const, candidacies: [] },
  propositions: { status: "not_applicable" as const, items: [] },
  rollCallVotes: { status: "not_applicable" as const, items: [] },
};

function profileFixture(id: string): TseCandidateProfile {
  const base: Record<string, TseCandidateProfile> = {
    "cand-1": {
      id: "cand-1",
      fullName: "MARIA EXEMPLO DA SILVA",
      ballotName: "MARIA EXEMPLO",
      ballotNumber: "22222",
      office: { name: "DEPUTADO ESTADUAL", level: "state" },
      party: { acronym: "PL", name: "PARTIDO LIBERAL", number: "22" },
      federation: null,
      coalition: { name: "COLIGAÇÃO EXEMPLO" },
      uf: "SC",
      birthDate: "01/01/1980",
      bornInMunicipality: { municipality_name: "FLORIANÓPOLIS", uf: "SC" },
      educationLevel: "SUPERIOR COMPLETO",
      occupation: "OUTROS",
      candidacyStatus: { tse_code: "-3", description: "#NE", pending_determination: true },
      declaredAssets: [
        { type: "Apartamento", description: "APARTAMENTO EXEMPLO", valueBrl: "500000,00" },
      ],
      totalDeclaredAssetsBrl: 500000,
      photoPath: "photos/cand-1.jpg",
      ...NO_ENRICHMENT,
      meta: META,
    },
    "cand-2": {
      id: "cand-2",
      fullName: "JOAO EXEMPLO SOUZA",
      ballotName: "JOAO SOUZA",
      ballotNumber: "13000",
      office: { name: "SENADOR", level: "state" },
      party: { acronym: "PT", name: "PARTIDO DOS TRABALHADORES", number: "13" },
      federation: { acronym: "FED-EXEMPLO", name: "FEDERAÇÃO EXEMPLO" },
      coalition: null,
      uf: "SC",
      birthDate: null,
      bornInMunicipality: null,
      educationLevel: null,
      occupation: null,
      candidacyStatus: null,
      declaredAssets: [],
      totalDeclaredAssetsBrl: 0,
      photoPath: null,
      ...NO_ENRICHMENT,
      meta: META,
    },
  };
  return base[id];
}

const BR_META = { ...META, uf: null };

function presidentialProfileFixture(
  id: string,
  officeName: "PRESIDENTE" | "VICE-PRESIDENTE",
  ballotName: string,
): TseCandidateProfile {
  return {
    id,
    fullName: ballotName,
    ballotName,
    ballotNumber: "13",
    office: { name: officeName, level: "federal" },
    party: { acronym: "PT", name: "PARTIDO DOS TRABALHADORES", number: "13" },
    federation: null,
    coalition: { name: "COLIGAÇÃO EXEMPLO" },
    uf: null,
    birthDate: null,
    bornInMunicipality: null,
    educationLevel: null,
    occupation: null,
    candidacyStatus: null,
    declaredAssets: [],
    totalDeclaredAssetsBrl: 0,
    photoPath: `photos/${id}.jpg`,
    ...NO_ENRICHMENT,
    meta: BR_META,
  };
}

function ticketsFixture(): TsePresidentialTicketsFile {
  return {
    meta: BR_META,
    tickets: [
      {
        ballotNumber: "13",
        party: { acronym: "PT", name: "PARTIDO DOS TRABALHADORES", number: "13" },
        federation: null,
        coalition: { name: "COLIGAÇÃO EXEMPLO" },
        president: presidentialProfileFixture("pres-1", "PRESIDENTE", "PRESIDENTE EXEMPLO"),
        vicePresident: presidentialProfileFixture("vice-1", "VICE-PRESIDENTE", "VICE EXEMPLO"),
      },
    ],
  };
}

let dataDir: string;

beforeEach(async () => {
  dataDir = await mkdtemp(path.join(tmpdir(), "lastro-static-tse-"));
  const yearDir = path.join(dataDir, "sc", "2026");
  await mkdir(path.join(yearDir, "candidates"), { recursive: true });
  await writeFile(path.join(yearDir, "index.json"), JSON.stringify(indexFixture()));
  await writeFile(
    path.join(yearDir, "candidates", "cand-1.json"),
    JSON.stringify(profileFixture("cand-1")),
  );
  await writeFile(
    path.join(yearDir, "candidates", "cand-2.json"),
    JSON.stringify(profileFixture("cand-2")),
  );

  const brYearDir = path.join(dataDir, "br", "2026");
  await mkdir(brYearDir, { recursive: true });
  await writeFile(
    path.join(brYearDir, "presidential-tickets.json"),
    JSON.stringify(ticketsFixture()),
  );
});

afterEach(async () => {
  await rm(dataDir, { recursive: true, force: true });
});

describe("StaticTseRepository", () => {
  it("marca só a UF com diretório de dados como disponível", async () => {
    const repo = new StaticTseRepository(dataDir);
    const states = await repo.listStates();
    expect(states.find((s) => s.code === "sc")?.hasDemoData).toBe(true);
    expect(states.find((s) => s.code === "sp")?.hasDemoData).toBe(false);
  });

  it("deriva a configuração de eleição a partir do índice real (filtro por cargo)", async () => {
    const repo = new StaticTseRepository(dataDir);
    const election = await repo.getElectionConfig("sc");
    expect(election?.offices.map((o) => o.slug).sort()).toEqual(
      ["deputado-estadual", "senador"].sort(),
    );
    // Número de vagas não vem do pipeline ainda — nunca inventado.
    expect(election?.offices.every((o) => o.seats === undefined)).toBe(true);
  });

  it("busca real por nome, nome de urna e número", async () => {
    const repo = new StaticTseRepository(dataDir);
    expect((await repo.searchCandidates("sc", "maria")).map((c) => c.id)).toEqual(["cand-1"]);
    expect((await repo.searchCandidates("sc", "SOUZA")).map((c) => c.id)).toEqual(["cand-2"]);
    expect((await repo.searchCandidates("sc", "13000")).map((c) => c.id)).toEqual(["cand-2"]);
    expect(await repo.searchCandidates("sc", "zzz-inexistente")).toHaveLength(0);
  });

  it("filtra candidatos por cargo sem misturar outros cargos", async () => {
    const repo = new StaticTseRepository(dataDir);
    const senadores = await repo.listCandidatesByOffice("sc", "senador");
    expect(senadores.map((c) => c.id)).toEqual(["cand-2"]);
    expect(senadores.every((c) => c.office === "senador")).toBe(true);
  });

  it("abre o perfil completo de um candidato real", async () => {
    const repo = new StaticTseRepository(dataDir);
    const profile = await repo.getCandidate("cand-1");
    expect(profile?.name).toBe("MARIA EXEMPLO");
    expect(profile?.party).toBe("PL");
    expect(profile?.office).toBe("deputado-estadual");
    expect(profile?.birthplace).toBe("FLORIANÓPOLIS/SC");
    expect(profile?.age).toBeGreaterThan(0);
  });

  it("retorna undefined para candidato inexistente (fallback)", async () => {
    const repo = new StaticTseRepository(dataDir);
    expect(await repo.getCandidate("nao-existe")).toBeUndefined();
  });

  it("retorna listas vazias quando a UF não tem dado (fallback quando JSON não existe)", async () => {
    const repo = new StaticTseRepository(dataDir);
    expect(await repo.getElectionConfig("rj")).toBeUndefined();
    expect(await repo.listCandidatesByOffice("rj", "senador")).toEqual([]);
    expect(await repo.searchCandidates("rj", "qualquer")).toEqual([]);
  });

  it("não quebra quando o diretório de dados nem existe", async () => {
    const repo = new StaticTseRepository(path.join(dataDir, "diretorio-que-nao-existe"));
    expect(await repo.listAllCandidates()).toEqual([]);
    expect((await repo.listStates()).every((s) => !s.hasDemoData)).toBe(true);
  });

  it("mapeia patrimônio declarado (candidato com bem e sem bem)", async () => {
    const repo = new StaticTseRepository(dataDir);
    const comBem = await repo.getCandidate("cand-1");
    expect(comBem?.declaredAssets).toHaveLength(1);
    expect(comBem?.totalDeclaredAssetsBrl).toBe(500000);

    const semBem = await repo.getCandidate("cand-2");
    expect(semBem?.declaredAssets).toEqual([]);
    expect(semBem?.totalDeclaredAssetsBrl).toBe(0);
  });

  it("nunca expõe CPF, HMAC, pepper ou e-mail no objeto mapeado", async () => {
    const repo = new StaticTseRepository(dataDir);
    const profile = await repo.getCandidate("cand-1");
    const serialized = JSON.stringify(profile).toLowerCase();
    expect(serialized).not.toContain("cpf");
    expect(serialized).not.toContain("hmac");
    expect(serialized).not.toContain("pepper");
    expect(serialized).not.toContain("email");
  });

  it("seções ainda sem fonte real retornam vazio/undefined, nunca fixture", async () => {
    const repo = new StaticTseRepository(dataDir);
    expect(await repo.listVotesByCandidate("cand-1")).toEqual([]);
    expect(await repo.listProjectsByCandidate("cand-1")).toEqual([]);
    expect(await repo.listDonationsByCandidate("cand-1")).toEqual([]);
    expect(await repo.getConnectionGraph("cand-1")).toBeUndefined();
  });

  describe("photoUrl — resolução do photoPath do contrato", () => {
    const originalBasePath = process.env.NEXT_PUBLIC_BASE_PATH;

    afterEach(() => {
      process.env.NEXT_PUBLIC_BASE_PATH = originalBasePath;
    });

    it("resolve photoUrl a partir de photoPath quando o candidato tem foto", async () => {
      process.env.NEXT_PUBLIC_BASE_PATH = "";
      const repo = new StaticTseRepository(dataDir);
      const comFoto = await repo.getCandidate("cand-1");
      expect(comFoto?.photoUrl).toBe("/data/sc/2026/photos/cand-1.jpg");
    });

    it("photoUrl é undefined quando photoPath é null (candidato sem foto no TSE)", async () => {
      const repo = new StaticTseRepository(dataDir);
      const semFoto = await repo.getCandidate("cand-2");
      expect(semFoto?.photoUrl).toBeUndefined();
    });

    it("aplica o basePath do GitHub Pages no photoUrl quando NEXT_PUBLIC_BASE_PATH está setada", async () => {
      process.env.NEXT_PUBLIC_BASE_PATH = "/lastro";
      const repo = new StaticTseRepository(dataDir);
      const comFoto = await repo.getCandidate("cand-1");
      expect(comFoto?.photoUrl).toBe("/lastro/data/sc/2026/photos/cand-1.jpg");
    });

    it("photoUrl nunca aponta pro CDN do TSE — só pro diretório estático do próprio site", async () => {
      const repo = new StaticTseRepository(dataDir);
      const comFoto = await repo.getCandidate("cand-1");
      expect(comFoto?.photoUrl).not.toContain("tse.jus.br");
      expect(comFoto?.photoUrl).not.toMatch(/^https?:\/\//);
    });
  });

  describe("chapa presidencial (br/<ano>/presidential-tickets.json — Fase 1C, Bloco A)", () => {
    it("lista Presidente como cargo 'presidente' com o Vice aninhado em runningMate", async () => {
      const repo = new StaticTseRepository(dataDir);
      const presidenciais = await repo.listCandidatesByOffice("sc", "presidente");
      expect(presidenciais).toHaveLength(1);
      expect(presidenciais[0].id).toBe("pres-1");
      expect(presidenciais[0].office).toBe("presidente");
      expect(presidenciais[0].runningMate?.id).toBe("vice-1");
    });

    it("Vice nunca aparece como entrada própria na listagem por cargo", async () => {
      const repo = new StaticTseRepository(dataDir);
      const presidenciais = await repo.listCandidatesByOffice("sc", "presidente");
      expect(presidenciais.find((c) => c.id === "vice-1")).toBeUndefined();
    });

    it("getCandidate resolve o Presidente e o Vice mesmo sem candidates/<id>.json próprio", async () => {
      const repo = new StaticTseRepository(dataDir);
      const presidente = await repo.getCandidate("pres-1");
      expect(presidente?.name).toBe("PRESIDENTE EXEMPLO");
      expect(presidente?.runningMate?.name).toBe("VICE EXEMPLO");

      const vice = await repo.getCandidate("vice-1");
      expect(vice?.name).toBe("VICE EXEMPLO");
    });

    it("fotos da chapa resolvem pro diretório br/<ano>/, não sc/<ano>/", async () => {
      process.env.NEXT_PUBLIC_BASE_PATH = "";
      const repo = new StaticTseRepository(dataDir);
      const presidente = await repo.getCandidate("pres-1");
      expect(presidente?.photoUrl).toBe("/data/br/2026/photos/pres-1.jpg");
    });

    it("listAllCandidates inclui a chapa presidencial uma única vez", async () => {
      const repo = new StaticTseRepository(dataDir);
      const all = await repo.listAllCandidates();
      expect(all.filter((c) => c.id === "pres-1")).toHaveLength(1);
      expect(all.find((c) => c.id === "vice-1")).toBeUndefined();
    });
  });
});
