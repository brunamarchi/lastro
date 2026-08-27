import type { VotingRecord } from "@/types/domain";

/**
 * Registros de votação — DADOS DE DEMONSTRAÇÃO. `stance` é só o registro do
 * voto tal como apresentado pela fonte mock; a UI não infere posicionamento
 * político a partir dele.
 */
export const MOCK_VOTES: VotingRecord[] = [
  {
    id: "vote-1",
    candidateId: "julia-martins",
    theme: "Fim da escala 6x1",
    category: "Trabalhistas",
    billIdentifier: "PL 67/2024",
    date: "2024-04-10",
    votingType: "Votação nominal",
    stance: "a-favor",
    summary: "Proposta que altera a jornada de trabalho de escala 6x1 para 5x2.",
  },
  {
    id: "vote-2",
    candidateId: "julia-martins",
    theme: "Marco Temporal",
    category: "Educação",
    billIdentifier: "PL 490/2007",
    date: "2023-05-30",
    votingType: "Votação nominal",
    stance: "contra",
    summary: "Projeto sobre demarcação de terras indígenas.",
  },
  {
    id: "vote-3",
    candidateId: "julia-martins",
    theme: "Obrigatoriedade da vacina",
    category: "Saúde",
    billIdentifier: "PL 948/2023",
    date: "2023-09-12",
    votingType: "Votação nominal",
    stance: "a-favor",
    summary: "Proposta sobre obrigatoriedade de vacinação em contexto de saúde pública.",
  },
  {
    id: "vote-4",
    candidateId: "julia-martins",
    theme: "Reforma Tributária",
    category: "Trabalhistas",
    billIdentifier: "PEC 45/2019",
    date: "2023-07-07",
    votingType: "Votação nominal",
    stance: "a-favor",
    summary: "Proposta de emenda constitucional sobre reforma do sistema tributário.",
  },
  {
    id: "vote-5",
    candidateId: "carlos-eduardo",
    theme: "Fim da escala 6x1",
    category: "Trabalhistas",
    billIdentifier: "PL 67/2024",
    date: "2024-04-10",
    votingType: "Votação nominal",
    stance: "contra",
    summary: "Proposta que altera a jornada de trabalho de escala 6x1 para 5x2.",
  },
  {
    id: "vote-6",
    candidateId: "carlos-eduardo",
    theme: "Reforma Tributária",
    category: "Trabalhistas",
    billIdentifier: "PEC 45/2019",
    date: "2023-07-07",
    votingType: "Votação nominal",
    stance: "abstencao",
    summary: "Proposta de emenda constitucional sobre reforma do sistema tributário.",
  },
  {
    id: "vote-7",
    candidateId: "renata-bittencourt",
    theme: "Marco Temporal",
    category: "Educação",
    billIdentifier: "PL 490/2007",
    date: "2023-05-30",
    votingType: "Votação nominal",
    stance: "ausente",
    summary: "Projeto sobre demarcação de terras indígenas.",
  },
  {
    id: "vote-8",
    candidateId: "renata-bittencourt",
    theme: "Obrigatoriedade da vacina",
    category: "Saúde",
    billIdentifier: "PL 948/2023",
    date: "2023-09-12",
    votingType: "Votação nominal",
    stance: "sem-registro",
    summary: "Proposta sobre obrigatoriedade de vacinação em contexto de saúde pública.",
  },
];

export function getVotesByCandidate(candidateId: string): VotingRecord[] {
  return MOCK_VOTES.filter((vote) => vote.candidateId === candidateId);
}

export const VOTE_CATEGORIES = ["Todos", "Trabalhistas", "Saúde", "Educação"] as const;
