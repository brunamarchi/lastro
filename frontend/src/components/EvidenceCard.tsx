import type { EvidenceRef } from "@/types/domain";

import styles from "./EvidenceCard.module.css";

interface EvidenceCardProps {
  evidence: EvidenceRef;
}

/**
 * Uma fonte/evidência ligada a uma conexão. Nas fixtures sintéticas
 * (`isDemo: true`), nunca aponta pra um documento real — nesse caso o aviso
 * fica visível. No dado real do pipeline TSE, `sourceUrl` é sempre a URL
 * oficial de onde o fact veio (Portal do TSE ou API da Câmara) — o link
 * "Ver fonte oficial" é o caminho relação → fato → evidência do produto.
 */
export function EvidenceCard({ evidence }: EvidenceCardProps) {
  return (
    <li className={styles.item}>
      <p className={styles.label}>{evidence.label}</p>
      <p className={styles.detail}>{evidence.sourceIdentifier}</p>
      {evidence.isDemo ? (
        <p className={styles.demo}>Fonte de demonstração — não aponta para um documento real</p>
      ) : (
        <a
          className={styles.link}
          href={evidence.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver fonte oficial
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </li>
  );
}
