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

  it("usa a foto oficial (photoUrl) quando o candidato tem uma", () => {
    const candidate = { ...MOCK_CANDIDATES[0], photoUrl: "/data/sc/2026/photos/abc.jpg" };
    render(<CandidateCard candidate={candidate} />);
    const img = screen.getByRole("img", { name: candidate.name });
    expect(img).toHaveAttribute("src", "/data/sc/2026/photos/abc.jpg");
  });

  it("cai pro avatar de iniciais quando o candidato não tem foto (photoUrl ausente)", () => {
    const candidate = { ...MOCK_CANDIDATES[0], photoUrl: undefined };
    const { container } = render(<CandidateCard candidate={candidate} />);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText(candidate.avatarInitials)).toBeInTheDocument();
  });
});
