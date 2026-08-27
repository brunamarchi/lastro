"use client";

import { useState } from "react";

import type { CampaignDonation } from "@/types/domain";

import styles from "./DonationsList.module.css";

interface DonationsListProps {
  donations: CampaignDonation[];
}

const VISIBLE_BY_DEFAULT = 5;

/**
 * Doadores sem corte subjetivo por valor (docs/DECISIONS.md item 9): a lista
 * completa está sempre disponível, só colapsada visualmente atrás de
 * "Ver todos". Ordenação (maior → menor) já vem do repositório.
 */
export function DonationsList({ donations }: DonationsListProps) {
  const [showAll, setShowAll] = useState(false);
  const total = donations.reduce((sum, donation) => sum + donation.amount, 0);
  const visible = showAll ? donations : donations.slice(0, VISIBLE_BY_DEFAULT);

  return (
    <div className={styles.wrapper}>
      <div className={styles.summary}>
        <p className={styles.summaryLabel}>Total arrecadado (demonstração)</p>
        <p className={styles.summaryValue}>{formatCurrency(total)}</p>
        <p className={styles.summaryOrder}>Ordenado por valor: maior → menor</p>
      </div>

      {donations.length === 0 ? (
        <p className={styles.empty}>Nenhuma doação registrada para este candidato.</p>
      ) : (
        <>
          <ul className={styles.list}>
            {visible.map((donation) => (
              <li key={donation.id} className={styles.row}>
                <div>
                  <p className={styles.donor}>{donation.donorName}</p>
                  <p className={styles.donorType}>
                    {donation.donorType === "pessoa-fisica" ? "Pessoa física" : "Pessoa jurídica"} ·{" "}
                    {formatDate(donation.date)}
                  </p>
                </div>
                <p className={styles.amount}>{formatCurrency(donation.amount)}</p>
              </li>
            ))}
          </ul>
          {donations.length > VISIBLE_BY_DEFAULT && (
            <button type="button" className={styles.toggle} onClick={() => setShowAll((value) => !value)}>
              {showAll ? "Ver menos" : `Ver todos (${donations.length})`}
            </button>
          )}
        </>
      )}
    </div>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("pt-BR").format(new Date(`${isoDate}T00:00:00`));
}
