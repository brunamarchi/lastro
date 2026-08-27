"use client";

import { useMemo, useState } from "react";

import { CandidateCard } from "@/components/CandidateCard";
import type { CandidateSummary } from "@/types/domain";

import styles from "./CandidateSearch.module.css";

interface CandidateSearchProps {
  /**
   * Lista completa vem embutida na página estática pelo server component
   * (ver app/(main)/explorar/page.tsx) — é o "índice estático" local que a
   * busca filtra, sem nenhuma chamada de rede em tempo de uso.
   */
  candidates: CandidateSummary[];
}

export function CandidateSearch({ candidates }: CandidateSearchProps) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return candidates.filter(
      (candidate) =>
        candidate.name.toLowerCase().includes(normalized) ||
        candidate.party.toLowerCase().includes(normalized) ||
        candidate.ballotNumber.includes(normalized),
    );
  }, [candidates, query]);

  return (
    <div className={styles.wrapper}>
      <label className={styles.label} htmlFor="candidate-search">
        Buscar candidato
      </label>
      <input
        id="candidate-search"
        type="search"
        className={styles.input}
        placeholder="Nome, nome de urna, partido ou número"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoComplete="off"
      />

      {query.trim() && (
        <p className={styles.count}>
          {results.length === 0
            ? "Nenhum candidato encontrado."
            : `${results.length} candidato${results.length === 1 ? "" : "s"} encontrado${results.length === 1 ? "" : "s"}.`}
        </p>
      )}

      {results.length > 0 && (
        <ul className={styles.results}>
          {results.map((candidate) => (
            <li key={candidate.id}>
              <CandidateCard candidate={candidate} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
