import { MockLastroRepository } from "@/data/repository/mockAdapter";
import type { LastroRepository } from "@/data/repository/types";

/**
 * Ponto único de acesso a dados para a UI. Trocar para o adapter de JSON
 * estático do pipeline TSE é uma troca desta linha, não uma reescrita de
 * telas.
 */
export const repository: LastroRepository = new MockLastroRepository();

export type { LastroRepository } from "@/data/repository/types";
