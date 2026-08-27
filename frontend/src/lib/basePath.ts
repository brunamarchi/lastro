/**
 * `next.config.mjs` só liga `basePath: "/lastro"` no build do GitHub Pages
 * (`GITHUB_PAGES_BUILD=true`) — nesse modo, um `<img src="/data/...">` cru
 * resolveria errado (o navegador não sabe que o site vive em
 * `/lastro/data/...`). `next/link`/`next/navigation` corrigem isso sozinhos;
 * um `src` de string crua não. `NEXT_PUBLIC_BASE_PATH` é injetada pelo
 * próprio `next.config.mjs` com o mesmo valor de `basePath`, então os dois
 * nunca podem divergir por engano.
 */
export function withBasePath(assetPath: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!assetPath.startsWith("/")) {
    throw new Error(`withBasePath espera um path absoluto (começando com "/"): "${assetPath}"`);
  }
  return `${basePath}${assetPath}`;
}
