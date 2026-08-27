"use client";

import { useCallback, useSyncExternalStore } from "react";

import { followedCandidatesRepository } from "@/lib/persistence/LocalFollowedCandidatesRepository";

/**
 * Hook de leitura/escrita para candidatos acompanhados. Usa
 * useSyncExternalStore para ficar consistente entre abas e evitar
 * mismatches de hidratação (servidor nunca conhece o estado local).
 */
export function useFollowedCandidates() {
  const followedIds = useSyncExternalStore(
    followedCandidatesRepository.subscribe.bind(followedCandidatesRepository),
    followedCandidatesRepository.list.bind(followedCandidatesRepository),
    followedCandidatesRepository.getServerSnapshot.bind(followedCandidatesRepository),
  );

  const isFollowing = useCallback(
    (candidateId: string) => followedIds.has(candidateId),
    [followedIds],
  );

  const follow = useCallback((candidateId: string) => {
    followedCandidatesRepository.follow(candidateId);
  }, []);

  const unfollow = useCallback((candidateId: string) => {
    followedCandidatesRepository.unfollow(candidateId);
  }, []);

  const toggleFollow = useCallback(
    (candidateId: string) => {
      if (followedCandidatesRepository.isFollowing(candidateId)) {
        followedCandidatesRepository.unfollow(candidateId);
      } else {
        followedCandidatesRepository.follow(candidateId);
      }
    },
    [],
  );

  return { followedIds, isFollowing, follow, unfollow, toggleFollow };
}
