/**
 * "Favoritar" é organização pessoal do eleitor dentro do app — separado de
 * "Acompanhar" (que é sobre a eleição em curso, ver [[FollowedCandidatesRepository]]).
 * Assim como acompanhar, favoritar é 100% local e nunca é transmitido.
 */
export interface FavoriteCandidatesRepository {
  list(): ReadonlySet<string>;
  isFavorite(candidateId: string): boolean;
  addFavorite(candidateId: string): void;
  removeFavorite(candidateId: string): void;
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): ReadonlySet<string>;
}
