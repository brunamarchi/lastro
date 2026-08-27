"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { DemoDataBadge } from "@/components/DemoDataBadge";
import type { StateInfo, UfCode } from "@/types/domain";

import styles from "./StateSelector.module.css";

interface StateSelectorProps {
  states: StateInfo[];
}

export function StateSelector({ states }: StateSelectorProps) {
  const router = useRouter();
  const [uf, setUf] = useState<UfCode>(
    states.find((state) => state.hasDemoData)?.code ?? states[0]?.code ?? "sc",
  );
  const selected = states.find((state) => state.code === uf);

  return (
    <div className={styles.wrapper}>
      <DemoDataBadge />
      <div className={styles.content}>
        <span className={styles.logo}>
          <CheckBadgeIcon />
          voto consciente
        </span>

        <h1 className={styles.title}>Escolha seu estado</h1>
        <p className={styles.subtitle}>
          Vamos montar sua cédula de votação com os cargos que você vai votar.
        </p>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Estado</span>
          <select
            value={uf}
            onChange={(event) => setUf(event.target.value as UfCode)}
            className={styles.select}
          >
            {states.map((state) => (
              <option key={state.code} value={state.code}>
                {state.name}
                {!state.hasDemoData ? " (em breve)" : ""}
              </option>
            ))}
          </select>
        </label>

        <BallotIllustration />

        <button
          type="button"
          className={styles.cta}
          disabled={!selected?.hasDemoData}
          onClick={() => selected?.hasDemoData && router.push(`/cedula/${selected.code}`)}
        >
          Montar minha cédula
        </button>

        {!selected?.hasDemoData && (
          <p className={styles.notice}>
            Ainda não temos candidatos disponíveis para {selected?.name}. Escolha Santa Catarina
            para navegar pelo MVP.
          </p>
        )}

        <p className={styles.privacy}>
          <LockIcon />
          Privado e seguro: não coletamos seu voto nem seus dados pessoais.
        </p>
      </div>
    </div>
  );
}

function CheckBadgeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#1e7a4c" />
      <path d="M7 12.5l3 3 7-7" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function BallotIllustration() {
  return (
    <div className={styles.illustration} aria-hidden="true">
      <div className={styles.illustrationScreen}>SEU VOTO CONSCIENTE FAZ A DIFERENÇA</div>
      <div className={styles.illustrationKeys}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((key) => (
          <span key={key}>{key}</span>
        ))}
      </div>
    </div>
  );
}
