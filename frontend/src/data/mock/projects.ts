import type { LegislativeProject } from "@/types/domain";

/** Projetos legislativos — DADOS DE DEMONSTRAÇÃO. */
export const MOCK_PROJECTS: LegislativeProject[] = [
  {
    id: "project-1",
    candidateId: "julia-martins",
    title: "Programa de merenda escolar integral",
    identifier: "PL 1234/2024",
    status: "Em tramitação",
    filedAt: "2024-02-15",
    summary: "Amplia o programa de merenda escolar para tempo integral em escolas estaduais.",
  },
  {
    id: "project-2",
    candidateId: "julia-martins",
    title: "Incentivo à formação de professores",
    identifier: "PL 987/2023",
    status: "Aprovado",
    filedAt: "2023-06-01",
    summary: "Cria bolsas de formação continuada para professores da rede pública.",
  },
  {
    id: "project-3",
    candidateId: "carlos-eduardo",
    title: "Simplificação tributária para MEIs",
    identifier: "PL 456/2024",
    status: "Em tramitação",
    filedAt: "2024-03-20",
    summary: "Reduz obrigações acessórias para microempreendedores individuais.",
  },
  {
    id: "project-4",
    candidateId: "renata-bittencourt",
    title: "Proteção de nascentes urbanas",
    identifier: "PL 321/2023",
    status: "Arquivado",
    filedAt: "2023-08-11",
    summary: "Estabelece área de proteção permanente para nascentes em perímetro urbano.",
  },
];

export function getProjectsByCandidate(candidateId: string): LegislativeProject[] {
  return MOCK_PROJECTS.filter((project) => project.candidateId === candidateId);
}
