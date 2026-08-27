"use client";

import { useFavoriteCandidates } from "@/lib/hooks/useFavoriteCandidates";

import styles from "./FavoriteButton.module.css";

interface FavoriteButtonProps {
  candidateId: string;
  candidateName: string;
}

/** Favoritar é organização pessoal, separada de "acompanhar" — também 100% local. */
export function FavoriteButton({ candidateId, candidateName }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavoriteCandidates();
  const favorite = isFavorite(candidateId);

  return (
    <button
      type="button"
      className={styles.button}
      data-active={favorite || undefined}
      aria-pressed={favorite}
      aria-label={favorite ? `Remover ${candidateName} dos favoritos` : `Favoritar ${candidateName}`}
      onClick={() => toggleFavorite(candidateId)}
    >
      <StarIcon filled={favorite} />
    </button>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5l2.6 5.53 5.9.86-4.27 4.24 1 6.02L12 17.1l-5.23 2.75 1-6.02L3.5 9.9l5.9-.86L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        fill={filled ? "currentColor" : "none"}
      />
    </svg>
  );
}
