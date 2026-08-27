"use client";

import Link from "next/link";

import { FollowButton } from "@/components/FollowButton";
import { Avatar } from "@/components/ui/Avatar";
import { useFollowedCandidates } from "@/lib/hooks/useFollowedCandidates";
import type { CandidateProfile } from "@/types/domain";

import styles from "./AcompanharView.module.css";

const OFFICE_LABELS: Record<string, string> = {
  presidente: "Presidente",
  governador: "Governador",
  "vice-governador": "Vice-Gov.",
  senador: "Senador",
  "1o-suplente": "1º Suplente",
  "2o-suplente": "2º Suplente",
  "deputado-federal": "Dep. Federal",
  "deputado-estadual": "Dep. Estadual",
};

interface AcompanharViewProps {
  allCandidates: CandidateProfile[];
}

export function AcompanharView({ allCandidates }: AcompanharViewProps) {
  const { followedIds } = useFollowedCandidates();
  const followed = allCandidates.filter((candidate) => followedIds.has(candidate.id));

  return (
    <div className={styles.wrapper}>
      <div className={styles.privacyCard}>
        <ShieldIcon />
        <div>
          <p className={styles.privacyTitle}>Seus dados ficam apenas neste dispositivo</p>
          <p className={styles.privacyBody}>
            O Lastro não sabe em quem você vai votar. Não enviamos ao servidor quem você acompanha —
            nenhuma requisição de rede é feita ao seguir um candidato — e você não precisa de login
            para usar essa função.
          </p>
        </div>
      </div>

      <section>
        <h2 className={styles.sectionTitle}>Candidatos que você segue</h2>
        {followed.length === 0 ? (
          <p className={styles.empty}>
            Você ainda não segue nenhum candidato. Volte para a{" "}
            <Link href="/cedula" className={styles.emptyLink}>
              cédula
            </Link>{" "}
            e siga quem você quer acompanhar.
          </p>
        ) : (
          <ul className={styles.list}>
            {followed.map((candidate) => (
              <li key={candidate.id} className={styles.row}>
                <Link href={`/candidato/${candidate.id}`} className={styles.rowLink}>
                  <Avatar
                    initials={candidate.avatarInitials}
                    color={candidate.avatarColor}
                    name={candidate.name}
                    size="sm"
                    photoUrl={candidate.photoUrl}
                  />
                  <div className={styles.rowInfo}>
                    <p className={styles.rowName}>{candidate.name}</p>
                    <p className={styles.rowMeta}>
                      {candidate.party} · {candidate.ballotNumber} · {OFFICE_LABELS[candidate.office]}
                    </p>
                  </div>
                </Link>
                <FollowButton candidateId={candidate.id} candidateName={candidate.name} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ShieldIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z"
        stroke="#1e7a4c"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9 12l2 2 4-4" stroke="#1e7a4c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
