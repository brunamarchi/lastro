"use client";

import { BallotOfficeCard } from "@/components/BallotOfficeCard";
import { useFollowedCandidates } from "@/lib/hooks/useFollowedCandidates";
import type { CandidateSummary, ElectionBallotConfig } from "@/types/domain";

import styles from "./CedulaOfficeList.module.css";

interface CedulaOfficeListProps {
  ballot: ElectionBallotConfig;
  candidates: CandidateSummary[];
}

/**
 * Os quadrados de cada cargo mostram quantos candidatos acompanhados o
 * eleitor já tem para aquele cargo — uma leitura honesta do que "acompanhar"
 * significa aqui, sem simular captura de voto real. A lista de cargos vem
 * de `ballot.offices` (config explícita — ver src/config/electionBallot.ts),
 * já ordenada por `order`, nunca dos cargos distintos das candidaturas.
 */
export function CedulaOfficeList({ ballot, candidates }: CedulaOfficeListProps) {
  const { followedIds } = useFollowedCandidates();

  return (
    <ul className={styles.list}>
      {ballot.offices.map((office) => {
        const selectedCount = candidates.filter(
          (candidate) => candidate.office === office.office && followedIds.has(candidate.id),
        ).length;
        return (
          <li key={office.office}>
            <BallotOfficeCard uf={ballot.uf} office={office} selectedCount={selectedCount} />
          </li>
        );
      })}
    </ul>
  );
}
