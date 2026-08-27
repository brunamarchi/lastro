import type { StateInfo } from "@/types/domain";

/**
 * Lista de UFs oferecidas no seletor. Só "sc" tem fixtures completas nesta
 * fase; as demais existem para provar que o fluxo não está hardcoded para um
 * único estado.
 */
export const MOCK_STATES: StateInfo[] = [
  { code: "sc", name: "Santa Catarina", hasDemoData: true },
  { code: "sp", name: "São Paulo", hasDemoData: false },
  { code: "rj", name: "Rio de Janeiro", hasDemoData: false },
  { code: "mg", name: "Minas Gerais", hasDemoData: false },
  { code: "rs", name: "Rio Grande do Sul", hasDemoData: false },
];
