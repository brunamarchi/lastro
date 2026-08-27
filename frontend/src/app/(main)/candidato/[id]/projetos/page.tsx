import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { IS_DEMO_DATA } from "@/config/dataMode";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

interface ProjetosPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjetosPage({ params }: ProjetosPageProps) {
  // Projetos legislativos ainda não têm fonte real — ver votacoes/page.tsx.
  if (!IS_DEMO_DATA) {
    return (
      <PlaceholderScreen
        title="Projetos legislativos"
        description="Dados ainda não disponíveis nesta versão."
      />
    );
  }

  const { id } = await params;
  const projects = await repository.listProjectsByCandidate(id);

  return (
    <div className={styles.wrapper}>
      {projects.length === 0 ? (
        <p className={styles.empty}>Nenhum projeto legislativo registrado para este candidato.</p>
      ) : (
        <ul className={styles.list}>
          {projects.map((project) => (
            <li key={project.id} className={styles.card}>
              <div className={styles.header}>
                <h3 className={styles.title}>{project.title}</h3>
                <span className={styles.status}>{project.status}</span>
              </div>
              <p className={styles.meta}>
                {project.identifier} · Apresentado em {formatDate(project.filedAt)}
              </p>
              <p className={styles.summary}>{project.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("pt-BR").format(new Date(`${isoDate}T00:00:00`));
}
