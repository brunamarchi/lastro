import type { ConnectionCategory } from "@/types/domain";

import styles from "./ConnectionTypeFilters.module.css";

const FILTERS: { id: "todos" | ConnectionCategory; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "politica", label: "Política" },
  { id: "campanha", label: "Campanha" },
  { id: "projetos", label: "Projetos" },
];

interface ConnectionTypeFiltersProps {
  active: "todos" | ConnectionCategory;
  onChange: (value: "todos" | ConnectionCategory) => void;
}

/**
 * Agrupamento puramente visual (ver ConnectionCategory em types/domain.ts)
 * — não muda o significado dos dados, só organiza os 6 tipos de conexão
 * reais em 3 grupos fáceis de navegar no celular.
 */
export function ConnectionTypeFilters({ active, onChange }: ConnectionTypeFiltersProps) {
  return (
    <div className={styles.row} role="group" aria-label="Filtrar conexões por categoria">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={styles.chip}
          data-active={active === filter.id || undefined}
          aria-pressed={active === filter.id}
          onClick={() => onChange(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
