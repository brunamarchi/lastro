import { DonationsList } from "@/components/DonationsList";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

interface DinheiroPageProps {
  params: Promise<{ id: string }>;
}

export default async function DinheiroPage({ params }: DinheiroPageProps) {
  const { id } = await params;
  const donations = await repository.listDonationsByCandidate(id);

  return (
    <div className={styles.wrapper}>
      <DonationsList donations={donations} />
    </div>
  );
}
