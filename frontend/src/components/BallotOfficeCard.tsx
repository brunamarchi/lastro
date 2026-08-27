import Link from "next/link";

import type { ElectionBallotOfficeConfig, UfCode } from "@/types/domain";

import styles from "./BallotOfficeCard.module.css";

interface BallotOfficeCardProps {
  uf: UfCode;
  office: ElectionBallotOfficeConfig;
  selectedCount: number;
}

/**
 * Linha de cargo na cédula. Os quadrados representam `office.choicesAllowed`
 * (quantas escolhas o eleitor faz pra esse cargo nesta eleição/UF), lido da
 * configuração explícita (`src/config/electionBallot.ts`) — nunca um número
 * fixo no componente. O Lastro é consulta pública, não urna: os quadrados
 * são só a metáfora visual da cédula, não capturam um voto real.
 */
export function BallotOfficeCard({ uf, office, selectedCount }: BallotOfficeCardProps) {
  const isPending = office.dataAvailability === "pending";
  const slotsToShow = Math.min(office.choicesAllowed, 4);

  return (
    <Link
      href={`/cedula/${uf}/${office.office}`}
      className={styles.card}
      data-pending={isPending || undefined}
    >
      <div className={styles.info}>
        <h3 className={styles.name}>{office.label}</h3>
        {isPending ? (
          <p className={styles.pending}>Dados dos candidatos em preparação</p>
        ) : (
          office.choicesAllowed > 1 && (
            <p className={styles.seats}>{office.choicesAllowed} escolhas</p>
          )
        )}
      </div>
      {isPending ? (
        <span className={styles.pendingBadge}>Em breve</span>
      ) : (
        <div className={styles.slots} aria-hidden="true">
          {Array.from({ length: slotsToShow }).map((_, index) => (
            <span
              key={index}
              className={styles.slot}
              data-filled={index < selectedCount || undefined}
            >
              {index < selectedCount ? "1" : "0"}
            </span>
          ))}
          {office.choicesAllowed > 4 && (
            <span className={styles.more}>+{office.choicesAllowed - 4}</span>
          )}
        </div>
      )}
      <span className={styles.chevron} aria-hidden="true">
        ›
      </span>
    </Link>
  );
}
