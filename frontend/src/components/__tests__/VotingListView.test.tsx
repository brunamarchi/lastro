import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { VotingListView } from "@/components/VotingListView";
import { getVotesByCandidate } from "@/data/mock/votes";

describe("VotingListView — votações", () => {
  const votes = getVotesByCandidate("julia-martins");

  it("mostra todas as votações e o registro do voto (stance) sem interpretá-lo", () => {
    render(<VotingListView votes={votes} />);

    expect(screen.getByText("Fim da escala 6x1")).toBeInTheDocument();
    expect(screen.getByText("Marco Temporal")).toBeInTheDocument();
    expect(screen.getAllByText("A favor").length).toBeGreaterThan(0);
    expect(screen.getByText("Contra")).toBeInTheDocument();
  });

  it("filtra votações por categoria", async () => {
    const user = userEvent.setup();
    render(<VotingListView votes={votes} />);

    await user.click(screen.getByRole("tab", { name: "Saúde" }));

    expect(screen.getByText("Obrigatoriedade da vacina")).toBeInTheDocument();
    expect(screen.queryByText("Fim da escala 6x1")).not.toBeInTheDocument();
  });

  it("expande os detalhes de uma votação ao clicar em 'Ver detalhes'", async () => {
    const user = userEvent.setup();
    render(<VotingListView votes={votes} />);

    const toggle = screen.getAllByRole("button", { name: /ver detalhes/i })[0];
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });
});
