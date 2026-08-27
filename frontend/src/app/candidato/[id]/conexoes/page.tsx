import { notFound } from "next/navigation";

import { ConnectionExplorer } from "@/components/ConnectionExplorer";
import { BackButton } from "@/components/ui/BackButton";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

export async function generateStaticParams() {
  const candidates = await repository.listAllCandidates();
  return candidates.map((candidate) => ({ id: candidate.id }));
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
          Dados de conexões ainda não disponíveis nesta versão para {candidate.name}.
        </p>
      )}
    </div>
  );
}
