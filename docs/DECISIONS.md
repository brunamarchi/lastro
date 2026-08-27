# Decisões de produto e arquitetura

Registro incremental de decisões que afetam schema, escopo ou comportamento observável do produto. Decisões que tocam em significado político seguem a regra do projeto: documentar a questão antes de decidir, e registrar aqui quem decidiu e quando.

## 2026-08-27 — Revisão do diagnóstico e da arquitetura

Direção geral **aprovada sem alterações**: arquitetura static-first, Postgres como banco de trabalho do pipeline, exportação em JSON estático, CDN, GitHub Actions, Evidence Engine no pipeline/CI, IndexedDB local para "Acompanhar", Cytoscape.js, mapa inicialmente em SVG por UF, estratégia conservadora de entity resolution, `connections` derivada de `facts`, ausência de analytics comportamental na V1.

Decisões pontuais incorporadas ao schema e ao plano de fases:

1. **Escopo temporal.** V1 focada nas Eleições 2026. Acompanhamento de mandato e "promessa × realização" ficam fora. Resultado oficial (eleito/não eleito) pode ser exibido futuramente, sem transformar a V1 em plataforma de acompanhamento de mandato.
2. **"Outros estados relevantes" removido de Projetos.** Projetos legislativos não são classificados geograficamente dessa forma. Geografia pertence só às conexões (pessoas, empresas, órgãos, candidaturas, outras entidades com localização documentalmente verificável).
3. **Modelo geográfico em camadas.** `country → state → municipality`, com localização sempre lastreada em evidência — mesmo o mapa V1 renderizando só as 27 UFs em SVG. Sem dependência estrutural de "localização = UF".
4. **Comparação sempre iniciada pelo usuário.** Nunca seleção automática de "principais concorrentes"; nunca ranking.
5. **Entity resolution — princípio formal.** Quando existir dúvida sobre identidade, não publicar a associação é preferível a publicar uma associação potencialmente incorreta. Nome semelhante isoladamente nunca é evidência suficiente.
6. **Curadoria de votações temáticas obrigatoriamente humana.** Cada curadoria carrega `curated_by`, `reviewed_by` (quando aplicável), `curated_at`, `methodology_version`. Deve existir, no futuro, uma página pública "Como classificamos esta votação?". IA/ETL nunca determina sozinho o significado político de SIM/NÃO.
7. **Sem ranking editorial de temas.** Categorias em ordem alfabética na interface; dentro de cada categoria, votações mais recentes primeiro. Uma seleção inicial de votações pode ser manual/curada, mas a interface deixa claro que ela não representa necessariamente todas as votações do mandato.
8. **Bancadas — só Frentes Parlamentares oficiais na V1.** Classificações externas ("bancada da bala", "evangélica", "ruralista" etc.) não entram na experiência do produto no MVP. A estrutura (`external_classifications`) pode existir no schema para evolução futura, sem uso na UI.
9. **Doadores sem corte subjetivo por valor.** Todos os registros adequados à publicação ficam disponíveis. Na visualização resumida, mostrar os 5 maiores por valor total declarado, com CTA "Ver todos". Ordenação padrão: maior valor total → menor, explicitada na interface.
10. **Ordenação padrão de candidatos: alfabética por nome de urna.** Permitir futuramente nome/número/partido como alternativas. Nunca ordenar por popularidade, mais acessado, mais acompanhado, relevância ou chance eleitoral.
11. **Situação da candidatura sempre no termo oficial da Justiça Eleitoral.** Explicações derivadas e revisadas a partir da terminologia oficial do TSE — nunca substituir um estado processual específico por julgamentos como "irregular".
12. **Evidence Engine: um `fact` pode ter múltiplas evidências.** Nova tabela de junção `fact_evidences` (`fact_id`, `evidence_id`, `is_primary`) substitui a FK direta `facts.evidence_id`. Regra: todo fact publicado precisa de ao menos uma evidência válida — imposta também por trigger de banco (ver `etl/migrations/versions/0001_evidence_engine_core.py`).
13. **Princípio formalizado: o grafo não tem verdade própria.** É visualização derivada do Evidence Engine — `SOURCE → EVIDENCE → FACT → CONNECTION → GRAPH/MAP/UI`. Nenhuma relação é duplicada manualmente em outra fonte de verdade.
14. **Privacidade: arquitetura aprovada como desenhada.** A ausência de requisição de rede no ato de "Acompanhar" passa a ser, sempre que viável, um teste automatizado — não só uma garantia de code review.
15. **"Lastro" é codename** de projeto/repositório por enquanto — não assumir como marca final.

## 2026-08-27 — Fechamento técnico da Fase 0 (Foundation)

Ajustes finais antes do primeiro commit, sem alterar comportamento funcional do Evidence Engine nem tocar em schema:

- **Isolamento dos testes de banco.** Os 4 testes de contrato contra Postgres real agora rodam dentro de uma transação externa nunca commitada de verdade (sessão SQLAlchemy em `join_transaction_mode="create_savepoint"`), sem deixar resíduo no banco entre execuções. Para continuar testando o trigger de constraint deferido (que só avalia no fim da transação, não em savepoint), o teste força a checagem com `SET CONSTRAINTS ALL IMMEDIATE` em vez de depender de um commit real — mesmo efeito, sem sair da transação de teste. Validado rodando a suíte duas vezes seguidas com contagem de linhas zerada em ambas.
- **Vulnerabilidade do PostCSS corrigida sem upgrade major.** `next@15.5.24` fixa `postcss` em `8.4.31` (4 advisories, GHSA-qx2v-qp2m-jg93, GHSA-6g55-p6wh-862q, GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849 — todas de build-time, sem exposição em runtime já que só processamos CSS autoral nosso). Corrigido via `overrides` no `package.json` do frontend, fixando `postcss` em `8.5.26` (fix upstream, sem alterar a versão do Next, sem breaking change). `npm audit` confirma 0 vulnerabilidades após a mudança.
- **Vulnerabilidade do pytest identificada e deixada para decisão posterior.** `pip-audit` aponta `PYSEC-2026-1845` em `pytest==8.4.2` (nomes previsíveis de diretório temporário em `/tmp/pytest-of-{user}` — exploração exige outro usuário local não confiável na mesma máquina). Risco real baixo aqui (dependência só de teste, nunca roda em produção; CI é single-tenant efêmero; dev local é máquina de usuário único). O fix só existe no pytest 9.x — não há patch dentro da linha 8.x. Seguindo o mesmo critério do PostCSS, não fizemos upgrade major sem avaliar compatibilidade; fica documentado como pendência não bloqueante.
- **Fronteira Fase 0 → Fase 1 documentada** em [architecture.md](./architecture.md#fronteira-fase-0--fase-1): a Foundation termina no Evidence Engine e na infraestrutura; nenhuma entidade de domínio eleitoral (`persons`, `candidacies`, `parties`, `offices`, `elections`) existe no schema ainda.
- **Trabalho de outro agente sobre a Fase 1/TSE não foi incorporado.** Nenhuma sugestão dele (HMAC, `Person`, `Candidacy`, adapter TSE) foi implementada nesta sessão — fica para revisão e decisão explícita depois que a Foundation for aprovada.

### Questões editoriais ainda em aberto

- Quem assume a autoria/curadoria das votações temáticas (item 6 acima) — você, um comitê, um parceiro jornalístico — ainda não foi definido. Bloqueia a publicação de conteúdo da Fase 6, não a Fase 0.
- A redação final de cada verbete do glossário de "situação da candidatura" (item 11) ainda não existe — a regra de redação está definida, o texto precisa de revisão editorial antes de publicar.
