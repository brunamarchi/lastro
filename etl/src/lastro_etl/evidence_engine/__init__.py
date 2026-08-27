"""Evidence Engine: contrato de dados do Lastro.

Regra central (docs/DECISIONS.md, item 12): todo `fact` publicado precisa
de pelo menos uma `evidence` válida, ligada via `fact_evidences`. A regra é
imposta em duas camadas independentes:

- `validator.py` — checagem em Python, usada pelo ETL antes de qualquer
  escrita, e nos testes unitários (sem precisar de banco).
- a migração `0001_evidence_engine_core` — um trigger de banco que impede,
  mesmo em caso de bug no ETL, que um fact sem evidência sobreviva a um
  commit no Postgres. `audit.py` consulta esse estado para auditoria.
"""

from .errors import EvidenceValidationError
from .validator import EvidenceRef, FactEvidenceLink, validate_fact_evidence_links

__all__ = [
    "EvidenceRef",
    "EvidenceValidationError",
    "FactEvidenceLink",
    "validate_fact_evidence_links",
]
