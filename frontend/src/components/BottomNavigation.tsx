"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import styles from "./BottomNavigation.module.css";

const ITEMS = [
  { href: "/cedula", label: "Cédula", icon: BallotIcon, match: "/cedula" },
  { href: "/acompanhar", label: "Acompanhar", icon: HeartIcon, match: "/acompanhar" },
  { href: "/explorar", label: "Explorar", icon: SearchIcon, match: "/explorar" },
  { href: "/mais", label: "Mais", icon: MoreIcon, match: "/mais" },
] as const;

export function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Navegação principal">
      <ul className={styles.list}>
        {ITEMS.map((item) => {
          const isActive = pathname?.startsWith(item.match) ?? false;
          const Icon = item.icon;
          return (
            <li key={item.href} className={styles.item}>
              <Link
                href={item.href}
                className={styles.link}
                data-active={isActive || undefined}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function BallotIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 8h8M8 12h8M8 16h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20s-7-4.35-9.5-8.8C.86 8.02 2.1 4.5 5.6 4.02c2-.27 3.6.83 4.4 2.2.8-1.37 2.4-2.47 4.4-2.2 3.5.48 4.74 4 3.1 7.18C19 15.65 12 20 12 20Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M20 20l-4.5-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="5" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="19" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}
