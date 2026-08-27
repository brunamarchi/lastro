import { BottomNavigation } from "@/components/BottomNavigation";
import { DemoDataBadge } from "@/components/DemoDataBadge";

import styles from "./layout.module.css";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.shell}>
      <DemoDataBadge />
      <main id="main-content" className={styles.content}>
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
}
