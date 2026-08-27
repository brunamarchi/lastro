"""Validação em Python do contrato de evidência, antes de tocar o banco.

Espelha o schema de `evidences` e `fact_evidences` o suficiente para validar
um fact antes de inseri-lo — não substitui o trigger de banco (migração
0001_evidence_engine_core), que é a garantia de última linha.
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date

from .errors import EvidenceValidationError


@dataclass(frozen=True)
class EvidenceRef:
    """Espelha os campos obrigatórios de uma linha de `evidences`."""

    source_id: str
    source_identifier: str
    source_url: str
    source_date: date
    document_hash: str | None = None


@dataclass(frozen=True)
class FactEvidenceLink:
    """Espelha uma linha de `fact_evidences`: uma evidência ligada a um fact."""

    evidence: EvidenceRef
    is_primary: bool = False


def validate_fact_evidence_links(links: Sequence[FactEvidenceLink]) -> None:
    """Aplica o contrato do Evidence Engine (docs/DECISIONS.md, item 12).

    Regras:
    - todo fact precisa de pelo menos uma evidência válida;
    - cada evidência precisa apontar para uma fonte identificável, com
      identificador, URL e data preenchidos;
    - quando houver mais de uma evidência, exatamente uma deve ser marcada
      como principal (`is_primary`).

    Levanta `EvidenceValidationError` na primeira violação encontrada.
    """
    if len(links) == 0:
        raise EvidenceValidationError("fact sem nenhuma evidência vinculada")

    for link in links:
        _validate_evidence(link.evidence)

    if len(links) > 1:
        primaries = [link for link in links if link.is_primary]
        if len(primaries) != 1:
            raise EvidenceValidationError(
                "fact com múltiplas evidências precisa de exatamente uma marcada "
                f"como is_primary (encontradas: {len(primaries)})"
            )


def _validate_evidence(evidence: EvidenceRef) -> None:
    if not evidence.source_id:
        raise EvidenceValidationError("evidência sem source_id (fonte não cadastrada)")
    if not evidence.source_identifier:
        raise EvidenceValidationError("evidência sem source_identifier")
    if not evidence.source_url:
        raise EvidenceValidationError("evidência sem source_url resolvível")
    if evidence.source_date is None:
        raise EvidenceValidationError("evidência sem source_date")
