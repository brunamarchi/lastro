/**
 * Único lugar que sabe se os dados vindos de `repository` (src/data/repository)
 * são sintéticos. Hoje é sempre `true`, porque `repository` aponta para
 * `MockLastroRepository`. Quando um adapter de JSON estático do pipeline TSE
 * for ligado em `src/data/repository/index.ts`, este valor passa a `false`
 * e o badge "Dados de demonstração" (src/components/DemoDataBadge.tsx)
 * some automaticamente — não é um texto solto para lembrar de apagar depois.
 */
export const IS_DEMO_DATA = true;
