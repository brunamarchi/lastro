"""Testes puros do contrato de evidência — sem banco (rodam sempre, em qualquer ambiente)."""

from __future__ import annotations

import dataclasses
from datetime import date

import pytest

from lastro_etl.evidence_engine.errors import EvidenceValidationError
from lastro_etl.evidence_engine.validator import (
    EvidenceRef,
    FactEvidenceLink,
    validate_fact_evidence_links,
)


def _evidence(source_identifier: str = "doc-1") -> EvidenceRef:
    return EvidenceRef(
        source_id="00000000-0000-0000-0000-000000000001",
        source_identifier=source_identifier,
        source_url="https://dadosabertos.camara.leg.br/exemplo",
        source_date=date(2026, 8, 1),
    )


def test_fact_with_one_valid_evidence_passes() -> None:
    validate_fact_evidence_links([FactEvidenceLink(evidence=_evidence(), is_primary=True)])


def test_fact_without_evidence_fails() -> None:
    with pytest.raises(EvidenceValidationError):
        validate_fact_evidence_links([])


def test_fact_with_multiple_valid_evidences_passes() -> None:
    links = [
        FactEvidenceLink(evidence=_evidence("doc-1"), is_primary=True),
        FactEvidenceLink(evidence=_evidence("doc-2"), is_primary=False),
    ]
    validate_fact_evidence_links(links)


def test_fact_with_multiple_evidences_and_no_primary_fails() -> None:
    links = [
        FactEvidenceLink(evidence=_evidence("doc-1"), is_primary=False),
        FactEvidenceLink(evidence=_evidence("doc-2"), is_primary=False),
    ]
    with pytest.raises(EvidenceValidationError):
        validate_fact_evidence_links(links)


def test_fact_with_multiple_primaries_fails() -> None:
    links = [
        FactEvidenceLink(evidence=_evidence("doc-1"), is_primary=True),
        FactEvidenceLink(evidence=_evidence("doc-2"), is_primary=True),
    ]
    with pytest.raises(EvidenceValidationError):
        validate_fact_evidence_links(links)


@pytest.mark.parametrize(
    "field",
    ["source_id", "source_identifier", "source_url"],
)
def test_evidence_missing_required_field_fails(field: str) -> None:
    evidence = dataclasses.replace(_evidence(), **{field: ""})
    with pytest.raises(EvidenceValidationError):
        validate_fact_evidence_links([FactEvidenceLink(evidence=evidence)])
