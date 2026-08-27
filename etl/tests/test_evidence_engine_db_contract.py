"""Testes de contrato contra um Postgres real.

Exercitam exatamente os 4 critérios de aceite da Fase 0:
1. fact com evidence válida -> passa.
2. fact sem nenhuma evidence -> falha.
3. fact com múltiplas evidences válidas -> passa.
4. fact_evidences referenciando evidence inexistente (órfã) -> falha.

Pulados automaticamente se DATABASE_URL não estiver configurada ou o banco
não estiver acessível — no CI, um serviço Postgres efêmero garante que
sempre rodem de verdade.

Isolamento: cada teste roda dentro de uma transação externa que nunca é
commitada de verdade — a sessão é ligada a essa transação em modo
"create_savepoint" (padrão recomendado pelo SQLAlchemy para suítes de
teste), então `session.commit()` dentro do teste vira RELEASE SAVEPOINT,
não um COMMIT real. Isso garante zero resíduo no banco entre execuções.

Isso por si só não seria suficiente para testar o trigger de constraint
deferido (`trg_fact_requires_evidence`), que só é verificado no fim da
*transação* — não em RELEASE SAVEPOINT. Por isso, em vez de confiar no
commit para disparar a checagem, usamos `SET CONSTRAINTS ALL IMMEDIATE`,
que força o Postgres a avaliar o trigger deferido imediatamente, com o
mesmo efeito de um commit real, sem precisar sair da transação de teste.
"""

from __future__ import annotations

import os
import uuid
from collections.abc import Iterator
from datetime import date

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.exc import DBAPIError, OperationalError
from sqlalchemy.orm import Session

from lastro_etl.evidence_engine.audit import find_facts_without_evidence

pytestmark = pytest.mark.skipif(
    not os.environ.get("DATABASE_URL"),
    reason="DATABASE_URL não configurada — requer um Postgres real com as migrations aplicadas",
)


@pytest.fixture()
def db_session() -> Iterator[Session]:
    engine = create_engine(os.environ["DATABASE_URL"], future=True)
    try:
        connection = engine.connect()
    except OperationalError as exc:
        pytest.skip(f"Postgres indisponível: {exc}")

    outer_transaction = connection.begin()
    session = Session(bind=connection, join_transaction_mode="create_savepoint")
    try:
        yield session
    finally:
        session.close()
        # Nunca commitamos de verdade: descarta tudo que o teste escreveu,
        # mesmo que o teste tenha chamado session.commit() (isso só libera
        # o savepoint interno — a transação externa segue aberta até aqui).
        outer_transaction.rollback()
        connection.close()
        engine.dispose()


def _force_deferred_checks(session: Session) -> None:
    """Avalia agora os constraints/triggers deferidos da transação atual.

    Equivalente, para fins de teste, a um COMMIT real — sem precisar sair
    da transação externa que garante isolamento (ver docstring do módulo).
    """
    session.execute(text("SET CONSTRAINTS ALL IMMEDIATE"))


def _insert_source(session: Session) -> str:
    return session.execute(
        text(
            "INSERT INTO sources (org, dataset_name, base_url) "
            "VALUES ('teste', 'evidence_engine_contract', 'https://exemplo.gov.br') "
            "RETURNING id"
        )
    ).scalar_one()


def _insert_evidence(session: Session, source_id: str, identifier: str) -> str:
    return session.execute(
        text(
            "INSERT INTO evidences (source_id, source_identifier, source_url, source_date) "
            "VALUES (:source_id, :identifier, :url, :d) RETURNING id"
        ),
        {
            "source_id": source_id,
            "identifier": identifier,
            "url": f"https://exemplo.gov.br/{identifier}",
            "d": date(2026, 8, 1),
        },
    ).scalar_one()


def _insert_bare_fact(session: Session) -> str:
    return session.execute(
        text(
            "INSERT INTO facts (subject_type, subject_id, predicate, object_value) "
            "VALUES ('test_subject', :sid, 'test_predicate', '{}'::jsonb) RETURNING id"
        ),
        {"sid": str(uuid.uuid4())},
    ).scalar_one()


def _link(session: Session, fact_id: str, evidence_id: str, is_primary: bool) -> None:
    session.execute(
        text(
            "INSERT INTO fact_evidences (fact_id, evidence_id, is_primary) "
            "VALUES (:fact_id, :evidence_id, :is_primary)"
        ),
        {"fact_id": fact_id, "evidence_id": evidence_id, "is_primary": is_primary},
    )


def test_fact_with_one_valid_evidence_passes(db_session: Session) -> None:
    source_id = _insert_source(db_session)
    evidence_id = _insert_evidence(db_session, source_id, "doc-1")
    fact_id = _insert_bare_fact(db_session)
    _link(db_session, fact_id, evidence_id, is_primary=True)

    _force_deferred_checks(db_session)  # não levanta -> contrato satisfeito
    db_session.commit()

    assert fact_id not in find_facts_without_evidence(db_session)


def test_fact_without_evidence_fails_at_commit(db_session: Session) -> None:
    _insert_bare_fact(db_session)

    with pytest.raises(DBAPIError, match="has no linked evidence"):
        _force_deferred_checks(db_session)


def test_fact_with_multiple_valid_evidences_passes(db_session: Session) -> None:
    source_id = _insert_source(db_session)
    evidence_1 = _insert_evidence(db_session, source_id, "doc-1")
    evidence_2 = _insert_evidence(db_session, source_id, "doc-2")
    fact_id = _insert_bare_fact(db_session)
    _link(db_session, fact_id, evidence_1, is_primary=True)
    _link(db_session, fact_id, evidence_2, is_primary=False)

    _force_deferred_checks(db_session)
    db_session.commit()

    assert fact_id not in find_facts_without_evidence(db_session)


def test_fact_evidences_referencing_orphan_evidence_fails(db_session: Session) -> None:
    fact_id = _insert_bare_fact(db_session)

    with pytest.raises(DBAPIError):
        _link(db_session, fact_id, str(uuid.uuid4()), is_primary=True)
        db_session.flush()
