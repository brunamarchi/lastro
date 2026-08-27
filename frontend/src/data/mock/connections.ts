import type { ConnectionGraphData, ConnectionNode } from "@/types/domain";

/**
 * Grafo de conexões — DADOS DE DEMONSTRAÇÃO. Toda `evidence` aqui é
 * inventada para exercitar a UI; nenhuma aponta para um documento real. Uma
 * vez que o pipeline TSE existir, este mock é substituído por um adapter que
 * lê `connections` derivadas de `facts` (ver docs/architecture.md).
 */

const juliaMartinsNode: ConnectionNode = {
  id: "julia-martins",
  type: "pessoa",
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
      { id: "frente-educacao", type: "frente", label: "Frente Parlamentar da Educação" },
      {
        id: "carlos-eduardo",
        type: "pessoa",
        label: "Carlos Eduardo",
        sublabel: "Deputado Federal · NOVO · 3030",
        candidateId: "carlos-eduardo",
      },
      { id: "joao-silva", type: "pessoa", label: "João Silva", sublabel: "Empresário" },
      {
        id: "camila-vasconcelos",
        type: "pessoa",
        label: "Camila Vasconcelos",
        sublabel: "Deputada Estadual · MDB · 15150",
        candidateId: "camila-vasconcelos",
      },
      { id: "empresa-verde", type: "empresa", label: "Empresa Verde Soluções Ambientais" },
      { id: "prefeitura-floripa", type: "orgao", label: "Prefeitura de Florianópolis" },
      { id: "instituto-educar-mais", type: "orgao", label: "Instituto Educar Mais" },
    ],
    edges: [
      {
        id: "edge-julia-pt",
        source: "julia-martins",
        target: "pt",
        type: "filiacao",
        label: "Membro",
        description: "Filiação partidária registrada desde 2018.",
        date: "2018",
        evidence: [
          {
            label: "Filiação partidária",
            detail: "Cadastro de filiados — Câmara dos Deputados",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-julia-frente",
        source: "julia-martins",
        target: "frente-educacao",
        type: "participacao",
        label: "Membro",
        description: "Integrante da Frente Parlamentar da Educação desde 2023.",
        date: "2023",
        evidence: [
          {
            label: "Composição da Frente Parlamentar",
            detail: "Câmara dos Deputados — registro de frentes parlamentares",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-julia-carlos",
        source: "carlos-eduardo",
        target: "julia-martins",
        type: "projeto-conjunto",
        label: "Coautor de projeto",
        description: "Coautoria do PL 1234/2024 (Programa de merenda escolar integral).",
        date: "2024-02-15",
        evidence: [
          {
            label: "Tramitação do PL 1234/2024",
            detail: "Portal de tramitação — Câmara dos Deputados",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-joao-julia",
        source: "joao-silva",
        target: "julia-martins",
        type: "doacao",
        label: "Doador de campanha",
        description: "Doação registrada na prestação de contas da campanha 2026.",
        date: "2026-08-15",
        amount: 20_000,
        evidence: [
          {
            label: "Prestação de Contas — TSE",
            detail: "CNPJ da campanha: 56.123.456/0001-00",
            isDemo: true,
          },
          {
            label: "Recibo Eleitoral nº 000123456789SC000001E",
            detail: "Data: 15/08/2026",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-camila-julia",
        source: "camila-vasconcelos",
        target: "julia-martins",
        type: "participacao",
        label: "Apoiou projeto",
        description: "Apoio formal ao PL 1234/2024 em tramitação estadual conjunta.",
        date: "2024-03-01",
        evidence: [
          {
            label: "Moção de apoio — Assembleia Legislativa de SC",
            detail: "Registro de tramitação conjunta",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-julia-empresa-verde",
        source: "julia-martins",
        target: "empresa-verde",
        type: "vinculo-institucional",
        label: "Sócia-administradora (indireta)",
        description: "Participação societária indireta identificada via quadro societário público.",
        date: "2023",
        evidence: [
          {
            label: "Quadro societário — Receita Federal",
            detail: "CNPJ 12.345.678/0001-90",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-julia-prefeitura",
        source: "julia-martins",
        target: "prefeitura-floripa",
        type: "vinculo-institucional",
        label: "Emendas parlamentares",
        description: "Emendas parlamentares destinadas ao município em 2026.",
        date: "2026",
        amount: 150_000,
        evidence: [
          {
            label: "Portal da Transparência",
            detail: "Execução de emendas parlamentares individuais",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-instituto-julia",
        source: "instituto-educar-mais",
        target: "julia-martins",
        type: "doacao",
        label: "Doador de campanha",
        description: "Doação institucional registrada na prestação de contas da campanha 2026.",
        date: "2026-08-05",
        amount: 8_500,
        evidence: [
          {
            label: "Prestação de Contas — TSE",
            detail: "CNPJ 98.765.432/0001-10",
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
        type: "pessoa",
        label: "Carlos Eduardo",
        sublabel: "Deputado Federal · NOVO · 3030",
        candidateId: "carlos-eduardo",
      },
      { id: "novo", type: "partido", label: "Partido Novo (NOVO)" },
      juliaMartinsNode,
      { id: "metalurgica-ferraz", type: "empresa", label: "Metalúrgica Ferraz & Cia" },
    ],
    edges: [
      {
        id: "edge-carlos-novo",
        source: "carlos-eduardo",
        target: "novo",
        type: "filiacao",
        label: "Membro",
        description: "Filiação partidária registrada desde 2021.",
        date: "2021",
        evidence: [
          {
            label: "Filiação partidária",
            detail: "Cadastro de filiados — Câmara dos Deputados",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-carlos-julia-2",
        source: "carlos-eduardo",
        target: "julia-martins",
        type: "projeto-conjunto",
        label: "Coautor de projeto",
        description: "Coautoria do PL 1234/2024 (Programa de merenda escolar integral).",
        date: "2024-02-15",
        evidence: [
          {
            label: "Tramitação do PL 1234/2024",
            detail: "Portal de tramitação — Câmara dos Deputados",
            isDemo: true,
          },
        ],
      },
      {
        id: "edge-metalurgica-carlos",
        source: "metalurgica-ferraz",
        target: "carlos-eduardo",
        type: "doacao",
        label: "Doador de campanha",
        description: "Doação registrada na prestação de contas da campanha 2026.",
        date: "2026-08-01",
        amount: 45_000,
        evidence: [
          {
            label: "Prestação de Contas — TSE",
            detail: "CNPJ da campanha: 56.123.457/0001-01",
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
