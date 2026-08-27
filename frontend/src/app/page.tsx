import { StateSelector } from "@/components/StateSelector";
import { repository } from "@/data/repository";

export default async function HomePage() {
  const states = await repository.listStates();

  return (
    <main id="main-content">
      <StateSelector states={states} />
    </main>
  );
}
