/**
 * Mesma transformação usada pelo pipeline TSE ao gerar `officeSlug` nos
 * JSONs exportados (`lastro_etl.export.static_export._slugify`) — utilitário
 * de string genérico, não lógica de negócio do ETL. Reimplementado aqui (em
 * vez de importado) porque o frontend não roda Python; testado para
 * continuar batendo com a saída real do pipeline.
 */

// U+0300-U+036F: bloco Unicode "Combining Diacritical Marks" — o que sobra
// de um caractere acentuado depois de normalize("NFKD") separar a letra
// base da marca (ex.: "e" + U+0301, a marca de acento agudo de "é").
const COMBINING_DIACRITICS = /[̀-ͯ]/g;

export function slugify(value: string): string {
  const withoutDiacritics = value.normalize("NFKD").replace(COMBINING_DIACRITICS, "");
  return withoutDiacritics
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}
