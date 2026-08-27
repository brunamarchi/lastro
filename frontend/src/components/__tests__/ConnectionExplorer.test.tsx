import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ConnectionExplorer } from "@/components/ConnectionExplorer";
import { getConnectionGraph } from "@/data/mock/connections";

// Cytoscape.js precisa de <canvas>, que o jsdom não implementa por padrão.
// O grafo em si (pan/zoom/tap no canvas) não é testável em jsdom; a lista
// textual de conexões (ConnectionNodeList) é o caminho acessível equivalente
// e é o que testamos aqui — ver comentário em ConnectionNodeList.tsx.
vi.mock("@/components/ConnectionGraph", () => ({
  ConnectionGraph: () => <div data-testid="graph-stub" />,
}));

describe("ConnectionExplorer — seleção de conexão", () => {
  const data = getConnectionGraph("julia-martins")!;

  it("abre o painel de detalhes ao selecionar uma conexão na lista", async () => {
    const user = userEvent.setup();
    render(<ConnectionExplorer data={data} />);

    expect(screen.queryByText("Detalhes da conexão")).not.toBeInTheDocument();

    const cards = screen.getAllByRole("button", { name: /ver mais informações/i });
    await user.click(cards[0]);

    expect(screen.getByText("Detalhes da conexão")).toBeInTheDocument();
    expect(screen.getAllByText(/fonte de demonstração/i).length).toBeGreaterThan(0);
  });

  it("fecha o painel de detalhes ao clicar em fechar", async () => {
    const user = userEvent.setup();
    render(<ConnectionExplorer data={data} />);

    const cards = screen.getAllByRole("button", { name: /ver mais informações/i });
    await user.click(cards[0]);
    await user.click(screen.getByRole("button", { name: /fechar/i }));

    expect(screen.queryByText("Detalhes da conexão")).not.toBeInTheDocument();
  });

  it("filtra a lista de conexões por tipo", async () => {
    const user = userEvent.setup();
    render(<ConnectionExplorer data={data} />);

    expect(screen.getByText("Partido dos Trabalhadores (PT)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Pessoas" }));

    expect(screen.queryByText("Partido dos Trabalhadores (PT)")).not.toBeInTheDocument();
    expect(screen.getByText("Carlos Eduardo")).toBeInTheDocument();
  });
});
