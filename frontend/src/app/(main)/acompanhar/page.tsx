import { AcompanharView } from "@/components/AcompanharView";
import { repository } from "@/data/repository";

export default async function AcompanharPage() {
  const allCandidates = await repository.listAllCandidates();

  return <AcompanharView allCandidates={allCandidates} />;
}
