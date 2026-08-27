// Config mínima de propósito: Fase 0 é scaffold, sem telas de produto ainda.
// eslint-config-next entra quando houver UI real para lintar com as regras
// específicas de Next.js (ver docs/DECISIONS.md).
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(js.configs.recommended, ...tseslint.configs.recommended, {
  // next-env.d.ts é gerado automaticamente pelo Next.js e não deve ser
  // editado nem lintado (ver comentário no próprio arquivo).
  ignores: [".next/**", "node_modules/**", "next-env.d.ts"],
});
