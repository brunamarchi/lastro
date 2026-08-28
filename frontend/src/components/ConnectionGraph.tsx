"use client";

import cytoscape, { type Core, type ElementDefinition, type EventObject } from "cytoscape";
import { useEffect, useImperativeHandle, useRef } from "react";

import type { ConnectionEdge, ConnectionGraphData, ConnectionNodeType } from "@/types/domain";

import styles from "./ConnectionGraph.module.css";

/** Acima disso, rótulos de texto no canvas somem (ver comentário no useEffect de layout). */
export const DENSE_GRAPH_THRESHOLD = 25;

const NODE_COLORS: Record<ConnectionNodeType, string> = {
  candidato: "#3D7EA6",
  partido: "#B5495B",
  vice: "#5B7DA6",
  suplente: "#5B7DA6",
  doador: "#2E7D5B",
  fornecedor: "#8A4B2E",
  projeto: "#6B4E9E",
};

const NODE_SHAPES: Record<ConnectionNodeType, string> = {
  candidato: "ellipse",
  partido: "diamond",
  vice: "ellipse",
  suplente: "ellipse",
  doador: "round-rectangle",
  fornecedor: "round-rectangle",
  projeto: "hexagon",
};

export interface ConnectionGraphHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  center: () => void;
}

interface ConnectionGraphProps {
  data: ConnectionGraphData;
  visibleEdges: ConnectionEdge[];
  selectedId: string | null;
  onSelectNode: (nodeId: string) => void;
  onSelectEdge: (edge: ConnectionEdge) => void;
  handleRef?: React.Ref<ConnectionGraphHandle>;
}

/**
 * Grafo de conexões renderizado com Cytoscape.js. Pan/zoom vêm de graça do
 * Cytoscape; tap em node/edge dispara os callbacks que a tela usa para abrir
 * o painel/bottom sheet de detalhes.
 */
export function ConnectionGraph({
  data,
  visibleEdges,
  selectedId,
  onSelectNode,
  onSelectEdge,
  handleRef,
}: ConnectionGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const onSelectNodeRef = useRef(onSelectNode);
  const onSelectEdgeRef = useRef(onSelectEdge);
  onSelectNodeRef.current = onSelectNode;
  onSelectEdgeRef.current = onSelectEdge;

  useEffect(() => {
    if (!containerRef.current) return;

    const cy = cytoscape({
      container: containerRef.current,
      minZoom: 0.4,
      maxZoom: 2.5,
      wheelSensitivity: 0.2,
      style: [
        {
          selector: "node",
          style: {
            "background-color": "data(color)",
            shape: "data(shape)" as never,
            label: "data(label)",
            "font-size": 10,
            "text-wrap": "wrap",
            "text-max-width": "70px",
            "text-valign": "bottom",
            "text-margin-y": 6,
            color: "#211f1b",
            width: "data(size)",
            height: "data(size)",
            "border-width": 0,
          },
        },
        {
          selector: "node[isCenter]",
          style: {
            "border-width": 3,
            "border-color": "#211f1b",
          },
        },
        {
          selector: "node:selected",
          style: {
            "border-width": 3,
            "border-color": "#1355d6",
          },
        },
        {
          selector: "edge",
          style: {
            width: 2,
            "line-color": "data(color)",
            "target-arrow-color": "data(color)",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            "line-style": "data(lineStyle)" as never,
            label: "data(label)",
            "font-size": 8,
            color: "#66625a",
            "text-background-color": "#f7f5f0",
            "text-background-opacity": 1,
            "text-background-padding": "2px",
          },
        },
        {
          selector: "edge:selected",
          style: {
            width: 3.5,
            "line-color": "#1355d6",
            "target-arrow-color": "#1355d6",
          },
        },
      ],
      elements: [],
    });

    cy.on("tap", "node", (event: EventObject) => {
      onSelectNodeRef.current(event.target.id());
    });
    cy.on("tap", "edge", (event: EventObject) => {
      onSelectEdgeRef.current(event.target.data("edge"));
    });

    cyRef.current = cy;
    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, []);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    const visibleNodeIds = new Set<string>([data.centerNodeId]);
    for (const edge of visibleEdges) {
      visibleNodeIds.add(edge.source);
      visibleNodeIds.add(edge.target);
    }
    const visibleNodes = data.nodes.filter((node) => visibleNodeIds.has(node.id));
    const isFinancial = (type: ConnectionEdge["type"]) =>
      type === "campaign_donor" || type === "campaign_supplier";
    // Grafos muito densos (candidato com dezenas de conexões simultâneas)
    // ficam ilegíveis com todo texto no canvas — acima do limiar, some só o
    // RÓTULO (nunca a interação): nó/edge continuam tocáveis, a lista
    // acessível abaixo do grafo (ConnectionNodeList) continua mostrando
    // tudo por extenso. Ver docs — "não precisa mostrar todas as centenas
    // de relações simultaneamente", só precisa continuar explorável.
    const isDense = visibleEdges.length > DENSE_GRAPH_THRESHOLD;

    const elements: ElementDefinition[] = [
      ...visibleNodes.map((node) => ({
        data: {
          id: node.id,
          label: isDense && node.id !== data.centerNodeId ? "" : node.label,
          color: NODE_COLORS[node.type],
          shape: NODE_SHAPES[node.type],
          size: node.id === data.centerNodeId ? 56 : 40,
          isCenter: node.id === data.centerNodeId ? true : undefined,
        },
      })),
      ...visibleEdges.map((edge) => ({
        data: {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: isDense ? "" : edge.label,
          color: isFinancial(edge.type) ? "#d99a1f" : "#a9a59c",
          lineStyle: isFinancial(edge.type) ? "solid" : "dashed",
          edge,
        },
      })),
    ];

    cy.elements().remove();
    cy.add(elements);
    cy.layout({
      name: "concentric",
      concentric: (node) => (node.id() === data.centerNodeId ? 2 : 1),
      levelWidth: () => 1,
      minNodeSpacing: 60,
      animate: false,
    }).run();
    cy.fit(undefined, 32);
  }, [data, visibleEdges]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.elements().unselect();
    if (selectedId) {
      cy.getElementById(selectedId).select();
    }
  }, [selectedId]);

  useImperativeHandle(
    handleRef,
    () => ({
      zoomIn: () => {
        const cy = cyRef.current;
        if (cy) cy.zoom({ level: cy.zoom() * 1.3, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      },
      zoomOut: () => {
        const cy = cyRef.current;
        if (cy) cy.zoom({ level: cy.zoom() / 1.3, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      },
      center: () => {
        const cy = cyRef.current;
        if (cy) cy.fit(undefined, 32);
      },
    }),
    [],
  );

  return <div ref={containerRef} className={styles.canvas} role="img" aria-label="Grafo de conexões" />;
}
