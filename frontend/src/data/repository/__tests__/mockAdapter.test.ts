import { describe, expect, it } from "vitest";

import { MockLastroRepository } from "@/data/repository/mockAdapter";

describe("MockLastroRepository — montagem da cédula", () => {
  const repository = new MockLastroRepository();

  it("retorna a configuração de eleição com todos os cargos e vagas de SC", async () => {
    const election = await repository.getElectionConfig("sc");

    expect(election).toBeDefined();
    expect(election?.offices.map((office) => office.slug)).toEqual([
      "presidente",
      "governador",
      "senador",
      "deputado-federal",
      "deputado-estadual",
    ]);
    const deputadoFederal = election?.offices.find((office) => office.slug === "deputado-federal");
    expect(deputadoFederal?.seats).toBe(8);
  });

  it("retorna undefined para uma UF sem eleição configurada", async () => {
    const election = await repository.getElectionConfig("sp");
    expect(election).toBeUndefined();
  });

  it("filtra candidatos por cargo (filtro por cargo)", async () => {
    const deputados = await repository.listCandidatesByOffice("sc", "deputado-federal");
    const governadores = await repository.listCandidatesByOffice("sc", "governador");

    expect(deputados.length).toBeGreaterThan(0);
    expect(deputados.every((candidate) => candidate.office === "deputado-federal")).toBe(true);
    expect(governadores.every((candidate) => candidate.office === "governador")).toBe(true);
    expect(deputados.some((candidate) => candidate.office === "governador")).toBe(false);
  });

  it("busca candidatos por nome, partido e número (busca)", async () => {
    const byName = await repository.searchCandidates("sc", "julia");
    expect(byName.map((c) => c.id)).toContain("julia-martins");

    const byParty = await repository.searchCandidates("sc", "NOVO");
    expect(byParty.map((c) => c.id)).toContain("carlos-eduardo");

    const byNumber = await repository.searchCandidates("sc", "1313");
    expect(byNumber.map((c) => c.id)).toContain("julia-martins");

    const empty = await repository.searchCandidates("sc", "zzz-nao-existe");
    expect(empty).toHaveLength(0);
  });

  it("lista votações de um candidato", async () => {
    const votes = await repository.listVotesByCandidate("julia-martins");
    expect(votes.length).toBeGreaterThan(0);
    expect(votes.every((vote) => vote.candidateId === "julia-martins")).toBe(true);
  });

  it("ordena doações por valor decrescente", async () => {
    const donations = await repository.listDonationsByCandidate("julia-martins");
    const amounts = donations.map((donation) => donation.amount);
    const sorted = [...amounts].sort((a, b) => b - a);
    expect(amounts).toEqual(sorted);
  });
});
