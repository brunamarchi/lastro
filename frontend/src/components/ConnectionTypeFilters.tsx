import type { ConnectionNodeType } from "@/types/domain";

import styles from "./ConnectionTypeFilters.module.css";

const FILTERS: { id: "todos" | ConnectionNodeType; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "pessoa", label: "Pessoas" },
  { id: "empresa", label: "Empresas" },
  { id: "partido", label: "Partidos" },
  { id: "frente", label: "Frentes" },
  { id: "orgao", label: "Órgãos" },
];

interface ConnectionTypeFiltersProps {
  active: "todos" | ConnectionNodeType;
  onChange: (value: "todos" | ConnectionNodeType) => void;
}

export function ConnectionTypeFilters({ active, onChange }: ConnectionTypeFiltersProps) {
  return (
    <div className={styles.row} role="group" aria-label="Filtrar tipos de conexão">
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
