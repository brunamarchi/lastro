import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { CandidateSearch } from "@/components/CandidateSearch";
import type { CandidateSummary } from "@/types/domain";

const CANDIDATES: CandidateSummary[] = [
  {
    id: "cand-1",
    name: "MARIA EXEMPLO",
    party: "PL",
    ballotNumber: "22222",
    office: "deputado-estadual",
    uf: "sc",
    avatarInitials: "ME",
    avatarColor: "#2F5D50",
  },
  {
    id: "cand-2",
    name: "JOAO SOUZA",
    party: "PT",
    ballotNumber: "13000",
    office: "senador",
    uf: "sc",
    avatarInitials: "JS",
    avatarColor: "#8A4B2E",
  },
];

describe("CandidateSearch — busca local sobre o índice estático", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("não mostra nenhum resultado antes de digitar", () => {
    render(<CandidateSearch candidates={CANDIDATES} />);
    expect(screen.queryByRole("heading", { name: "MARIA EXEMPLO" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "JOAO SOUZA" })).not.toBeInTheDocument();
  });

  it("filtra por nome", async () => {
    const user = userEvent.setup();
    render(<CandidateSearch candidates={CANDIDATES} />);

    await user.type(screen.getByLabelText("Buscar candidato"), "maria");

    expect(screen.getByRole("heading", { name: "MARIA EXEMPLO" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "JOAO SOUZA" })).not.toBeInTheDocument();
  });

  it("filtra por partido e por número", async () => {
    const user = userEvent.setup();
    render(<CandidateSearch candidates={CANDIDATES} />);

    await user.type(screen.getByLabelText("Buscar candidato"), "PT");
    expect(screen.getByRole("heading", { name: "JOAO SOUZA" })).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Buscar candidato"));
    await user.type(screen.getByLabelText("Buscar candidato"), "13000");
    expect(screen.getByRole("heading", { name: "JOAO SOUZA" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "MARIA EXEMPLO" })).not.toBeInTheDocument();
  });

  it("avisa quando nenhum candidato bate com a busca", async () => {
    const user = userEvent.setup();
    render(<CandidateSearch candidates={CANDIDATES} />);

    await user.type(screen.getByLabelText("Buscar candidato"), "zzz-nao-existe");

    expect(screen.getByText("Nenhum candidato encontrado.")).toBeInTheDocument();
  });
});
