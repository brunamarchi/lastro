import { describe, expect, it } from "vitest";

import { getElectionBallotConfig } from "@/config/electionBallot";
import type { OfficeSlug } from "@/types/domain";

describe("getElectionBallotConfig — cédula real de SC 2026", () => {
  it("tem exatamente os 5 cargos que o eleitor vota, na ordem correta", () => {
    const ballot = getElectionBallotConfig("sc");
    expect(ballot).toBeDefined();
    expect(ballot?.offices).toHaveLength(5);
    expect(ballot?.offices.map((o) => o.office)).toEqual([
      "presidente",
      "governador",
      "senador",
      "deputado-federal",
      "deputado-estadual",
    ]);
  });

  it("nunca inclui Vice-Governador nem 1º/2º Suplente como voto separado", () => {
    const ballot = getElectionBallotConfig("sc");
    const offices = ballot?.offices.map((o) => o.office) ?? [];
    expect(offices).not.toContain("vice-governador");
    expect(offices).not.toContain("1o-suplente");
    expect(offices).not.toContain("2o-suplente");
  });

  it("Presidente aparece na cédula com dado real (chapa nacional ingerida — Fase 1C, Bloco A)", () => {
    const ballot = getElectionBallotConfig("sc");
    const presidente = ballot?.offices.find((o) => o.office === "presidente");
    expect(presidente).toBeDefined();
    expect(presidente?.dataAvailability).toBe("available");
    expect(presidente?.label).toBe("Presidente da República");
  });

  it("Senador permite 2 escolhas; os demais cargos disponíveis permitem 1", () => {
    const ballot = getElectionBallotConfig("sc");
    const byOffice = new Map(ballot?.offices.map((o) => [o.office, o]));
    expect(byOffice.get("senador")?.choicesAllowed).toBe(2);
    expect(byOffice.get("governador")?.choicesAllowed).toBe(1);
    expect(byOffice.get("deputado-federal")?.choicesAllowed).toBe(1);
    expect(byOffice.get("deputado-estadual")?.choicesAllowed).toBe(1);
    expect(byOffice.get("presidente")?.choicesAllowed).toBe(1);
  });

  it("cargos com candidatura real ingerida estão marcados como available", () => {
    const ballot = getElectionBallotConfig("sc");
    const byOffice = new Map(ballot?.offices.map((o) => [o.office, o]));
    const officesWithData: OfficeSlug[] = [
      "governador",
      "senador",
      "deputado-federal",
      "deputado-estadual",
    ];
    for (const office of officesWithData) {
      expect(byOffice.get(office)?.dataAvailability).toBe("available");
    }
  });

  it("retorna undefined para UF sem cédula configurada", () => {
    expect(getElectionBallotConfig("rj")).toBeUndefined();
  });

  it("offices sempre vêm ordenados por order, mesmo se a config mudar de ordem no futuro", () => {
    const ballot = getElectionBallotConfig("sc");
    const orders = ballot?.offices.map((o) => o.order) ?? [];
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });
});
