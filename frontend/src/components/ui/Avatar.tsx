"use client";

import { useState } from "react";

import styles from "./Avatar.module.css";

interface AvatarProps {
  initials: string;
  color: string;
  name: string;
  size?: "sm" | "md" | "lg";
  /**
   * Path já resolvido (com basePath, se aplicável — ver
   * src/lib/basePath.ts) pra foto oficial do TSE. `undefined` quando o
   * candidato não tem foto exportada pelo pipeline (`photoPath: null` no
   * contrato) — nesse caso o avatar de iniciais é o estado normal, não um
   * erro. Nunca é uma URL inventada nem aponta pro CDN do TSE.
   */
  photoUrl?: string;
}

/**
 * Mostra a foto oficial do candidato quando existe; cai pras iniciais
 * geradas (nunca uma foto de outra pessoa) quando não existe ou falha ao
 * carregar no navegador.
 */
export function Avatar({ initials, color, name, size = "md", photoUrl }: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (photoUrl && !imageFailed) {
    // Fotos já vêm redimensionadas pro mobile pelo pipeline (ver
    // docs/frontend-data-contract.md); next/image exigiria `unoptimized`
    // no export estático sem trazer benefício.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt={name}
        className={`${styles.avatar} ${styles[size]} ${styles.photo}`}
        loading="lazy"
        onError={() => setImageFailed(true)}
      />
    );
  }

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
