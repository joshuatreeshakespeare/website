export default {
  extends: ["stylelint-config-standard"],
  plugins: [
    "./harness/no-upper-bound-width-query.ts",
    "./harness/one-width-breakpoint.ts",
    "stylelint-plugin-use-baseline",
  ],
  rules: {
    "jtsc/no-upper-bound-width-query": true,
    "jtsc/one-width-breakpoint": true,
    "plugin/use-baseline": [true, { available: "widely" }],
  },
  ignoreFiles: ["public/**", "resources/**", "site-tests/built/**", "visual-changes/**"],
};
