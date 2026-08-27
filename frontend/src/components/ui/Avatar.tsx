import styles from "./Avatar.module.css";

interface AvatarProps {
  initials: string;
  color: string;
  name: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Avatar gerado (iniciais + cor) — nunca uma foto real. Todos os candidatos
 * neste MVP são fictícios (ver src/data/mock/candidates.ts), então nenhuma
 * imagem de pessoa real é usada em lugar algum do app.
 */
export function Avatar({ initials, color, name, size = "md" }: AvatarProps) {
  return (
    <div
      className={`${styles.avatar} ${styles[size]}`}
      style={{ backgroundColor: color }}
      role="img"
      aria-label={name}
    >
      <span aria-hidden="true">{initials}</span>
    </div>
  );
}
