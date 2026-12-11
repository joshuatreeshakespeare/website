import { describe, expect, test } from "bun:test";
import stylelint from "stylelint";
import noUpperBoundWidthQuery, { ruleName } from "./no-upper-bound-width-query.ts";

async function lintMedia(params: string): Promise<string[]> {
  const { results } = await stylelint.lint({
    code: `@media ${params} {\n  a {\n    color: red;\n  }\n}\n`,
    config: { plugins: [noUpperBoundWidthQuery], rules: { [ruleName]: true } },
  });
  return results.flatMap((result) => result.warnings.map((warning) => warning.rule));
}

describe(ruleName, () => {
  test("rejects a width < query", async () => {
    const query = "(width < 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects a width <= query", async () => {
    const query = "(width <= 767px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects a range whose upper bound is width", async () => {
    const query = "(320px <= width < 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("allows a width >= query", async () => {
    const query = "(width >= 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([]);
  });

  test("allows a width > query", async () => {
    const query = "(width > 767px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([]);
  });

  test("rejects a reversed query with width on the smaller side", async () => {
    const query = "(768px > width)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("allows a reversed query with width on the larger side", async () => {
    const query = "(768px <= width)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([]);
  });

  test("rejects a reversed range whose upper bound is width", async () => {
    const query = "(1024px > width >= 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects an exact width query", async () => {
    const query = "(width: 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects an exact width = query", async () => {
    const query = "(width = 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects a max-width query", async () => {
    const query = "(max-width: 767px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("allows a min-width query", async () => {
    const query = "(min-width: 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([]);
  });

  test("rejects a negated width >= query", async () => {
    const query = "not (width >= 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("rejects a negated media type with a width >= query", async () => {
    const query = "not screen and (width >= 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([ruleName]);
  });

  test("allows a device-width < query", async () => {
    const query = "(device-width < 768px)";

    const rules = await lintMedia(query);

    expect(rules).toEqual([]);
  });
});
