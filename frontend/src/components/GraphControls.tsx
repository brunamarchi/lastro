import styles from "./GraphControls.module.css";

interface GraphControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCenter: () => void;
  onExpand?: () => void;
  expanded?: boolean;
}

export function GraphControls({ onZoomIn, onZoomOut, onCenter, onExpand, expanded }: GraphControlsProps) {
  return (
    <div className={styles.controls}>
      {onExpand && (
        <button type="button" className={styles.button} onClick={onExpand}>
          {expanded ? "Recolher" : "Expandir"}
        </button>
      )}
      <button type="button" className={styles.iconButton} onClick={onZoomIn} aria-label="Aumentar zoom">
        +
      </button>
      <button type="button" className={styles.iconButton} onClick={onZoomOut} aria-label="Diminuir zoom">
        −
      </button>
      <button type="button" className={styles.iconButton} onClick={onCenter} aria-label="Centralizar grafo">
        <CenterIcon />
      </button>
    </div>
  );
}

function CenterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 10l4 4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
