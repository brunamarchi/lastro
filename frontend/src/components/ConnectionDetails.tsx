"use client";

import { useEffect, useRef } from "react";

import { EvidenceCard } from "@/components/EvidenceCard";
import type { ConnectionEdge, ConnectionNode } from "@/types/domain";

import styles from "./ConnectionDetails.module.css";

const EDGE_TYPE_LABEL: Record<ConnectionEdge["type"], string> = {
  party_membership: "Filiação partidária",
  running_mate: "Composição de chapa (Presidente/Vice)",
  senate_alternate: "Suplência de Senador",
  campaign_donor: "Doação de campanha",
  campaign_supplier: "Fornecedor de campanha",
  authored_proposition: "Autoria de projeto legislativo",
};

interface ConnectionDetailsProps {
  edge: ConnectionEdge;
  otherNode: ConnectionNode;
  onClose: () => void;
}

export function ConnectionDetails({ edge, otherNode, onClose }: ConnectionDetailsProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <section className={styles.panel} aria-label={`Detalhes da conexão com ${otherNode.label}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>Detalhes da conexão</h2>
        <button type="button" className={styles.close} onClick={onClose} ref={closeButtonRef}>
          <span className="visually-hidden">Fechar</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className={styles.entity}>
        <h3 className={styles.entityName}>{otherNode.label}</h3>
        {otherNode.sublabel && <p className={styles.entitySublabel}>{otherNode.sublabel}</p>}
      </div>

      <dl className={styles.factList}>
        <div className={styles.fact}>
          <dt>Tipo de relação</dt>
          <dd>{EDGE_TYPE_LABEL[edge.type]}</dd>
        </div>
        {edge.date && (
          <div className={styles.fact}>
            <dt>Período/data</dt>
            <dd>{edge.date}</dd>
          </div>
        )}
        {typeof edge.amount === "number" && (
          <div className={styles.fact}>
            <dt>Valor</dt>
            <dd>{formatCurrency(edge.amount)}</dd>
          </div>
        )}
      </dl>

      <p className={styles.description}>{edge.description}</p>

      <div className={styles.evidenceSection}>
        <h3 className={styles.evidenceTitle}>Fontes</h3>
        <ul className={styles.evidenceList}>
          {edge.evidence.map((item, index) => (
            <EvidenceCard key={index} evidence={item} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}
