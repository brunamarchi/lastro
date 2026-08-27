import Link from "next/link";
import { notFound } from "next/navigation";

import { CedulaOfficeList } from "@/components/CedulaOfficeList";
import { getElectionBallotConfig } from "@/config/electionBallot";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

export async function generateStaticParams() {
  const states = await repository.listStates();
  return states.filter((state) => state.hasDemoData).map((state) => ({ uf: state.code }));
}

interface CedulaPageProps {
  params: Promise<{ uf: string }>;
}

export default async function CedulaPage({ params }: CedulaPageProps) {
  const { uf } = await params;
  const ballot = getElectionBallotConfig(uf);
  if (!ballot) notFound();

  const states = await repository.listStates();

  const stateName = states.find((state) => state.code === uf)?.name ?? uf.toUpperCase();

  // Só busca candidatos pra cargos com dado real — Presidente ("pending")
  // nunca tem candidatura ingerida ainda, buscar seria uma chamada vazia.
  const candidatesByOffice = await Promise.all(
    ballot.offices
      .filter((office) => office.dataAvailability === "available")
      .map((office) => repository.listCandidatesByOffice(uf, office.office)),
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

      <CedulaOfficeList ballot={ballot} candidates={candidates} />
    </div>
  );
}
