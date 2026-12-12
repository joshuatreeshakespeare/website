import { describe, expect, test } from "bun:test";
import stylelint from "stylelint";
import oneWidthBreakpoint, { ruleName } from "./one-width-breakpoint.ts";

async function lintMedia(params: string): Promise<string[]> {
  const { results } = await stylelint.lint({
    code: `@media ${params} {\n  a {\n    color: red;\n  }\n}\n`,
    config: { plugins: [oneWidthBreakpoint], rules: { [ruleName]: true } },
  });
  return results.flatMap((result) => result.warnings.map((warning) => warning.rule));
}

describe(ruleName, () => {
  test("rejects a width >= query at another width than the site's breakpoint", async () => {
    const query = "(width >= 1024px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("allows a width >= query at the site's 768px breakpoint", async () => {
    const query = "(width >= 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([]);
  });

  test("rejects a reversed query at another width", async () => {
    const query = "(1024px <= width)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects a range with another width", async () => {
    const query = "(768px <= width < 1024px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects a min-width query at another width", async () => {
    const query = "(min-width: 1024px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("allows a device-width query at another width", async () => {
    const query = "(device-width >= 1024px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([]);
  });
});
