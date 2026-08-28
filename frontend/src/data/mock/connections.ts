import type { ConnectionGraphData, ConnectionNode } from "@/types/domain";

/**
 * Grafo de conexões — DADOS DE DEMONSTRAÇÃO. Toda `evidence` aqui é
 * inventada para exercitar a UI; nenhuma aponta para um documento real.
 * Vocabulário de tipos (node/edge) é o mesmo do dado real (ver
 * docs/frontend-data-contract.md, "connections.json") — só os dados em si
 * são fictícios, não a forma.
 */

const juliaMartinsNode: ConnectionNode = {
  id: "julia-martins",
  type: "candidato",
  label: "Julia Martins",
  sublabel: "Deputada Federal · PT · 1313",
  candidateId: "julia-martins",
};

const MOCK_GRAPHS: Record<string, ConnectionGraphData> = {
  "julia-martins": {
    centerNodeId: "julia-martins",
    nodes: [
      juliaMartinsNode,
      { id: "pt", type: "partido", label: "Partido dos Trabalhadores (PT)" },
      { id: "joao-silva", type: "doador", label: "João Silva" },
      { id: "grafica-exemplo", type: "fornecedor", label: "Gráfica Exemplo Ltda." },
      { id: "pl-1234-2024", type: "projeto", label: "PL 1234/2024" },
    ],
    edges: [
      {
        id: "edge-julia-pt",
        source: "julia-martins",
        target: "pt",
        type: "party_membership",
        category: "politica",
        label: "Filiado a",
        description: "Filiação partidária registrada desde 2018.",
        date: "2018",
        evidence: [
          {
            label: "Filiação partidária (demonstração)",
            sourceUrl: "#",
            sourceIdentifier: "cadastro_filiados_demo",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-joao-julia",
        source: "joao-silva",
        target: "julia-martins",
        type: "campaign_donor",
        category: "campanha",
        label: "Recebeu de",
        description: "Doação registrada na prestação de contas da campanha 2026.",
        date: "2026-08-15",
        amount: 20_000,
        evidence: [
          {
            label: "Prestação de Contas — TSE (demonstração)",
            sourceUrl: "#",
            sourceIdentifier: "receitas_candidatos_demo:SQ_RECEITA=0",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-julia-grafica",
        source: "julia-martins",
        target: "grafica-exemplo",
        type: "campaign_supplier",
        category: "campanha",
        label: "Contratou",
        description: "Prestação de serviço gráfico registrada na campanha 2026.",
        date: "2026-08-01",
        amount: 4_500,
        evidence: [
          {
            label: "Prestação de Contas — TSE (demonstração)",
            sourceUrl: "#",
            sourceIdentifier: "despesas_contratadas_demo:SQ_DESPESA=0",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-julia-pl1234",
        source: "julia-martins",
        target: "pl-1234-2024",
        type: "authored_proposition",
        category: "projetos",
        label: "Autor de",
        description: "Programa de merenda escolar integral.",
        date: "2024-02-15",
        evidence: [
          {
            label: "Tramitação — Câmara dos Deputados (demonstração)",
            sourceUrl: "#",
            sourceIdentifier: "proposicao_demo:1234",
            isDemo: true,
          },
        ],
      },
    ],
  },
  "carlos-eduardo": {
    centerNodeId: "carlos-eduardo",
    nodes: [
      {
        id: "carlos-eduardo",
        type: "candidato",
        label: "Carlos Eduardo",
        sublabel: "Deputado Federal · NOVO · 3030",
        candidateId: "carlos-eduardo",
      },
      { id: "novo", type: "partido", label: "Partido Novo (NOVO)" },
      { id: "metalurgica-ferraz", type: "doador", label: "Metalúrgica Ferraz & Cia" },
    ],
    edges: [
      {
        id: "edge-carlos-novo",
        source: "carlos-eduardo",
        target: "novo",
        type: "party_membership",
        category: "politica",
        label: "Filiado a",
        description: "Filiação partidária registrada desde 2021.",
        date: "2021",
        evidence: [
          {
            label: "Filiação partidária (demonstração)",
            sourceUrl: "#",
            sourceIdentifier: "cadastro_filiados_demo",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-metalurgica-carlos",
        source: "metalurgica-ferraz",
        target: "carlos-eduardo",
        type: "campaign_donor",
        category: "campanha",
        label: "Recebeu de",
        description: "Doação registrada na prestação de contas da campanha 2026.",
        date: "2026-08-01",
        amount: 45_000,
        evidence: [
          {
            label: "Prestação de Contas — TSE (demonstração)",
            sourceUrl: "#",
            sourceIdentifier: "receitas_candidatos_demo:SQ_RECEITA=1",
            isDemo: true,
          },
        ],
      },
    ],
  },
};

export function getConnectionGraph(candidateId: string): ConnectionGraphData | undefined {
  return MOCK_GRAPHS[candidateId];
}
