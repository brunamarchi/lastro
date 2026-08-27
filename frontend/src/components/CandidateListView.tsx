"use client";

import { useMemo, useState } from "react";

import { CandidateCard } from "@/components/CandidateCard";
import { useFavoriteCandidates } from "@/lib/hooks/useFavoriteCandidates";
import { useFollowedCandidates } from "@/lib/hooks/useFollowedCandidates";
import type { CandidateSummary } from "@/types/domain";

import styles from "./CandidateListView.module.css";

type ListTab = "todos" | "seguindo" | "favoritos";

const TABS: { id: ListTab; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "seguindo", label: "Seguindo" },
  { id: "favoritos", label: "Favoritos" },
];

interface CandidateListViewProps {
  candidates: CandidateSummary[];
}

export function CandidateListView({ candidates }: CandidateListViewProps) {
  const [tab, setTab] = useState<ListTab>("todos");
  const [query, setQuery] = useState("");
  const [partyFilter, setPartyFilter] = useState<string>("todos");
  const { followedIds } = useFollowedCandidates();
  const { favoriteIds } = useFavoriteCandidates();

  const parties = useMemo(
    () => Array.from(new Set(candidates.map((candidate) => candidate.party))).sort(),
    [candidates],
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return candidates.filter((candidate) => {
      if (tab === "seguindo" && !followedIds.has(candidate.id)) return false;
      if (tab === "favoritos" && !favoriteIds.has(candidate.id)) return false;
      if (partyFilter !== "todos" && candidate.party !== partyFilter) return false;
      if (!normalizedQuery) return true;
      return (
        candidate.name.toLowerCase().includes(normalizedQuery) ||
        candidate.party.toLowerCase().includes(normalizedQuery) ||
        candidate.ballotNumber.includes(normalizedQuery)
      );
    });
  }, [candidates, tab, query, partyFilter, followedIds, favoriteIds]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.searchRow}>
        <label className={styles.searchField}>
          <span className="visually-hidden">Buscar candidato</span>
          <SearchIcon />
          <input
            type="search"
            placeholder="Buscar candidato"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className={styles.filterField}>
          <span className="visually-hidden">Filtrar por partido</span>
          <select value={partyFilter} onChange={(event) => setPartyFilter(event.target.value)}>
            <option value="todos">Filtros</option>
            {parties.map((party) => (
              <option key={party} value={party}>
                {party}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Filtrar lista de candidatos">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={styles.tab}
            data-active={tab === item.id || undefined}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className={styles.empty}>
          {tab === "seguindo" && "Você ainda não segue nenhum candidato neste cargo."}
          {tab === "favoritos" && "Você ainda não favoritou nenhum candidato neste cargo."}
          {tab === "todos" && "Nenhum candidato encontrado para essa busca."}
        </p>
      ) : (
        <ul className={styles.list}>
          {filtered.map((candidate) => (
            <li key={candidate.id}>
              <CandidateCard candidate={candidate} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M20 20l-4.5-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
