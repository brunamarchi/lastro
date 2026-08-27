import { notFound } from "next/navigation";

import { MetricCard } from "@/components/ui/MetricCard";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

interface ResumoPageProps {
  params: Promise<{ id: string }>;
}

export default async function ResumoPage({ params }: ResumoPageProps) {
  const { id } = await params;
  const candidate = await repository.getCandidate(id);
  if (!candidate) notFound();

  return (
    <div className={styles.page}>
      <section className={styles.grid}>
        <MetricCard label="Idade" value={`${candidate.age} anos`} />
        <MetricCard label="Naturalidade" value={candidate.birthplace} />
        <MetricCard label="Estado civil" value={candidate.maritalStatus} />
      </section>

      <section>
        <h2 className={styles.sectionTitle}>Profissão</h2>
        <p className={styles.sectionValue}>{candidate.profession}</p>
      </section>

      <section className={styles.grid}>
        <MetricCard label="Presença nas votações" value={`${candidate.attendanceRate}%`} />
        <MetricCard label="Projetos apresentados" value={String(candidate.projectsFiled)} />
        <MetricCard label="Gastos de campanha" value={formatCurrency(candidate.campaignSpending)} />
      </section>

      <section>
        <h2 className={styles.sectionTitle}>Sobre</h2>
        <p className={styles.bio}>{candidate.bio}</p>
      </section>

      <section className={styles.metaGrid}>
        <MetricCard label="Tempo no estado" value={candidate.timeInState} />
        <MetricCard label="Eleições anteriores" value={candidate.previousElections} />
      </section>
    </div>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}
