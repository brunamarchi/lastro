import { StaticTseRepository } from "@/data/repository/staticTseRepository";
import type { LastroRepository } from "@/data/repository/types";

/**
 * Ponto único de acesso a dados para a UI. `StaticTseRepository` lê os
 * JSONs reais exportados pelo pipeline TSE em `public/data/` (ver
 * docs/frontend-data-contract.md) — nenhuma tela precisou mudar pra essa
 * troca. `MockLastroRepository` (src/data/repository/mockAdapter.ts)
 * continua existindo, usada só nos testes que ainda dependem de fixture
 * sintética completa (votações/projetos/doações/conexões, que o pipeline
 * real ainda não cobre).
 */
export const repository: LastroRepository = new StaticTseRepository();

export type { LastroRepository } from "@/data/repository/types";
