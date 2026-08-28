"use client";

import { useState } from "react";

import type { PropositionsSection } from "@/types/domain";

import styles from "./ProjectsView.module.css";

interface ProjectsViewProps {
  propositions: PropositionsSection;
}

const VISIBLE_BY_DEFAULT = 10;

/**
 * `propositions` cobre só proposições de autoria na Câmara — só se aplica
 * a quem tem mandato de deputado federal identificado (ver
 * docs/frontend-data-contract.md). `not_applicable` nunca aparece como aba
 * quebrada: é um estado normal ("este cargo não tem esse dado"), não um
 * erro de carregamento.
 */
export function ProjectsView({ propositions }: ProjectsViewProps) {
  const [showAll, setShowAll] = useState(false);

  if (propositions.status === "not_applicable") {
    return (
      <p className={styles.notice}>
        Este candidato não tem mandato de Deputado Federal identificado — projetos legislativos na
        Câmara dos Deputados só se aplicam a quem já ocupou esse cargo.
      </p>
    );
  }

  if (propositions.status === "not_found") {
    return (
      <p className={styles.notice}>
        Não encontramos projetos de autoria deste candidato registrados na Câmara dos Deputados.
      </p>
    );
  }

  if (propositions.items.length === 0) {
    return <p className={styles.notice}>Nenhum projeto de autoria registrado para este candidato.</p>;
  }

  const visible = showAll ? propositions.items : propositions.items.slice(0, VISIBLE_BY_DEFAULT);

  return (
    <div className={styles.wrapper}>
      <p className={styles.intro}>
        {propositions.items.length} proposições de autoria na Câmara dos Deputados.
      </p>
      <ul className={styles.list}>
        {visible.map((item) => (
          <li key={item.id} className={styles.card}>
            <div className={styles.header}>
              <h3 className={styles.title}>
                {item.type} {item.number ?? ""}
                {item.year ? `/${item.year}` : ""}
              </h3>
            </div>
            {item.summary && <p className={styles.summary}>{item.summary}</p>}
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sourceLink}
            >
              Ver na Câmara dos Deputados ↗
            </a>
          </li>
        ))}
      </ul>
      {propositions.items.length > VISIBLE_BY_DEFAULT && (
        <button type="button" className={styles.toggle} onClick={() => setShowAll((value) => !value)}>
          {showAll ? "Ver menos" : `Ver todos (${propositions.items.length})`}
        </button>
      )}
    </div>
  );
}
