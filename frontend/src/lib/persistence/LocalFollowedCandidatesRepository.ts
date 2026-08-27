import { LocalIdSetStore } from "@/lib/persistence/localIdSetStore";
import type { FollowedCandidatesRepository } from "@/lib/persistence/FollowedCandidatesRepository";

const STORAGE_KEY = "lastro:followed-candidates";

/**
 * Implementação local (localStorage) de FollowedCandidatesRepository. Nunca
 * faz uma requisição de rede — seguir/deixar de seguir é uma escrita
 * síncrona no dispositivo. Sem login, sem conta, sem sync, sem analytics.
 */
export class LocalFollowedCandidatesRepository implements FollowedCandidatesRepository {
  private readonly store = new LocalIdSetStore(STORAGE_KEY);

  list(): ReadonlySet<string> {
    return this.store.getSnapshot();
  }

  isFollowing(candidateId: string): boolean {
    return this.store.has(candidateId);
  }

  follow(candidateId: string): void {
    this.store.add(candidateId);
  }

  unfollow(candidateId: string): void {
    this.store.remove(candidateId);
  }

  subscribe(listener: () => void): () => void {
    return this.store.subscribe(listener);
  }

  getServerSnapshot(): ReadonlySet<string> {
    return this.store.getServerSnapshot();
  }
}

export const followedCandidatesRepository = new LocalFollowedCandidatesRepository();
