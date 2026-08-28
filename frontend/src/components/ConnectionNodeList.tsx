import { Badge } from "@/components/ui/Badge";
import type { ConnectionEdge, ConnectionGraphData, ConnectionNodeType } from "@/types/domain";

import styles from "./ConnectionNodeList.module.css";

const TYPE_LABEL: Record<ConnectionNodeType, string> = {
  candidato: "Candidato",
  partido: "Partido",
  vice: "Vice",
  suplente: "Suplente",
  doador: "Doador",
  fornecedor: "Fornecedor",
  projeto: "Projeto",
};

interface ConnectionNodeListProps {
  data: ConnectionGraphData;
  visibleEdges: ConnectionEdge[];
  onSelect: (edge: ConnectionEdge) => void;
}

/**
 * Lista textual das mesmas conexões do grafo. Além de espelhar os cartões da
 * referência visual, é o caminho 100% acessível por teclado/leitor de tela
 * para abrir os mesmos detalhes que um tap no canvas abriria — o canvas do
 * Cytoscape não é nativamente operável por teclado.
 */
export function ConnectionNodeList({ data, visibleEdges, onSelect }: ConnectionNodeListProps) {
  const centerLabel = data.nodes.find((n) => n.id === data.centerNodeId)?.label;

  const items = visibleEdges
    .map((edge) => {
      const otherId = edge.source === data.centerNodeId ? edge.target : edge.source;
      const node = data.nodes.find((candidate) => candidate.id === otherId);
      return node ? { edge, node } : null;
    })
    .filter((item): item is { edge: ConnectionEdge; node: (typeof data.nodes)[number] } => item !== null);

  if (items.length === 0) {
    return <p className={styles.empty}>Nenhuma conexão para este filtro.</p>;
  }

  return (
    <ul className={styles.list} aria-label="Lista de conexões">
      {items.map(({ edge, node }) => (
        <li key={edge.id} className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.name}>{node.label}</h3>
            <Badge tone="neutral">{TYPE_LABEL[node.type]}</Badge>
          </div>
          {node.sublabel && <p className={styles.sublabel}>{node.sublabel}</p>}
          <dl className={styles.relation}>
            <dt>Relação com {centerLabel}</dt>
            <dd>{edge.label}</dd>
          </dl>
          <button type="button" className={styles.action} onClick={() => onSelect(edge)}>
            Ver mais informações
            <span aria-hidden="true">→</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
