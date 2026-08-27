"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import { ConnectionDetails } from "@/components/ConnectionDetails";
import { ConnectionGraph, type ConnectionGraphHandle } from "@/components/ConnectionGraph";
import { ConnectionNodeList } from "@/components/ConnectionNodeList";
import { ConnectionTypeFilters } from "@/components/ConnectionTypeFilters";
import { GraphControls } from "@/components/GraphControls";
import { IS_DEMO_DATA } from "@/config/dataMode";
import type { ConnectionEdge, ConnectionGraphData, ConnectionNodeType } from "@/types/domain";

import styles from "./ConnectionExplorer.module.css";

const ALL_TYPES: ConnectionNodeType[] = ["pessoa", "empresa", "partido", "frente", "orgao"];

interface ConnectionExplorerProps {
  data: ConnectionGraphData;
}

export function ConnectionExplorer({ data }: ConnectionExplorerProps) {
  const [typeFilter, setTypeFilter] = useState<"todos" | ConnectionNodeType>("todos");
  const [selectedEdge, setSelectedEdge] = useState<ConnectionEdge | null>(null);
  const [expanded, setExpanded] = useState(false);
  const graphHandle = useRef<ConnectionGraphHandle>(null);

  const visibleTypes = useMemo(
    () => new Set<string>(typeFilter === "todos" ? ALL_TYPES : [typeFilter]),
    [typeFilter],
  );

  const handleSelectNode = useCallback(
    (nodeId: string) => {
      const edge = data.edges.find((candidate) => candidate.source === nodeId || candidate.target === nodeId);
      if (edge) setSelectedEdge(edge);
    },
    [data.edges],
  );

  const otherNode = selectedEdge
    ? data.nodes.find(
        (node) => node.id === (selectedEdge.source === data.centerNodeId ? selectedEdge.target : selectedEdge.source),
      )
    : null;

  return (
    <div className={styles.wrapper} data-expanded={expanded || undefined}>
      <ConnectionTypeFilters active={typeFilter} onChange={setTypeFilter} />
      <div className={styles.layout}>
        <div className={styles.graphPane}>
          <ConnectionGraph
            data={data}
            visibleTypes={visibleTypes}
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
        <ConnectionNodeList data={data} visibleTypes={visibleTypes} onSelect={setSelectedEdge} />
      )}
    </div>
  );
}
