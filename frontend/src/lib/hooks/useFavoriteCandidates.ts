"use client";

import { useCallback, useSyncExternalStore } from "react";

import { favoriteCandidatesRepository } from "@/lib/persistence/LocalFavoriteCandidatesRepository";

/** Hook de leitura/escrita para candidatos favoritados (organização pessoal, separado de "acompanhar"). */
export function useFavoriteCandidates() {
  const favoriteIds = useSyncExternalStore(
    favoriteCandidatesRepository.subscribe.bind(favoriteCandidatesRepository),
    favoriteCandidatesRepository.list.bind(favoriteCandidatesRepository),
    favoriteCandidatesRepository.getServerSnapshot.bind(favoriteCandidatesRepository),
  );

  const isFavorite = useCallback(
    (candidateId: string) => favoriteIds.has(candidateId),
    [favoriteIds],
  );

  const toggleFavorite = useCallback((candidateId: string) => {
    if (favoriteCandidatesRepository.isFavorite(candidateId)) {
      favoriteCandidatesRepository.removeFavorite(candidateId);
    } else {
      favoriteCandidatesRepository.addFavorite(candidateId);
    }
  }, []);

  return { favoriteIds, isFavorite, toggleFavorite };
}
