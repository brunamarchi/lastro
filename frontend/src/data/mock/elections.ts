import type { ElectionConfig } from "@/types/domain";

/**
 * Configuração da cédula por UF/eleição. O número de vagas por cargo vem
 * daqui, nunca de constantes espalhadas em componentes — permite que uma
 * eleição futura (ou outra UF) mude as regras sem tocar em UI.
 */
export const MOCK_ELECTIONS: ElectionConfig[] = [
  {
    id: "2026-sc",
    year: 2026,
    name: "Eleições 2026",
    uf: "sc",
    offices: [
      { slug: "presidente", name: "Presidente da República", scope: "nacional", seats: 1 },
      { slug: "governador", name: "Governador", scope: "estadual", seats: 1 },
      { slug: "senador", name: "Senador", scope: "estadual", seats: 2 },
      { slug: "deputado-federal", name: "Deputado Federal", scope: "estadual", seats: 8 },
      { slug: "deputado-estadual", name: "Deputado Estadual", scope: "estadual", seats: 24 },
    ],
  },
];

export function getElectionConfig(uf: string): ElectionConfig | undefined {
  return MOCK_ELECTIONS.find((election) => election.uf === uf);
}
