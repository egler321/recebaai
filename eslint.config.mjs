import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "apps/web/**",
      "packages/application/**",
      "packages/infrastructure/**",
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["packages/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["next", "next/*"],
              message: "O pacote domain nao pode depender do Next.js.",
            },
            {
              group: ["@supabase/*"],
              message: "O pacote domain nao pode depender do Supabase.",
            },
          ],
        },
      ],
      "no-restricted-globals": [
        "error",
        {
          name: "fetch",
          message: "Use casos de uso e adapters fora do domain.",
        },
      ],
    },
  }
);
