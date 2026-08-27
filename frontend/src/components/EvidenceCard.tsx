import type { EvidenceRef } from "@/types/domain";

import styles from "./EvidenceCard.module.css";

interface EvidenceCardProps {
  evidence: EvidenceRef;
}

/** Uma fonte/evidência mock ligada a uma conexão. Nunca aponta para um documento real. */
export function EvidenceCard({ evidence }: EvidenceCardProps) {
  return (
    <li className={styles.item}>
      <p className={styles.label}>{evidence.label}</p>
      <p className={styles.detail}>{evidence.detail}</p>
      <p className={styles.demo}>Fonte de demonstração — não aponta para um documento real</p>
    </li>
  );
}
