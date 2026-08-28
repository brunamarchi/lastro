import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { RollCallVotesView } from "@/components/RollCallVotesView";
import type { RealRollCallVote, RollCallVotesSection } from "@/types/domain";

function vote(overrides: Partial<RealRollCallVote> & { id: string }): RealRollCallVote {
  return {
    propositionId: null,
    date: "2024-01-10",
    description: "Votação de exemplo",
    officialVote: "Sim",
    sourceUrl: "https://www.camara.leg.br/plenario/votacoes",
    ...overrides,
  };
}

describe("RollCallVotesView", () => {
  it("not_applicable — explica que o cargo não tem mandato na Câmara", () => {
    render(<RollCallVotesView votes={{ status: "not_applicable", items: [] }} />);
    expect(screen.getByText(/não tem mandato de Deputado Federal identificado/i)).toBeInTheDocument();
  });

  it("not_found — nunca conclui que o parlamentar nunca votou (só descreve o estado da coleta)", () => {
    render(<RollCallVotesView votes={{ status: "not_found", items: [] }} />);
    const notice = screen.getByText(/varredura de votações do Plenário/i);
    expect(notice).toBeInTheDocument();
    // A frase pode mencionar "nunca votou" só dentro de uma negação
    // explícita ("isso não significa que... nunca votou") — nunca como
    // afirmação isolada de que o parlamentar não votou.
    expect(notice.textContent).toMatch(/não significa que o parlamentar nunca votou/i);
  });

  it("available — mostra resumo, voto registrado, resultado e fonte oficial", () => {
    const votes: RollCallVotesSection = {
      status: "available",
      items: [
        vote({ id: "v1", officialVote: "Sim", approved: true, description: "Matéria A" }),
        vote({ id: "v2", officialVote: "Não", approved: false, description: "Matéria B", date: "2024-02-01" }),
      ],
    };
    render(<RollCallVotesView votes={votes} />);

    expect(screen.getByText("2 votos registrados")).toBeInTheDocument();
    expect(screen.getByText("Voto: Sim")).toBeInTheDocument();
    expect(screen.getByText("Resultado: Aprovada")).toBeInTheDocument();
    expect(screen.getByText("Resultado: Rejeitada")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /fonte oficial/i }).length).toBe(2);
  });

  it("não renderiza tudo de uma vez quando há muitos votos — pagina localmente", async () => {
    const user = userEvent.setup();
    const items = Array.from({ length: 45 }, (_, i) =>
      vote({ id: `v${i}`, description: `Matéria ${i}`, date: `2024-01-${String((i % 28) + 1).padStart(2, "0")}` }),
    );
    render(<RollCallVotesView votes={{ status: "available", items }} />);

    expect(screen.getAllByText(/^Voto: /).length).toBe(20);

    const loadMore = screen.getByRole("button", { name: /ver todas as votações/i });
    await user.click(loadMore);
    expect(screen.getAllByText(/^Voto: /).length).toBe(40);
  });

  it("mostra campo de busca só quando o volume justifica, e filtra por matéria", async () => {
    const user = userEvent.setup();
    const items = Array.from({ length: 20 }, (_, i) => vote({ id: `v${i}`, description: `Matéria ${i}` }));
    items.push(vote({ id: "special", description: "Reforma tributária especial" }));
    render(<RollCallVotesView votes={{ status: "available", items }} />);

    const search = screen.getByPlaceholderText(/buscar por matéria votada/i);
    await user.type(search, "reforma tributária");

    expect(screen.getByText("Reforma tributária especial")).toBeInTheDocument();
    expect(screen.queryByText("Matéria 0")).not.toBeInTheDocument();
  });
});
