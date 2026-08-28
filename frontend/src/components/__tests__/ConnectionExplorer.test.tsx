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
  DENSE_GRAPH_THRESHOLD: 25,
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

  it("filtra a lista de conexões por categoria (Política/Campanha/Projetos)", async () => {
    const user = userEvent.setup();
    render(<ConnectionExplorer data={data} />);

    expect(screen.getByText("Partido dos Trabalhadores (PT)")).toBeInTheDocument();
    expect(screen.getByText("João Silva")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Política" }));

    expect(screen.getByText("Partido dos Trabalhadores (PT)")).toBeInTheDocument();
    expect(screen.queryByText("João Silva")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Campanha" }));

    expect(screen.queryByText("Partido dos Trabalhadores (PT)")).not.toBeInTheDocument();
    expect(screen.getByText("João Silva")).toBeInTheDocument();
  });

  it("mostra estado vazio quando o candidato não tem conexões derivadas", () => {
    render(<ConnectionExplorer data={{ centerNodeId: "sem-conexoes", nodes: [], edges: [] }} />);
    expect(screen.getByText(/nenhuma conexão derivada foi encontrada/i)).toBeInTheDocument();
  });

  it("avisa quando o grafo sem filtro está denso demais pra ler de uma vez", async () => {
    const user = userEvent.setup();
    const centerNodeId = "denso";
    const denseData = {
      centerNodeId,
      nodes: [
        { id: centerNodeId, type: "candidato" as const, label: "Candidato Denso" },
        ...Array.from({ length: 30 }, (_, i) => ({
          id: `doador-${i}`,
          type: "doador" as const,
          label: `Doador ${i}`,
        })),
      ],
      edges: Array.from({ length: 30 }, (_, i) => ({
        id: `edge-${i}`,
        source: `doador-${i}`,
        target: centerNodeId,
        type: "campaign_donor" as const,
        category: "campanha" as const,
        label: "Recebeu de",
        description: "Doação de campanha.",
        evidence: [],
      })),
    };

    render(<ConnectionExplorer data={denseData} />);
    expect(screen.getByText(/30 conexões neste candidato/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Campanha" }));
    expect(screen.queryByText(/conexões neste candidato/i)).not.toBeInTheDocument();
  });
});
