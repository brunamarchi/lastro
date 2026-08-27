import Link from "next/link";

import { FavoriteButton } from "@/components/FavoriteButton";
import { FollowButton } from "@/components/FollowButton";
import { Avatar } from "@/components/ui/Avatar";
import type { CandidateSummary } from "@/types/domain";

import styles from "./CandidateCard.module.css";

interface CandidateCardProps {
  candidate: CandidateSummary;
}

export function CandidateCard({ candidate }: CandidateCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <Avatar
          initials={candidate.avatarInitials}
          color={candidate.avatarColor}
          name={candidate.name}
          photoUrl={candidate.photoUrl}
        />
        <div className={styles.identity}>
          <h3 className={styles.name}>{candidate.name}</h3>
          <p className={styles.meta}>
            {candidate.party} · {candidate.ballotNumber}
          </p>
        </div>
        <div className={styles.actions}>
          <FavoriteButton candidateId={candidate.id} candidateName={candidate.name} />
          <FollowButton candidateId={candidate.id} candidateName={candidate.name} />
        </div>
      </div>
      {candidate.shortBio && <p className={styles.bio}>{candidate.shortBio}</p>}
      <Link href={`/candidato/${candidate.id}`} className={styles.link}>
        Ver perfil completo
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
