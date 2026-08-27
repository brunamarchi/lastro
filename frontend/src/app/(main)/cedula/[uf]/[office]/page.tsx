import Link from "next/link";
import { notFound } from "next/navigation";

import { CandidateListView } from "@/components/CandidateListView";
import { BackButton } from "@/components/ui/BackButton";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

export async function generateStaticParams() {
  const states = await repository.listStates();
  const withData = states.filter((state) => state.hasDemoData);
  const pairs = await Promise.all(
    withData.map(async (state) => {
      const election = await repository.getElectionConfig(state.code);
      return (election?.offices ?? []).map((office) => ({ uf: state.code, office: office.slug }));
    }),
  );
  return pairs.flat();
}

interface CandidateListPageProps {
  params: Promise<{ uf: string; office: string }>;
}

export default async function CandidateListPage({ params }: CandidateListPageProps) {
  const { uf, office } = await params;
  const election = await repository.getElectionConfig(uf);
  const officeConfig = election?.offices.find((item) => item.slug === office);
  if (!election || !officeConfig) notFound();

  const candidates = await repository.listCandidatesByOffice(uf, office);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BackButton className={styles.back} fallbackHref={`/cedula/${uf}`} />
        <div>
          <h1 className={styles.title}>{officeConfig.name}</h1>
          <p className={styles.subtitle}>
            {officeConfig.seats !== undefined && officeConfig.seats > 1
              ? `Escolha até ${officeConfig.seats} candidatos ou acompanhe para receber atualizações.`
              : "Escolha um candidato ou acompanhe para receber atualizações."}
          </p>
        </div>
        <Link href={`/cedula/${uf}`} className={styles.ballotIcon} aria-label="Ver cédula completa">
          ☰
        </Link>
      </header>

      <div className={styles.body}>
        <CandidateListView candidates={candidates} />
      </div>
    </div>
  );
}
