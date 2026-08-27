import { LocalIdSetStore } from "@/lib/persistence/localIdSetStore";
import type { FavoriteCandidatesRepository } from "@/lib/persistence/FavoriteCandidatesRepository";

const STORAGE_KEY = "lastro:favorite-candidates";

/** Implementação local (localStorage) de FavoriteCandidatesRepository. */
export class LocalFavoriteCandidatesRepository implements FavoriteCandidatesRepository {
  private readonly store = new LocalIdSetStore(STORAGE_KEY);

  list(): ReadonlySet<string> {
    return this.store.getSnapshot();
  }

  isFavorite(candidateId: string): boolean {
    return this.store.has(candidateId);
  }

  addFavorite(candidateId: string): void {
    this.store.add(candidateId);
  }

  removeFavorite(candidateId: string): void {
    this.store.remove(candidateId);
  }

  subscribe(listener: () => void): () => void {
    return this.store.subscribe(listener);
  }

  getServerSnapshot(): ReadonlySet<string> {
    return this.store.getServerSnapshot();
  }
}

export const favoriteCandidatesRepository = new LocalFavoriteCandidatesRepository();
