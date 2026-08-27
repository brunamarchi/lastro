/**
 * Único lugar que sabe se os dados vindos de `repository` (src/data/repository)
 * são sintéticos. `repository` agora aponta para `StaticTseRepository`
 * (dado real do pipeline TSE, ver src/data/repository/index.ts), então
 * isto é `false` — o badge "Dados de demonstração"
 * (src/components/DemoDataBadge.tsx) some automaticamente. Não é um texto
 * solto pra lembrar de apagar depois: seções que ainda não têm fonte real
 * (votações, projetos, doações, conexões) continuam avisando "dados ainda
 * não disponíveis" independentemente deste valor (via
 * src/components/PlaceholderScreen.tsx, reaproveitado nessas páginas).
 */
export const IS_DEMO_DATA = false;
