# Lastro (codename)

> "Lastro" é o nome provisório do projeto/repositório — não é a marca final do produto (ver [docs/DECISIONS.md](docs/DECISIONS.md), item 15).

Consulta pública de candidatos às Eleições Brasileiras de 2026, começando por Santa Catarina. Não recomenda, não rankeia, não pontua candidatos — mostra evidências públicas e verificáveis para que o eleitor decida.

Regras estruturais do produto:

- **Sem IA em produção.** Toda informação exibida é derivada deterministicamente dos dados.
- **Sem login, sem perfil político do usuário.** "Acompanhar" um candidato é armazenado só no dispositivo (IndexedDB) — o servidor nunca recebe essa escolha.
- **Toda afirmação política relevante precisa de evidência rastreável** — Evidence Engine, ver `etl/src/lastro_etl/evidence_engine/`.
- **Custo de infraestrutura ≤ R$20/mês**, priorizando processamento em lote, dados estáticos e free tiers.

Diagnóstico completo, arquitetura, modelo de dados, fontes e plano de fases vivem no dossiê revisado com a equipe; decisões pontuais de schema/escopo ficam registradas em [docs/DECISIONS.md](docs/DECISIONS.md) e resumidas em [docs/architecture.md](docs/architecture.md).

## Estrutura

```
lastro/
  frontend/   # PWA em Next.js + TypeScript — ainda sem telas de produto (Fase 0: só scaffold)
  etl/        # pipeline Python: migrations do Postgres, Evidence Engine e validadores
  docs/       # decisões e arquitetura
  .github/    # CI
```

## Rodando localmente

### ETL

```bash
cd etl
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cp ../.env.example ../.env   # ajuste DATABASE_URL para o seu Postgres local
export $(grep -v '^#' ../.env | xargs)
alembic upgrade head
pytest
```

Testes que dependem de um Postgres real (`tests/test_evidence_engine_db_contract.py`) são pulados automaticamente se `DATABASE_URL` não estiver configurada ou o banco não estiver acessível. No CI, um serviço Postgres efêmero (grátis, GitHub Actions) roda as migrations e esses testes sempre.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Estado atual

**Fase 0 — Foundation, congelada.** Repositório, Evidence Engine (schema + validador, com trigger de banco impedindo fact sem evidência) e CI, com 12/12 testes passando (incluindo os 4 de contrato contra Postgres real, isolados por transação — não deixam resíduo no banco). Sem vulnerabilidades conhecidas nas dependências do frontend.

A Foundation termina no Evidence Engine e na infraestrutura — ver [docs/architecture.md](docs/architecture.md#fronteira-fase-0--fase-1) para o que a Fase 1 vai introduzir (entidades de domínio eleitoral: `persons`, `candidacies`, `parties`, `offices`, `elections`). Nenhuma dessas tabelas existe ainda; a Fase 1 não foi iniciada.
