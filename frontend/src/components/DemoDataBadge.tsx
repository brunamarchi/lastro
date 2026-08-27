import { IS_DEMO_DATA } from "@/config/dataMode";

import styles from "./DemoDataBadge.module.css";

/**
 * Indicador discreto de que os dados exibidos são sintéticos. Só aparece
 * enquanto `repository` (src/data/repository) apontar para o mock adapter —
 * ver src/config/dataMode.ts.
 */
export function DemoDataBadge() {
  if (!IS_DEMO_DATA) return null;
  return <p className={styles.badge}>Dados de demonstração — nenhum candidato é real</p>;
}
