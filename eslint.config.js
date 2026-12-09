import js from "@eslint/js";
import baselineJs from "eslint-plugin-baseline-js";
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
  {
    files: ["**/*.{js,ts}"],
    extends: [js.configs.recommended, tseslint.configs.strict],
    rules: { complexity: ["error", 5] },
  },
  {
    files: ["assets/js/**/*.ts"],
    plugins: { "baseline-js": baselineJs },
    rules: {
      "baseline-js/use-baseline": [
        "error",
        { available: "widely", includeWebApis: { preset: "auto" }, includeJsBuiltins: { preset: "auto" } },
      ],
    },
  },
);
