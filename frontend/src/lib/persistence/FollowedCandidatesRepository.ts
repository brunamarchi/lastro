/**
 * "Acompanhar" um candidato é uma escolha que nunca sai do dispositivo do
 * eleitor — ver docs/DECISIONS.md item 14 e docs/architecture.md. Esta
 * interface existe para que a UI dependa de um contrato, não de
 * `localStorage` diretamente, permitindo trocar a implementação (ex.:
 * IndexedDB) sem tocar em componentes.
 */
export interface FollowedCandidatesRepository {
  list(): ReadonlySet<string>;
  isFollowing(candidateId: string): boolean;
  follow(candidateId: string): void;
  unfollow(candidateId: string): void;
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): ReadonlySet<string>;
}
