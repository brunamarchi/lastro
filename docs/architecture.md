# Arquitetura — visão rápida

Resumo de navegação. A referência completa (diagnóstico, arquitetura detalhada, modelo de dados, fontes, Evidence Engine, plano de fases, estimativas de custo) vive no dossiê revisado com a equipe; decisões pontuais em [DECISIONS.md](./DECISIONS.md).

## Princípio central

```
SOURCE → EVIDENCE → FACT → CONNECTION → GRAPH / MAP / UI
```

Nenhuma afirmação política relevante existe no produto sem evidência rastreável. O grafo, o mapa e a comparação são visualizações derivadas de `facts` — nunca fontes de verdade próprias. Ver [DECISIONS.md](./DECISIONS.md), item 13.

## Fluxo de dados

```
Fontes oficiais (TSE, Câmara, Senado)
  -> ETL em lote (Python, GitHub Actions cron)
  -> Evidence Engine (validação: sem evidência -> sem publicação)
  -> Postgres (banco de trabalho do pipeline — nunca exposto ao vivo)
  -> Export estático (JSON por candidato/cargo/eleição -> CDN)
  -> PWA (Next.js, SSG/ISR, sem chamada de rede por pageview)
  -> Dispositivo do usuário (IndexedDB — "Acompanhando" nunca sai daqui)
```

## Por que não há backend tradicional

Tudo que muda com a cadência do ETL vira arquivo estático. A única necessidade de dado "mais fresco que o próximo build" — o diff de novidades para "Acompanhando" — também é resolvida como feed estático incremental, cruzado inteiramente no dispositivo. Isso mantém o custo de infraestrutura perto de zero e elimina qualquer necessidade de o servidor saber o que um usuário específico está lendo.

## Evidence Engine, em uma frase

Um `fact` só é publicado se tiver pelo menos uma `evidence` válida ligada via `fact_evidences`, apontando para uma `source` cadastrada. A regra é imposta em duas camadas: um validador Python (`etl/src/lastro_etl/evidence_engine/validator.py`), usado antes de qualquer escrita, e um trigger de banco (migração `0001_evidence_engine_core`) que impede — mesmo em caso de bug no ETL — que um `fact` sem evidência sobreviva a um commit no Postgres.

## Modelo geográfico

`country → state → municipality`, com qualquer afirmação de localização expressa como `fact` (nunca uma tabela genérica de "localização de entidade"). O mapa V1 só usa a camada `state` (27 UFs, em SVG), mas o modelo já suporta descer para `municipality` sem migração estrutural.

## Estrutura do repositório

```
lastro/
  frontend/   # Next.js (PWA) — consome os JSONs exportados pelo ETL
  etl/        # Python — pipeline, Evidence Engine, migrations (Postgres)
  docs/       # este diretório
  .github/    # CI (GitHub Actions)
```

## Fronteira Fase 0 → Fase 1

**A Foundation (Fase 0) termina no Evidence Engine e na infraestrutura — não inclui nenhuma entidade de domínio eleitoral.** O que existe hoje no schema é só a camada que qualquer dado futuro vai atravessar: `sources`, `evidences`, `facts`, `fact_evidences` (Evidence Engine) e `countries`/`states`/`municipalities` (geografia de referência). Nenhuma tabela de candidato, pessoa, partido, cargo ou eleição foi criada — isso é escopo da Fase 1, ainda não iniciada.

A Fase 1 introduz as entidades de domínio eleitoral que passam a ser o `subject_type`/`subject_id` dos `facts` já modelados, entre elas:

- `persons` (identidade civil resolvida entre fontes — ver estratégia de identidade no dossiê e [DECISIONS.md](./DECISIONS.md) item 5);
- `candidacies`;
- `parties`;
- `offices`;
- `elections`;
- entidades de referência para coligações/coalitions quando necessárias.

Nenhuma dessas tabelas, nem a migration correspondente, existe neste repositório ainda. Esta seção é só o registro da fronteira — a modelagem detalhada (chaves, FKs, estratégia de entity resolution aplicada a `persons`) é trabalho da Fase 1 e será revisada antes de virar migration.

O princípio abaixo, já registrado acima, vale igualmente para o que a Fase 1 vai adicionar: nenhuma entidade de domínio substitui a camada de evidência — toda afirmação sobre uma pessoa, candidatura ou eleição continua expressa como `fact`, nunca como coluna solta sem evidência.

```
SOURCE → EVIDENCE → FACT → CONNECTION → GRAPH / MAP / UI
```

O grafo não é fonte de verdade — é visualização derivada do Evidence Engine (ver [DECISIONS.md](./DECISIONS.md), item 13).
