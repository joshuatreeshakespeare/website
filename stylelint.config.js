export default {
  extends: ["stylelint-config-standard"],
  plugins: ["./harness/no-upper-bound-width-query.ts"],
  rules: { "jtsc/no-upper-bound-width-query": true },
  ignoreFiles: ["public/**", "resources/**", "site-tests/built/**", "visual-changes/**"],
};
