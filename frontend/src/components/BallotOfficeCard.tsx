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
  // `seats` pode ser desconhecido (dado real ainda sem `consulta_vagas`
  // ingerida) — nesse caso mostra só 1 quadrado, sem o texto "N vagas"
  // fabricado.
  const knownSeats = office.seats;
  const slotsToShow = Math.min(knownSeats ?? 1, 4);

  return (
    <Link href={`/cedula/${uf}/${office.slug}`} className={styles.card}>
      <div className={styles.info}>
        <h3 className={styles.name}>{office.name}</h3>
        {knownSeats !== undefined && knownSeats > 1 && (
          <p className={styles.seats}>{knownSeats} vagas</p>
        )}
      </div>
      <div className={styles.slots} aria-hidden="true">
        {Array.from({ length: slotsToShow }).map((_, index) => (
          <span key={index} className={styles.slot} data-filled={index < selectedCount || undefined}>
            {index < selectedCount ? "1" : "0"}
          </span>
        ))}
        {knownSeats !== undefined && knownSeats > 4 && (
          <span className={styles.more}>+{knownSeats - 4}</span>
        )}
      </div>
      <span className={styles.chevron} aria-hidden="true">
        ›
      </span>
    </Link>
  );
}
