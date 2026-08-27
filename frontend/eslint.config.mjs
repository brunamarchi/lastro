import { FlatCompat } from "@eslint/eslintrc";
import js from "@eslint/js";
import tseslint from "typescript-eslint";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...compat.extends("next/core-web-vitals"),
  {
    rules: {
      // Componentes puramente apresentacionais (ícones inline) não precisam
      // de display name explícito.
      "react/display-name": "off",
    },
  },
  {
    // next-env.d.ts é gerado automaticamente pelo Next.js e não deve ser
    // editado nem lintado (ver comentário no próprio arquivo).
    ignores: [".next/**", "node_modules/**", "next-env.d.ts", "coverage/**"],
  },
);
