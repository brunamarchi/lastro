"use client";

import { useState } from "react";

import type { CampaignFinance, FinanceParty, OriginalDonor } from "@/types/domain";

import styles from "./MoneyView.module.css";

interface MoneyViewProps {
  finance: CampaignFinance;
}

const VISIBLE_BY_DEFAULT = 5;

/**
 * `donorId`/`supplierId` do contrato nunca chegam até `FinanceParty`/
 * `OriginalDonor` (ver toFinanceParty em staticTseRepository.ts) — não há
 * identificador pseudonimizado pra vazar aqui, mesmo por engano.
 *
 * `not_found` é resultado real (a fonte foi consultada e não achou
 * prestação de contas pra esse candidato) — nunca mostrado como "R$ 0,00",
 * que seria um dado inventado.
 */
export function MoneyView({ finance }: MoneyViewProps) {
  if (finance.status === "not_found") {
    return (
      <p className={styles.notFound}>
        Não encontramos prestação de contas de campanha registrada para este candidato na fonte
        oficial (TSE).
      </p>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.totals}>
        {finance.totalRevenueBrl !== undefined && (
          <div className={styles.totalCard}>
            <p className={styles.totalLabel}>Total arrecadado</p>
            <p className={styles.totalValue}>{formatCurrency(finance.totalRevenueBrl)}</p>
          </div>
        )}
        {finance.totalExpenseBrl !== undefined && (
          <div className={styles.totalCard}>
            <p className={styles.totalLabel}>Total gasto</p>
            <p className={styles.totalValue}>{formatCurrency(finance.totalExpenseBrl)}</p>
          </div>
        )}
      </div>

      <Breakdown title="Origem dos recursos" items={finance.revenueByFonte} />
      <Breakdown title="Destino dos gastos" items={finance.expenseByCategory} />

      <PartyList title="Principais doadores" parties={finance.topDonors} />
      <PartyList title="Principais fornecedores" parties={finance.topSuppliers} />

      <OriginalDonorList donors={finance.originalDonors} />

      <p className={styles.sourceNote}>
        Fonte: prestação de contas eleitorais, Tribunal Superior Eleitoral. Valores agregados a
        partir dos registros oficiais — o Lastro não interpreta nem qualifica doações.
      </p>
    </div>
  );
}

function Breakdown({ title, items }: { title: string; items?: { label: string; totalBrl: number }[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      <ul className={styles.breakdownList}>
        {items.map((item) => (
          <li key={item.label} className={styles.breakdownRow}>
            <span className={styles.breakdownLabel}>{item.label}</span>
            <span className={styles.breakdownValue}>{formatCurrency(item.totalBrl)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PartyList({ title, parties }: { title: string; parties?: FinanceParty[] }) {
  const [showAll, setShowAll] = useState(false);
  if (!parties || parties.length === 0) return null;
  const visible = showAll ? parties : parties.slice(0, VISIBLE_BY_DEFAULT);

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      <ul className={styles.partyListEl}>
        {visible.map((party, index) => (
          <li key={index} className={styles.partyRow}>
            <div>
              <p className={styles.partyName}>{party.name}</p>
              <p className={styles.partyMeta}>
                {partyTypeLabel(party.type)}
                {party.transactionCount > 1 ? ` · ${party.transactionCount} registros` : ""}
              </p>
            </div>
            <p className={styles.partyAmount}>{formatCurrency(party.totalBrl)}</p>
          </li>
        ))}
      </ul>
      {parties.length > VISIBLE_BY_DEFAULT && (
        <button type="button" className={styles.toggle} onClick={() => setShowAll((value) => !value)}>
          {showAll ? "Ver menos" : `Ver todos (${parties.length})`}
        </button>
      )}
    </section>
  );
}

function OriginalDonorList({ donors }: { donors?: OriginalDonor[] }) {
  const [showAll, setShowAll] = useState(false);
  if (!donors || donors.length === 0) return null;
  const visible = showAll ? donors : donors.slice(0, VISIBLE_BY_DEFAULT);

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>Doadores originários</h3>
      <p className={styles.sectionHint}>
        Pessoas ou empresas que doaram por meio de outro doador (repasse partidário).
      </p>
      <ul className={styles.partyListEl}>
        {visible.map((donor, index) => (
          <li key={index} className={styles.partyRow}>
            <div>
              <p className={styles.partyName}>{donor.name}</p>
              <p className={styles.partyMeta}>
                {partyTypeLabel(donor.type)}
                {donor.date ? ` · ${formatDate(donor.date)}` : ""}
              </p>
            </div>
            <p className={styles.partyAmount}>{formatCurrency(donor.amountBrl)}</p>
          </li>
        ))}
      </ul>
      {donors.length > VISIBLE_BY_DEFAULT && (
        <button type="button" className={styles.toggle} onClick={() => setShowAll((value) => !value)}>
          {showAll ? "Ver menos" : `Ver todos (${donors.length})`}
        </button>
      )}
    </section>
  );
}

function partyTypeLabel(type: "PF" | "PJ" | null): string {
  if (type === "PF") return "Pessoa física";
  if (type === "PJ") return "Pessoa jurídica";
  return "Tipo não informado";
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("pt-BR").format(parsed);
}
