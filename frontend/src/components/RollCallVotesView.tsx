"use client";

import { useMemo, useState } from "react";

import type { RollCallVotesSection } from "@/types/domain";

import styles from "./RollCallVotesView.module.css";

const PAGE_SIZE = 20;
const SEARCH_THRESHOLD = 15;

/**
 * `not_found` NUNCA significa "este parlamentar nunca teve voto nominal".
 * Desde a Fase 1D o backend varre TODAS as votações do Plenário da
 * legislatura corrente (não só matérias de autoria própria) — mesmo assim,
 * a cobertura tem limites reais e documentados (só Plenário, só legislatura
 * 57ª): ver docs/frontend-data-contract.md. Por isso o texto abaixo é sobre
 * o escopo da coleta, nunca uma conclusão sobre a atuação do parlamentar.
 */
export function RollCallVotesView({ votes }: { votes: RollCallVotesSection }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [query, setQuery] = useState("");

  const sorted = useMemo(
    () =>
      [...votes.items].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")),
    [votes.items],
  );

  const summary = useMemo(() => {
    const byVote = new Map<string, number>();
    for (const vote of votes.items) {
      byVote.set(vote.officialVote, (byVote.get(vote.officialVote) ?? 0) + 1);
    }
    return [...byVote.entries()].sort((a, b) => b[1] - a[1]);
  }, [votes.items]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return sorted;
    return sorted.filter((vote) => vote.description.toLowerCase().includes(normalized));
  }, [sorted, query]);

  if (votes.status === "not_applicable") {
    return (
      <p className={styles.notice}>
        Este candidato não tem mandato de Deputado Federal identificado — votações nominais na
        Câmara dos Deputados só se aplicam a quem já ocupou esse cargo.
      </p>
    );
  }

  if (votes.status === "not_found" || votes.items.length === 0) {
    return (
      <p className={styles.notice}>
        Nenhum voto nominal deste parlamentar foi encontrado na varredura de votações do Plenário
        da Câmara (legislatura atual, desde fevereiro de 2023) até agora. A cobertura tem limites
        reais — não inclui comissões nem legislaturas anteriores — e isso não significa que o
        parlamentar nunca votou nominalmente.
      </p>
    );
  }

  const visible = filtered.slice(0, visibleCount);
  const canLoadMore = visibleCount < filtered.length;

  return (
    <div className={styles.wrapper}>
      <div className={styles.summary}>
        <p className={styles.summaryTotal}>{votes.items.length} votos registrados</p>
        <div className={styles.summaryBreakdown}>
          {summary.map(([vote, count]) => (
            <span key={vote} className={styles.summaryChip}>
              {count} {vote}
            </span>
          ))}
        </div>
      </div>

      {votes.items.length > SEARCH_THRESHOLD && (
        <label className={styles.searchField}>
          <span className="visually-hidden">Buscar por matéria votada</span>
          <input
            type="search"
            placeholder="Buscar por matéria votada"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </label>
      )}

      {filtered.length === 0 ? (
        <p className={styles.notice}>Nenhuma votação encontrada para essa busca.</p>
      ) : (
        <ul className={styles.list}>
          {visible.map((vote) => (
            <li key={vote.id} className={styles.card}>
              {vote.description && <p className={styles.description}>{vote.description}</p>}
              <div className={styles.row}>
                <span className={styles.voteBadge}>Voto: {vote.officialVote}</span>
                {vote.approved !== undefined && (
                  <span className={styles.resultBadge}>
                    Resultado: {vote.approved ? "Aprovada" : "Rejeitada"}
                  </span>
                )}
              </div>
              <div className={styles.row}>
                {vote.date && <span className={styles.date}>{formatDate(vote.date)}</span>}
                <a
                  className={styles.sourceLink}
                  href={vote.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Fonte oficial — Câmara dos Deputados
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}

      {canLoadMore && (
        <button type="button" className={styles.toggle} onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
          Ver todas as votações ({filtered.length - visible.length} restantes)
        </button>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("pt-BR").format(parsed);
}
