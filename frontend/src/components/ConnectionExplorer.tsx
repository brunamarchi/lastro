"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import { ConnectionDetails } from "@/components/ConnectionDetails";
import { ConnectionGraph, DENSE_GRAPH_THRESHOLD, type ConnectionGraphHandle } from "@/components/ConnectionGraph";
import { ConnectionNodeList } from "@/components/ConnectionNodeList";
import { ConnectionTypeFilters } from "@/components/ConnectionTypeFilters";
import { GraphControls } from "@/components/GraphControls";
import { IS_DEMO_DATA } from "@/config/dataMode";
import type { ConnectionCategory, ConnectionEdge, ConnectionGraphData } from "@/types/domain";

import styles from "./ConnectionExplorer.module.css";

const ALL_CATEGORIES: ConnectionCategory[] = ["politica", "campanha", "projetos"];

interface ConnectionExplorerProps {
  data: ConnectionGraphData;
}

export function ConnectionExplorer({ data }: ConnectionExplorerProps) {
  const [categoryFilter, setCategoryFilter] = useState<"todos" | ConnectionCategory>("todos");
  const [selectedEdge, setSelectedEdge] = useState<ConnectionEdge | null>(null);
  const [expanded, setExpanded] = useState(false);
  const graphHandle = useRef<ConnectionGraphHandle>(null);

  const visibleCategories = useMemo(
    () => new Set<ConnectionCategory>(categoryFilter === "todos" ? ALL_CATEGORIES : [categoryFilter]),
    [categoryFilter],
  );

  const visibleEdges = useMemo(
    () => data.edges.filter((edge) => visibleCategories.has(edge.category)),
    [data.edges, visibleCategories],
  );

  const handleSelectNode = useCallback(
    (nodeId: string) => {
      const edge = visibleEdges.find((candidate) => candidate.source === nodeId || candidate.target === nodeId);
      if (edge) setSelectedEdge(edge);
    },
    [visibleEdges],
  );

  const otherNode = selectedEdge
    ? data.nodes.find(
        (node) => node.id === (selectedEdge.source === data.centerNodeId ? selectedEdge.target : selectedEdge.source),
      )
    : null;

  if (data.edges.length === 0) {
    return (
      <p className={styles.empty}>
        Nenhuma conexão derivada foi encontrada para este candidato nos dados publicados até agora
        (filiação partidária, chapa, doações, fornecedores ou autoria de projetos). Isso reflete o
        que o backend conseguiu associar com evidência — não significa que o candidato não tenha
        vínculos.
      </p>
    );
  }

  return (
    <div className={styles.wrapper} data-expanded={expanded || undefined}>
      <ConnectionTypeFilters active={categoryFilter} onChange={setCategoryFilter} />
      {categoryFilter === "todos" && visibleEdges.length > DENSE_GRAPH_THRESHOLD && (
        <p className={styles.densityHint}>
          {visibleEdges.length} conexões neste candidato — use os filtros acima (Política, Campanha,
          Projetos) para ver o grafo com mais clareza, ou role até a lista abaixo.
        </p>
      )}
      <div className={styles.layout}>
        <div className={styles.graphPane}>
          <ConnectionGraph
            data={data}
            visibleEdges={visibleEdges}
            selectedId={selectedEdge?.id ?? null}
            onSelectNode={handleSelectNode}
            onSelectEdge={setSelectedEdge}
            handleRef={graphHandle}
          />
          <GraphControls
            onZoomIn={() => graphHandle.current?.zoomIn()}
            onZoomOut={() => graphHandle.current?.zoomOut()}
            onCenter={() => graphHandle.current?.center()}
            onExpand={() => setExpanded((value) => !value)}
            expanded={expanded}
          />
          {IS_DEMO_DATA && (
            <p className={styles.demoNotice}>
              Grafo e evidências de demonstração — nenhum vínculo aqui é real.
            </p>
          )}
        </div>

        {selectedEdge && otherNode && (
          <ConnectionDetails edge={selectedEdge} otherNode={otherNode} onClose={() => setSelectedEdge(null)} />
        )}
      </div>

      {!expanded && (
        <ConnectionNodeList data={data} visibleEdges={visibleEdges} onSelect={setSelectedEdge} />
      )}
    </div>
  );
}
