import { notFound } from "next/navigation";

import { ConnectionExplorer } from "@/components/ConnectionExplorer";
import { BackButton } from "@/components/ui/BackButton";
import { MOCK_CANDIDATES } from "@/data/mock/candidates";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

export function generateStaticParams() {
  return MOCK_CANDIDATES.map((candidate) => ({ id: candidate.id }));
}

interface ConexoesPageProps {
  params: Promise<{ id: string }>;
}

export default async function ConexoesPage({ params }: ConexoesPageProps) {
  const { id } = await params;
  const [candidate, graph] = await Promise.all([
    repository.getCandidate(id),
    repository.getConnectionGraph(id),
  ]);
  if (!candidate) notFound();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BackButton className={styles.back} fallbackHref={`/candidato/${id}`} />
        <div>
          <h1 className={styles.title}>Conexões de {candidate.name}</h1>
          <p className={styles.subtitle}>Explore as relações e redes</p>
        </div>
      </header>

      {graph ? (
        <ConnectionExplorer data={graph} />
      ) : (
        <p className={styles.empty}>
          Ainda não temos conexões de demonstração cadastradas para {candidate.name}.
        </p>
      )}
    </div>
  );
}
