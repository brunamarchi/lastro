"use client";

import { useMemo, useState } from "react";

import { VotingCard } from "@/components/VotingCard";
import { VOTE_CATEGORIES } from "@/data/mock/votes";
import type { VotingRecord } from "@/types/domain";

import styles from "./VotingListView.module.css";

interface VotingListViewProps {
  votes: VotingRecord[];
}

export function VotingListView({ votes }: VotingListViewProps) {
  const [category, setCategory] = useState<(typeof VOTE_CATEGORIES)[number]>("Todos");

  const filtered = useMemo(
    () => (category === "Todos" ? votes : votes.filter((vote) => vote.category === category)),
    [votes, category],
  );

  return (
    <div className={styles.wrapper}>
      <p className={styles.intro}>Veja como o candidato votou em pautas importantes para o Brasil.</p>

      <div className={styles.tabs} role="tablist" aria-label="Categorias de votação">
        {VOTE_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={category === item}
            className={styles.tab}
            data-active={category === item || undefined}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className={styles.empty}>Nenhum registro de votação nesta categoria.</p>
      ) : (
        <ul className={styles.list}>
          {filtered.map((vote) => (
            <li key={vote.id}>
              <VotingCard vote={vote} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
