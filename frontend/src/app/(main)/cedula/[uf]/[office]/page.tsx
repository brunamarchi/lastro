import Link from "next/link";
import { notFound } from "next/navigation";

import { CandidateListView } from "@/components/CandidateListView";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { BackButton } from "@/components/ui/BackButton";
import { getElectionBallotConfig } from "@/config/electionBallot";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

export async function generateStaticParams() {
  const states = await repository.listStates();
  const withData = states.filter((state) => state.hasDemoData);
  return withData.flatMap((state) => {
    const ballot = getElectionBallotConfig(state.code);
    return (ballot?.offices ?? []).map((office) => ({ uf: state.code, office: office.office }));
  });
}

interface CandidateListPageProps {
  params: Promise<{ uf: string; office: string }>;
}

export default async function CandidateListPage({ params }: CandidateListPageProps) {
  const { uf, office } = await params;
  const ballot = getElectionBallotConfig(uf);
  const officeConfig = ballot?.offices.find((item) => item.office === office);
  if (!ballot || !officeConfig) notFound();

  const isPending = officeConfig.dataAvailability === "pending";
  const candidates = isPending ? [] : await repository.listCandidatesByOffice(uf, office);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BackButton className={styles.back} fallbackHref={`/cedula/${uf}`} />
        <div>
          <h1 className={styles.title}>{officeConfig.label}</h1>
          <p className={styles.subtitle}>
            {isPending
              ? "Candidaturas ainda não integradas nesta versão."
              : officeConfig.choicesAllowed > 1
                ? `Escolha até ${officeConfig.choicesAllowed} candidatos ou acompanhe para receber atualizações.`
                : "Escolha um candidato ou acompanhe para receber atualizações."}
          </p>
        </div>
        <Link href={`/cedula/${uf}`} className={styles.ballotIcon} aria-label="Ver cédula completa">
          ☰
        </Link>
      </header>

      <div className={styles.body}>
        {isPending ? (
          <PlaceholderScreen
            title="Dados dos candidatos presidenciais em preparação"
            description="O pipeline do Lastro ainda não processa o dataset nacional de candidaturas — só o dataset por estado. Assim que a integração de Presidente/Vice estiver pronta, os candidatos aparecem aqui automaticamente."
          />
        ) : (
          <CandidateListView candidates={candidates} />
        )}
      </div>
    </div>
  );
}
