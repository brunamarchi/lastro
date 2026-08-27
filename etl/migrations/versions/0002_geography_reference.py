"""Geography reference: countries, states, municipalities (+ seed Brasil/UFs)

Revision ID: 0002_geography_reference
Revises: 0001_evidence_engine_core
Create Date: 2026-08-27

Modelo geográfico em camadas (docs/DECISIONS.md, item 3): country -> state
-> municipality. Nenhuma tabela genérica de "localização de entidade" —
uma afirmação de localização (pessoa, empresa, órgão, candidatura) é sempre
um `fact` (ex.: predicado `located_in`) apontando para um `state` ou
`municipality`, sustentado por evidência.

Seed: Brasil + 27 UFs. É referência geográfica estável e pública, não é
dado de candidato/TSE — por isso semeada já na Fase 0. `municipalities`
fica vazia até ser necessária.
"""

from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0002_geography_reference"
down_revision: Union[str, None] = "0001_evidence_engine_core"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

_BRAZIL_STATES = [
    ("AC", "Acre"),
    ("AL", "Alagoas"),
    ("AP", "Amapá"),
    ("AM", "Amazonas"),
    ("BA", "Bahia"),
    ("CE", "Ceará"),
    ("DF", "Distrito Federal"),
    ("ES", "Espírito Santo"),
    ("GO", "Goiás"),
    ("MA", "Maranhão"),
    ("MT", "Mato Grosso"),
    ("MS", "Mato Grosso do Sul"),
    ("MG", "Minas Gerais"),
    ("PA", "Pará"),
    ("PB", "Paraíba"),
    ("PR", "Paraná"),
    ("PE", "Pernambuco"),
    ("PI", "Piauí"),
    ("RJ", "Rio de Janeiro"),
    ("RN", "Rio Grande do Norte"),
    ("RS", "Rio Grande do Sul"),
    ("RO", "Rondônia"),
    ("RR", "Roraima"),
    ("SC", "Santa Catarina"),
    ("SP", "São Paulo"),
    ("SE", "Sergipe"),
    ("TO", "Tocantins"),
]


def upgrade() -> None:
    op.create_table(
        "countries",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column("iso_code", sa.Text, nullable=False, unique=True),
        sa.Column("name", sa.Text, nullable=False),
    )

    op.create_table(
        "states",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "country_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("countries.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.Column("uf", sa.Text, nullable=False),
        sa.Column("name", sa.Text, nullable=False),
        sa.UniqueConstraint("country_id", "uf", name="uq_states_country_uf"),
    )

    op.create_table(
        "municipalities",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "state_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("states.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.Column("ibge_code", sa.Text, nullable=False, unique=True),
        sa.Column("name", sa.Text, nullable=False),
    )
    op.create_index("ix_municipalities_state_id", "municipalities", ["state_id"])

    conn = op.get_bind()
    brazil_id = conn.execute(
        sa.text("INSERT INTO countries (iso_code, name) VALUES ('BR', 'Brasil') RETURNING id")
    ).scalar_one()

    for uf, name in _BRAZIL_STATES:
        conn.execute(
            sa.text(
                "INSERT INTO states (country_id, uf, name) VALUES (:country_id, :uf, :name)"
            ),
            {"country_id": brazil_id, "uf": uf, "name": name},
        )


def downgrade() -> None:
    op.drop_index("ix_municipalities_state_id", table_name="municipalities")
    op.drop_table("municipalities")
    op.drop_table("states")
    op.drop_table("countries")
