"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import type { VotingRecord } from "@/types/domain";

import styles from "./VotingCard.module.css";

const STANCE_LABEL: Record<VotingRecord["stance"], string> = {
  "a-favor": "A favor",
  contra: "Contra",
  abstencao: "Abstenção",
  ausente: "Ausente",
  "sem-registro": "Sem registro",
};

const STANCE_TONE: Record<VotingRecord["stance"], "primary" | "danger" | "neutral" | "info"> = {
  "a-favor": "primary",
  contra: "danger",
  abstencao: "info",
  ausente: "neutral",
  "sem-registro": "neutral",
};

interface VotingCardProps {
  vote: VotingRecord;
}

/**
 * Mostra o registro de voto tal como fornecido pela fonte mock — a UI não
 * interpreta o que "a favor"/"contra" significa politicamente.
 */
export function VotingCard({ vote }: VotingCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className={styles.card}>
      <div className={styles.headerRow}>
        <h3 className={styles.theme}>{vote.theme}</h3>
        <Badge tone={STANCE_TONE[vote.stance]}>{STANCE_LABEL[vote.stance]}</Badge>
      </div>
      <p className={styles.meta}>
        {vote.billIdentifier} · {vote.votingType} · {formatDate(vote.date)}
      </p>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
      >
        Ver detalhes
        <span aria-hidden="true">{expanded ? "▲" : "▼"}</span>
      </button>
      {expanded && <p className={styles.details}>{vote.summary}</p>}
    </article>
  );
}

function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return new Intl.DateTimeFormat("pt-BR").format(date);
}
