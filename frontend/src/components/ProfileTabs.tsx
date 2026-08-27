"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import styles from "./ProfileTabs.module.css";

const TABS = [
  { slug: "", label: "Resumo" },
  { slug: "votacoes", label: "Votações" },
  { slug: "projetos", label: "Projetos" },
  { slug: "dinheiro", label: "Dinheiro" },
] as const;

interface ProfileTabsProps {
  candidateId: string;
}

export function ProfileTabs({ candidateId }: ProfileTabsProps) {
  const pathname = usePathname();
  const base = `/candidato/${candidateId}`;

  return (
    <nav className={styles.tabs} aria-label="Seções do perfil do candidato">
      {TABS.map((tab) => {
        const href = tab.slug ? `${base}/${tab.slug}` : base;
        const isActive = pathname === href;
        return (
          <Link
            key={tab.label}
            href={href}
            className={styles.tab}
            data-active={isActive || undefined}
            aria-current={isActive ? "page" : undefined}
          >
            {tab.label}
          </Link>
        );
      })}
      <Link
        href={`/candidato/${candidateId}/conexoes`}
        className={styles.tab}
        data-active={pathname === `${base}/conexoes` || undefined}
      >
        Conexões
      </Link>
    </nav>
  );
}
