import { FavoriteButton } from "@/components/FavoriteButton";
import { FollowButton } from "@/components/FollowButton";
import { Avatar } from "@/components/ui/Avatar";
import { BackButton } from "@/components/ui/BackButton";
import type { CandidateProfile } from "@/types/domain";

import styles from "./CandidateHeader.module.css";

const OFFICE_LABELS: Record<string, string> = {
  presidente: "Presidente da República",
  governador: "Governador",
  "vice-governador": "Vice-Governador",
  senador: "Senador",
  "1o-suplente": "1º Suplente de Senador",
  "2o-suplente": "2º Suplente de Senador",
  "deputado-federal": "Deputado Federal",
  "deputado-estadual": "Deputado Estadual",
};

interface CandidateHeaderProps {
  candidate: CandidateProfile;
}

export function CandidateHeader({ candidate }: CandidateHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <BackButton className={styles.backLink} />
        <FavoriteButton candidateId={candidate.id} candidateName={candidate.name} />
      </div>

      <div className={styles.identity}>
        <Avatar
          initials={candidate.avatarInitials}
          color={candidate.avatarColor}
          name={candidate.name}
          size="lg"
          photoUrl={candidate.photoUrl}
        />
        <div>
          <h1 className={styles.name}>{candidate.name}</h1>
          <p className={styles.meta}>
            {candidate.party} · {candidate.ballotNumber}
          </p>
          <p className={styles.office}>
            {OFFICE_LABELS[candidate.office] ?? candidate.office}
            {candidate.birthplace ? ` · ${candidate.birthplace}` : ""}
          </p>
        </div>
      </div>

      {candidate.runningMate && (
        <div className={styles.runningMate}>
          <Avatar
            initials={candidate.runningMate.avatarInitials}
            color={candidate.runningMate.avatarColor}
            name={candidate.runningMate.name}
            size="sm"
            photoUrl={candidate.runningMate.photoUrl}
          />
          <div>
            <p className={styles.runningMateLabel}>Vice</p>
            <p className={styles.runningMateName}>
              {candidate.runningMate.name} · {candidate.runningMate.party}
            </p>
          </div>
        </div>
      )}

      <FollowButton candidateId={candidate.id} candidateName={candidate.name} variant="full" />
    </header>
  );
}
