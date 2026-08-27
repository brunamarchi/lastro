import Link from "next/link";
import { notFound } from "next/navigation";

import { CedulaOfficeList } from "@/components/CedulaOfficeList";
import { MOCK_STATES } from "@/data/mock/states";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

export function generateStaticParams() {
  return MOCK_STATES.filter((state) => state.hasDemoData).map((state) => ({ uf: state.code }));
}

interface CedulaPageProps {
  params: Promise<{ uf: string }>;
}

export default async function CedulaPage({ params }: CedulaPageProps) {
  const { uf } = await params;
  const [election, states] = await Promise.all([
    repository.getElectionConfig(uf),
    repository.listStates(),
  ]);

  if (!election) notFound();

  const stateName = states.find((state) => state.code === uf)?.name ?? uf.toUpperCase();

  const candidatesByOffice = await Promise.all(
    election.offices.map((office) => repository.listCandidatesByOffice(uf, office.slug)),
  );
  const candidates = candidatesByOffice.flat();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Sua cédula de votação</h1>
          <p className={styles.state}>{stateName}</p>
        </div>
        <Link href="/" className={styles.change}>
          Trocar estado
        </Link>
      </header>

      <p className={styles.helper}>Confira os cargos que você vai votar e conheça seus candidatos.</p>

      <CedulaOfficeList election={election} candidates={candidates} />
    </div>
  );
}
