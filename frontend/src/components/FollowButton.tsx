"use client";

import { useFollowedCandidates } from "@/lib/hooks/useFollowedCandidates";

import styles from "./FollowButton.module.css";

interface FollowButtonProps {
  candidateId: string;
  candidateName: string;
  variant?: "pill" | "full";
}

/**
 * Segue/deixa de seguir um candidato. Escreve só em localStorage via
 * FollowedCandidatesRepository — nunca dispara requisição de rede (ver
 * docs/DECISIONS.md item 14, testado em src/lib/persistence/__tests__).
 */
export function FollowButton({ candidateId, candidateName, variant = "pill" }: FollowButtonProps) {
  const { isFollowing, toggleFollow } = useFollowedCandidates();
  const following = isFollowing(candidateId);

  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]}`}
      data-following={following || undefined}
      aria-pressed={following}
      onClick={() => toggleFollow(candidateId)}
      aria-label={following ? `Deixar de seguir ${candidateName}` : `Seguir ${candidateName}`}
    >
      {following ? (
        <>
          <CheckIcon />
          <span>Seguindo</span>
        </>
      ) : (
        <span>Seguir</span>
      )}
    </button>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12l5 5L20 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
