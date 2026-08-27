/**
 * `output: "export"` (site 100% estático, sem servidor Node) só é ligado
 * quando GITHUB_PAGES_BUILD=true — usado pelo workflow de deploy no GitHub
 * Pages (.github/workflows/deploy-pages.yml). `npm run build`/`npm run dev`
 * normais continuam sem export, preservando a possibilidade de ISR/rotas
 * dinâmicas quando o pipeline TSE existir (ver docs/architecture.md).
 *
 * `basePath`/`assetPrefix` assumem que o Pages serve o projeto em
 * https://<usuário>.github.io/lastro/ (Pages de projeto, não de usuário) —
 * ajuste REPO_NAME se o repositório for renomeado.
 */
const isGithubPagesBuild = process.env.GITHUB_PAGES_BUILD === "true";
const REPO_NAME = "lastro";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Espelha `basePath` pra código client-side que monta `src` de asset
  // como string crua (ex.: foto de candidato) — ver src/lib/basePath.ts.
  // Mesma fonte (`isGithubPagesBuild`/`REPO_NAME`) que `basePath` abaixo,
  // então os dois nunca divergem.
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubPagesBuild ? `/${REPO_NAME}` : "",
  },
  ...(isGithubPagesBuild
    ? {
        output: "export",
        basePath: `/${REPO_NAME}`,
        assetPrefix: `/${REPO_NAME}/`,
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
