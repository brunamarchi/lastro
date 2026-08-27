import Link from "next/link";
import { notFound } from "next/navigation";

import { CandidateListView } from "@/components/CandidateListView";
import { BackButton } from "@/components/ui/BackButton";
import { MOCK_ELECTIONS } from "@/data/mock/elections";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

export function generateStaticParams() {
  return MOCK_ELECTIONS.flatMap((election) =>
    election.offices.map((office) => ({ uf: election.uf, office: office.slug })),
  );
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
            {officeConfig.seats > 1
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
