import type { ElectionBallotConfig } from "@/types/domain";

/**
 * Cédula real — os cargos que o eleitor efetivamente vota, nesta ordem,
 * com quantas escolhas cada um permite. Deliberadamente uma lista curada,
 * não derivada de `distinct(candidate.office)`: os dados reais ingeridos
 * têm candidatura própria pra Vice-Governador, 1º e 2º Suplente de Senador
 * (o TSE registra chapa/suplência como candidatura própria), mas esses não
 * são um voto separado da cédula — ver docs/frontend-data-contract.md e o
 * relato da Fase 1B/fotos (2026-08-27) sobre o escopo do pipeline.
 *
 * Presidente entra como cargo real da cédula mesmo sem candidatura
 * ingerida ainda (`dataAvailability: "pending"`): o pipeline TSE só
 * processa o dataset por UF até aqui, não o dataset nacional de
 * candidaturas — Presidente nunca é removido da cédula por isso, só marca
 * o estado como "em preparação" (ver ElectionBallotOfficeConfig).
 */
const ELECTION_BALLOTS: ElectionBallotConfig[] = [
  {
    id: "2026-sc",
    year: 2026,
    uf: "sc",
    offices: [
      {
        office: "presidente",
        label: "Presidente da República",
        order: 1,
        choicesAllowed: 1,
        dataAvailability: "pending",
      },
      {
        office: "governador",
        label: "Governador",
        order: 2,
        choicesAllowed: 1,
        dataAvailability: "available",
      },
      {
        office: "senador",
        label: "Senador",
        order: 3,
        choicesAllowed: 2,
        dataAvailability: "available",
      },
      {
        office: "deputado-federal",
        label: "Deputado Federal",
        order: 4,
        choicesAllowed: 1,
        dataAvailability: "available",
      },
      {
        office: "deputado-estadual",
        label: "Deputado Estadual",
        order: 5,
        choicesAllowed: 1,
        dataAvailability: "available",
      },
    ],
  },
];

export function getElectionBallotConfig(uf: string): ElectionBallotConfig | undefined {
  const config = ELECTION_BALLOTS.find((ballot) => ballot.uf === uf);
  if (!config) return undefined;
  return { ...config, offices: [...config.offices].sort((a, b) => a.order - b.order) };
}
