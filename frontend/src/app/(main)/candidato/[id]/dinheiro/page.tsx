import { DonationsList } from "@/components/DonationsList";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { IS_DEMO_DATA } from "@/config/dataMode";
import { repository } from "@/data/repository";

import styles from "./page.module.css";

interface DinheiroPageProps {
  params: Promise<{ id: string }>;
}

export default async function DinheiroPage({ params }: DinheiroPageProps) {
  // Doações de campanha ainda não têm fonte real — ver votacoes/page.tsx.
  // Patrimônio declarado (diferente de doação) já é real e mora no Resumo.
  if (!IS_DEMO_DATA) {
    return (
      <PlaceholderScreen
        title="Dinheiro de campanha"
        description="Dados ainda não disponíveis nesta versão."
      />
    );
  }

  const { id } = await params;
  const donations = await repository.listDonationsByCandidate(id);

  return (
    <div className={styles.wrapper}>
      <DonationsList donations={donations} />
    </div>
  );
}
