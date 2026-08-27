"""Auditoria de banco do contrato do Evidence Engine.

Complementa o validador Python e o trigger de banco: consulta o Postgres
diretamente para confirmar que nenhum fact escapou sem evidência. Deve
sempre retornar uma lista vazia — se não retornar, algum caminho de escrita
contornou o trigger `trg_fact_requires_evidence` (migração
0001_evidence_engine_core), o que é o pior cenário possível do produto.
"""

from __future__ import annotations

from sqlalchemy import text
from sqlalchemy.orm import Session


def find_facts_without_evidence(session: Session) -> list[str]:
    rows = session.execute(
        text(
            """
            SELECT f.id
            FROM facts f
            LEFT JOIN fact_evidences fe ON fe.fact_id = f.id
            WHERE fe.fact_id IS NULL
            """
        )
    ).all()
    return [str(row[0]) for row in rows]
