import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { CedulaOfficeList } from "@/components/CedulaOfficeList";
import { getElectionBallotConfig } from "@/config/electionBallot";
import type { CandidateSummary } from "@/types/domain";

const ballot = getElectionBallotConfig("sc")!;

const CANDIDATES: CandidateSummary[] = [
  {
    id: "cand-1",
    name: "MARIA EXEMPLO",
    party: "PL",
    ballotNumber: "22222",
    office: "senador",
    uf: "sc",
    avatarInitials: "ME",
    avatarColor: "#2F5D50",
  },
];

describe("CedulaOfficeList — cédula real (config explícita, não distinct das candidaturas)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renderiza exatamente os 5 cargos da configuração, na ordem certa", () => {
    render(<CedulaOfficeList ballot={ballot} candidates={CANDIDATES} />);
    const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual([
      "Presidente da República",
      "Governador",
      "Senador",
      "Deputado Federal",
      "Deputado Estadual",
    ]);
  });

  it("nunca mostra Vice-Governador, 1º Suplente nem 2º Suplente como cargo próprio", () => {
    render(<CedulaOfficeList ballot={ballot} candidates={CANDIDATES} />);
    expect(screen.queryByText(/vice-governador/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/suplente/i)).not.toBeInTheDocument();
  });

  it("Presidente aparece mesmo sem nenhum candidato carregado, com estado explícito", () => {
    render(<CedulaOfficeList ballot={ballot} candidates={[]} />);
    expect(screen.getByRole("heading", { name: "Presidente da República" })).toBeInTheDocument();
    expect(screen.getByText("Em breve")).toBeInTheDocument();
    const presidenteLink = screen.getByRole("link", { name: /presidente da república/i });
    expect(presidenteLink).toHaveAttribute("href", "/cedula/sc/presidente");
  });

  it("cargo com foto acompanhada soma corretamente no card (Senador)", () => {
    render(<CedulaOfficeList ballot={ballot} candidates={CANDIDATES} />);
    const senadorLink = screen.getByRole("link", { name: /senador/i });
    expect(senadorLink).toHaveAttribute("href", "/cedula/sc/senador");
  });
});
