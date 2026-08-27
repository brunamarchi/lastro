import Link from "next/link";

import type { OfficeConfig, UfCode } from "@/types/domain";

import styles from "./BallotOfficeCard.module.css";

interface BallotOfficeCardProps {
  uf: UfCode;
  office: OfficeConfig;
  selectedCount: number;
}

/**
 * Linha de cargo na cédula. Os quadrados representam `office.seats` (vagas
 * para aquele cargo nesta eleição/UF), lidos da configuração — nunca um
 * número fixo no componente. O Lastro é consulta pública, não urna: os
 * quadrados são só a metáfora visual da cédula, não capturam um voto real.
 */
export function BallotOfficeCard({ uf, office, selectedCount }: BallotOfficeCardProps) {
  return (
    <Link href={`/cedula/${uf}/${office.slug}`} className={styles.card}>
      <div className={styles.info}>
        <h3 className={styles.name}>{office.name}</h3>
        {office.seats > 1 && <p className={styles.seats}>{office.seats} vagas</p>}
      </div>
      <div className={styles.slots} aria-hidden="true">
        {Array.from({ length: Math.min(office.seats, 4) }).map((_, index) => (
          <span key={index} className={styles.slot} data-filled={index < selectedCount || undefined}>
            {index < selectedCount ? "1" : "0"}
          </span>
        ))}
        {office.seats > 4 && <span className={styles.more}>+{office.seats - 4}</span>}
      </div>
      <span className={styles.chevron} aria-hidden="true">
        ›
      </span>
    </Link>
  );
}
