import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CandidateCard } from "@/components/CandidateCard";
import { MOCK_CANDIDATES } from "@/data/mock/candidates";

describe("CandidateCard — navegação de perfil", () => {
  it("mostra os dados essenciais e linka para o perfil completo do candidato", () => {
    const candidate = MOCK_CANDIDATES[0];
    render(<CandidateCard candidate={candidate} />);

    expect(screen.getByRole("heading", { name: candidate.name })).toBeInTheDocument();
    expect(screen.getByText(`${candidate.party} · ${candidate.ballotNumber}`)).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /ver perfil completo/i });
    expect(link).toHaveAttribute("href", `/candidato/${candidate.id}`);
  });
});
