import { notFound } from "next/navigation";

import { MetricCard } from "@/components/ui/MetricCard";
import { repository } from "@/data/repository";
import type { CandidateProfile } from "@/types/domain";

import styles from "./page.module.css";

interface ResumoPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Campos de `CandidateProfile` são opcionais quando o dado vem do pipeline
 * TSE real e ainda não temos aquela informação (idade sem data de
 * nascimento publicada, por exemplo) — cada seção só aparece quando o
 * valor existe. Nunca mostramos "não disponível" pra cada metadado
 * individual (isso poluiria a tela); simplesmente omitimos o que falta.
 * As fixtures sintéticas (`MockLastroRepository`) continuam preenchendo
 * tudo, então nada muda visualmente pra elas.
 */
export default async function ResumoPage({ params }: ResumoPageProps) {
  const { id } = await params;
  const candidate = await repository.getCandidate(id);
  if (!candidate) notFound();

  const basicMetrics = [
    candidate.age !== undefined ? { label: "Idade", value: `${candidate.age} anos` } : null,
    candidate.birthplace ? { label: "Naturalidade", value: candidate.birthplace } : null,
    candidate.maritalStatus ? { label: "Estado civil", value: candidate.maritalStatus } : null,
    candidate.educationLevel ? { label: "Escolaridade", value: candidate.educationLevel } : null,
  ].filter((metric): metric is { label: string; value: string } => metric !== null);

  const campaignMetrics = [
    candidate.attendanceRate !== undefined
      ? { label: "Presença nas votações", value: `${candidate.attendanceRate}%` }
      : null,
    candidate.projectsFiled !== undefined
      ? { label: "Projetos apresentados", value: String(candidate.projectsFiled) }
      : null,
    candidate.campaignSpending !== undefined
      ? { label: "Gastos de campanha", value: formatCurrency(candidate.campaignSpending) }
      : null,
  ].filter((metric): metric is { label: string; value: string } => metric !== null);

  return (
    <div className={styles.page}>
      {candidate.candidacyStatus && (
        <section>
          <h2 className={styles.sectionTitle}>Situação da candidatura</h2>
          <p className={styles.sectionValue}>
            {candidate.candidacyStatus.pendingDetermination
              ? "Ainda não determinada pela Justiça Eleitoral"
              : candidate.candidacyStatus.description}
          </p>
        </section>
      )}

      {basicMetrics.length > 0 && (
        <section className={styles.grid}>
          {basicMetrics.map((metric) => (
            <MetricCard key={metric.label} label={metric.label} value={metric.value} />
          ))}
        </section>
      )}

      {candidate.profession && (
        <section>
          <h2 className={styles.sectionTitle}>Ocupação</h2>
          <p className={styles.sectionValue}>{candidate.profession}</p>
        </section>
      )}

      <AssetsSection candidate={candidate} />

      {campaignMetrics.length > 0 && (
        <section className={styles.grid}>
          {campaignMetrics.map((metric) => (
            <MetricCard key={metric.label} label={metric.label} value={metric.value} />
          ))}
        </section>
      )}

      {candidate.bio && (
        <section>
          <h2 className={styles.sectionTitle}>Sobre</h2>
          <p className={styles.bio}>{candidate.bio}</p>
        </section>
      )}

      {(candidate.timeInState || candidate.previousElections) && (
        <section className={styles.metaGrid}>
          {candidate.timeInState && (
            <MetricCard label="Tempo no estado" value={candidate.timeInState} />
          )}
          {candidate.previousElections && (
            <MetricCard label="Eleições anteriores" value={candidate.previousElections} />
          )}
        </section>
      )}
    </div>
  );
}

function AssetsSection({ candidate }: { candidate: CandidateProfile }) {
  if (!candidate.declaredAssets) return null;

  return (
    <section>
      <h2 className={styles.sectionTitle}>Patrimônio declarado</h2>
      {candidate.declaredAssets.length === 0 ? (
        <p className={styles.sectionValue}>Nenhum bem declarado.</p>
      ) : (
        <>
          <p className={styles.sectionValue}>
            Total: {formatCurrency(candidate.totalDeclaredAssetsBrl ?? 0)}
          </p>
          <ul className={styles.assetsList}>
            {candidate.declaredAssets.map((asset, index) => (
              <li key={index} className={styles.assetItem}>
                <span className={styles.assetType}>{asset.type}</span>
                <span className={styles.assetValue}>
                  {formatCurrency(parseBrCurrency(asset.valueBrl))}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function parseBrCurrency(value: string): number {
  const normalized = value.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}
