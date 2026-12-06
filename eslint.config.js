import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      "node_modules/",
      ".tools/",
      "public/",
      "resources/",
      "site-tests/built/",
      "test-results/",
      "playwright-report/",
      "visual-changes/",
    ],
  },
  js.configs.recommended,
  tseslint.configs.strict,
  { rules: { complexity: ["error", 5] } },
);
