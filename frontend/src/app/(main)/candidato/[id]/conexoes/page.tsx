import { notFound } from "next/navigation";

import { ConnectionExplorer } from "@/components/ConnectionExplorer";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

interface ConexoesPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Cabeçalho (nome/foto/abas) e navegação de volta vêm do layout
 * compartilhado `(main)/candidato/[id]/layout.tsx` — mesmo padrão de
 * `dinheiro/page.tsx`, `projetos/page.tsx` e `votacoes/page.tsx`. Esta
 * página não deve renderizar seu próprio header nem seu próprio
 * `generateStaticParams` (o layout já cobre o segmento `[id]` pra todas as
 * rotas aninhadas, incluindo esta).
 */
export default async function ConexoesPage({ params }: ConexoesPageProps) {
  const { id } = await params;
  const [candidate, graph] = await Promise.all([
    repository.getCandidate(id),
    repository.getConnectionGraph(id),
  ]);
  if (!candidate) notFound();

  if (!graph) {
    return (
      <p className={styles.empty}>
        Dados de conexões ainda não disponíveis nesta versão para {candidate.name}.
      </p>
    );
  }

  return <ConnectionExplorer data={graph} />;
}
