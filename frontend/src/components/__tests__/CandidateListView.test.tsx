import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { CandidateListView } from "@/components/CandidateListView";
import { getCandidatesByOffice } from "@/data/mock/candidates";

describe("CandidateListView — busca e abas Todos/Seguindo/Favoritos", () => {
  const candidates = getCandidatesByOffice("sc", "deputado-federal");

  beforeEach(() => {
    window.localStorage.clear();
  });

  it("lista todos os candidatos do cargo por padrão", () => {
    render(<CandidateListView candidates={candidates} />);
    for (const candidate of candidates) {
      expect(screen.getByRole("heading", { name: candidate.name })).toBeInTheDocument();
    }
  });

  it("filtra por busca (nome, partido ou número)", async () => {
    const user = userEvent.setup();
    render(<CandidateListView candidates={candidates} />);

    await user.type(screen.getByPlaceholderText("Buscar candidato"), "Carlos");

    expect(screen.getByRole("heading", { name: "Carlos Eduardo" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Julia Martins" })).not.toBeInTheDocument();
  });

  it("aba Seguindo só mostra candidatos acompanhados", async () => {
    const user = userEvent.setup();
    render(<CandidateListView candidates={candidates} />);

    await user.click(screen.getByRole("tab", { name: "Seguindo" }));
    expect(screen.getByText(/você ainda não segue nenhum candidato/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Todos" }));
    await user.click(screen.getByRole("button", { name: /seguir julia martins/i }));
    await user.click(screen.getByRole("tab", { name: "Seguindo" }));

    expect(screen.getByRole("heading", { name: "Julia Martins" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Carlos Eduardo" })).not.toBeInTheDocument();
  });

  it("aba Favoritos só mostra candidatos favoritados", async () => {
    const user = userEvent.setup();
    render(<CandidateListView candidates={candidates} />);

    await user.click(screen.getByRole("button", { name: /favoritar renata bittencourt/i }));
    await user.click(screen.getByRole("tab", { name: "Favoritos" }));

    expect(screen.getByRole("heading", { name: "Renata Bittencourt" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Julia Martins" })).not.toBeInTheDocument();
  });
});
