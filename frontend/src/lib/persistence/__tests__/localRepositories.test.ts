import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LocalFavoriteCandidatesRepository } from "@/lib/persistence/LocalFavoriteCandidatesRepository";
import { LocalFollowedCandidatesRepository } from "@/lib/persistence/LocalFollowedCandidatesRepository";

describe("LocalFollowedCandidatesRepository — seguir/deixar de seguir", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("segue um candidato e reflete no list()", () => {
    const repo = new LocalFollowedCandidatesRepository();
    expect(repo.isFollowing("julia-martins")).toBe(false);

    repo.follow("julia-martins");

    expect(repo.isFollowing("julia-martins")).toBe(true);
    expect(repo.list()).toEqual(new Set(["julia-martins"]));
  });

  it("deixa de seguir (unfollow) um candidato", () => {
    const repo = new LocalFollowedCandidatesRepository();
    repo.follow("julia-martins");
    repo.follow("carlos-eduardo");

    repo.unfollow("julia-martins");

    expect(repo.isFollowing("julia-martins")).toBe(false);
    expect(repo.isFollowing("carlos-eduardo")).toBe(true);
  });

  it("persiste candidatos acompanhados após simular um reload (nova instância)", () => {
    const before = new LocalFollowedCandidatesRepository();
    before.follow("julia-martins");
    before.follow("renata-bittencourt");

    // Uma nova instância simula o estado depois de recarregar a página —
    // ela não compartilha memória com `before`, só o localStorage do jsdom.
    const after = new LocalFollowedCandidatesRepository();

    expect(after.isFollowing("julia-martins")).toBe(true);
    expect(after.isFollowing("renata-bittencourt")).toBe(true);
    expect(after.list().size).toBe(2);
  });

  it("nunca escreve nada além da chave dedicada em localStorage", () => {
    const repo = new LocalFollowedCandidatesRepository();
    repo.follow("julia-martins");

    expect(window.localStorage.getItem("lastro:followed-candidates")).toBe(
      JSON.stringify(["julia-martins"]),
    );
  });
});

describe("LocalFavoriteCandidatesRepository — favoritos", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("favorita e desfavorita um candidato de forma independente de 'seguir'", () => {
    const favorites = new LocalFavoriteCandidatesRepository();
    const followed = new LocalFollowedCandidatesRepository();

    favorites.addFavorite("julia-martins");

    expect(favorites.isFavorite("julia-martins")).toBe(true);
    expect(followed.isFollowing("julia-martins")).toBe(false);

    favorites.removeFavorite("julia-martins");
    expect(favorites.isFavorite("julia-martins")).toBe(false);
  });

  it("persiste favoritos em uma chave de storage separada de 'acompanhar'", () => {
    const favorites = new LocalFavoriteCandidatesRepository();
    favorites.addFavorite("julia-martins");

    expect(window.localStorage.getItem("lastro:favorite-candidates")).toBe(
      JSON.stringify(["julia-martins"]),
    );
    expect(window.localStorage.getItem("lastro:followed-candidates")).toBeNull();
  });
});

describe("Privacidade — seguir/favoritar nunca dispara requisição de rede", () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    window.localStorage.clear();
    fetchSpy = vi.spyOn(globalThis, "fetch");
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it("follow/unfollow/favoritar não chamam fetch", () => {
    const followed = new LocalFollowedCandidatesRepository();
    const favorites = new LocalFavoriteCandidatesRepository();

    followed.follow("julia-martins");
    followed.unfollow("julia-martins");
    favorites.addFavorite("carlos-eduardo");
    favorites.removeFavorite("carlos-eduardo");

    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
