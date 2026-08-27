"use client";

import { BallotOfficeCard } from "@/components/BallotOfficeCard";
import { useFollowedCandidates } from "@/lib/hooks/useFollowedCandidates";
import type { CandidateSummary, ElectionConfig } from "@/types/domain";

import styles from "./CedulaOfficeList.module.css";

interface CedulaOfficeListProps {
  election: ElectionConfig;
  candidates: CandidateSummary[];
}

/**
 * Os quadrados de cada cargo mostram quantos candidatos acompanhados o
 * eleitor já tem para aquele cargo — uma leitura honesta do que "acompanhar"
 * significa aqui, sem simular captura de voto real.
 */
export function CedulaOfficeList({ election, candidates }: CedulaOfficeListProps) {
  const { followedIds } = useFollowedCandidates();

  return (
    <ul className={styles.list}>
      {election.offices.map((office) => {
        const selectedCount = candidates.filter(
          (candidate) => candidate.office === office.slug && followedIds.has(candidate.id),
        ).length;
        return (
          <li key={office.slug}>
            <BallotOfficeCard uf={election.uf} office={office} selectedCount={selectedCount} />
          </li>
        );
      })}
    </ul>
  );
}
