"use client";

import { useState } from "react";

import type { RollCallVotesSection } from "@/types/domain";

import styles from "./RollCallVotesView.module.css";

interface RollCallVotesViewProps {
  votes: RollCallVotesSection;
}

const VISIBLE_BY_DEFAULT = 10;

/**
 * `not_found` NUNCA significa "este parlamentar nunca teve voto nominal" —
 * o backend hoje só investiga uma amostra limitada (proposições de autoria
 * do próprio deputado, ver docs/fase-1c-source-matrix.md); a cobertura
 * completa é trabalho futuro (Fase 1D). Por isso o texto abaixo é sobre o
 * estado da coleta, não uma conclusão sobre a atuação do parlamentar.
 */
export function RollCallVotesView({ votes }: RollCallVotesViewProps) {
  const [showAll, setShowAll] = useState(false);

  if (votes.status === "not_applicable") {
    return (
      <p className={styles.notice}>
        Este candidato não tem mandato de Deputado Federal identificado — votações nominais na
        Câmara dos Deputados só se aplicam a quem já ocupou esse cargo.
      </p>
    );
  }

  if (votes.status === "not_found" || votes.items.length === 0) {
    return (
      <p className={styles.notice}>
        Histórico de votações nominais ainda em processamento. O Lastro está ampliando a coleta de
        votos registrados na Câmara dos Deputados para este parlamentar.
      </p>
    );
  }

  const visible = showAll ? votes.items : votes.items.slice(0, VISIBLE_BY_DEFAULT);

  return (
    <div className={styles.wrapper}>
      <ul className={styles.list}>
        {visible.map((vote) => (
          <li key={vote.id} className={styles.card}>
            {vote.description && <p className={styles.description}>{vote.description}</p>}
            <div className={styles.row}>
              <span className={styles.voteBadge}>{vote.officialVote}</span>
              {vote.date && <span className={styles.date}>{formatDate(vote.date)}</span>}
            </div>
          </li>
        ))}
      </ul>
      {votes.items.length > VISIBLE_BY_DEFAULT && (
        <button type="button" className={styles.toggle} onClick={() => setShowAll((value) => !value)}>
          {showAll ? "Ver menos" : `Ver todos (${votes.items.length})`}
        </button>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("pt-BR").format(parsed);
}
