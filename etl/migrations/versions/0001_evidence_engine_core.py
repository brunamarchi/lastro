"""Evidence Engine core: sources, evidences, facts, fact_evidences

Revision ID: 0001_evidence_engine_core
Revises:
Create Date: 2026-08-27

Implementa o contrato central do produto (docs/DECISIONS.md, item 12):
todo `fact` publicado precisa de pelo menos uma `evidence` válida, ligada
via `fact_evidences`. Um fact pode ter múltiplas evidências; quando houver
mais de uma, exatamente uma é marcada `is_primary` (imposto em Python, ver
lastro_etl.evidence_engine.validator — o banco não força unicidade de
is_primary=true para manter a migração simples).

A regra "pelo menos uma evidência" é imposta aqui por um CONSTRAINT TRIGGER
deferido: como `fact_evidences` só pode existir depois que o `fact` já tem
um id, a checagem roda no fim da transação (COMMIT), não no INSERT — isso
permite inserir fact + fact_evidences na mesma transação, em qualquer ordem.
"""

from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0001_evidence_engine_core"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto")

    op.create_table(
        "sources",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column("org", sa.Text, nullable=False),
        sa.Column("dataset_name", sa.Text, nullable=False),
        sa.Column("base_url", sa.Text, nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
    )

    op.create_table(
        "evidences",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "source_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("sources.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.Column("source_identifier", sa.Text, nullable=False),
        sa.Column("source_url", sa.Text, nullable=False),
        sa.Column("source_date", sa.Date, nullable=False),
        sa.Column(
            "collected_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
        sa.Column("document_hash", sa.Text, nullable=True),
    )
    op.create_index("ix_evidences_source_id", "evidences", ["source_id"])

    op.create_table(
        "facts",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column("subject_type", sa.Text, nullable=False),
        sa.Column("subject_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("predicate", sa.Text, nullable=False),
        sa.Column("object_value", postgresql.JSONB, nullable=False),
        sa.Column("valid_from", sa.Date, nullable=True),
        sa.Column("valid_until", sa.Date, nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
    )
    op.create_index("ix_facts_subject", "facts", ["subject_type", "subject_id"])

    op.create_table(
        "fact_evidences",
        sa.Column(
            "fact_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("facts.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "evidence_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("evidences.id", ondelete="RESTRICT"),
            primary_key=True,
        ),
        sa.Column(
            "is_primary", sa.Boolean, nullable=False, server_default=sa.text("false")
        ),
    )

    op.execute(
        """
        CREATE OR REPLACE FUNCTION enforce_fact_has_evidence() RETURNS trigger AS $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM fact_evidences WHERE fact_id = NEW.id
            ) THEN
                RAISE EXCEPTION
                    'fact % has no linked evidence (Evidence Engine contract violated)',
                    NEW.id;
            END IF;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql
        """
    )
    op.execute(
        """
        CREATE CONSTRAINT TRIGGER trg_fact_requires_evidence
        AFTER INSERT ON facts
        DEFERRABLE INITIALLY DEFERRED
        FOR EACH ROW EXECUTE FUNCTION enforce_fact_has_evidence()
        """
    )


def downgrade() -> None:
    op.execute("DROP TRIGGER IF EXISTS trg_fact_requires_evidence ON facts")
    op.execute("DROP FUNCTION IF EXISTS enforce_fact_has_evidence()")
    op.drop_table("fact_evidences")
    op.drop_index("ix_facts_subject", table_name="facts")
    op.drop_table("facts")
    op.drop_index("ix_evidences_source_id", table_name="evidences")
    op.drop_table("evidences")
    op.drop_table("sources")
