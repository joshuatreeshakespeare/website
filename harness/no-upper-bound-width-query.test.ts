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
    expect(await lintMedia("(width < 768px)")).toEqual([ruleName]);
  });

  test("rejects a width <= query", async () => {
    expect(await lintMedia("(width <= 767px)")).toEqual([ruleName]);
  });

  test("rejects a range whose upper bound is width", async () => {
    expect(await lintMedia("(320px <= width < 768px)")).toEqual([ruleName]);
  });

  test("allows a width >= query", async () => {
    expect(await lintMedia("(width >= 768px)")).toEqual([]);
  });

  test("allows a width > query", async () => {
    expect(await lintMedia("(width > 767px)")).toEqual([]);
  });

  test("rejects a reversed query with width on the smaller side", async () => {
    expect(await lintMedia("(768px > width)")).toEqual([ruleName]);
  });

  test("allows a reversed query with width on the larger side", async () => {
    expect(await lintMedia("(768px <= width)")).toEqual([]);
  });

  test("rejects a reversed range whose upper bound is width", async () => {
    expect(await lintMedia("(1024px > width >= 768px)")).toEqual([ruleName]);
  });

  test("rejects an exact width query", async () => {
    expect(await lintMedia("(width: 768px)")).toEqual([ruleName]);
  });

  test("rejects an exact width = query", async () => {
    expect(await lintMedia("(width = 768px)")).toEqual([ruleName]);
  });

  test("rejects a max-width query", async () => {
    expect(await lintMedia("(max-width: 767px)")).toEqual([ruleName]);
  });

  test("allows a min-width query", async () => {
    expect(await lintMedia("(min-width: 768px)")).toEqual([]);
  });

  test("rejects a negated width >= query", async () => {
    expect(await lintMedia("not (width >= 768px)")).toEqual([ruleName]);
  });

  test("rejects a negated media type with a width >= query", async () => {
    expect(await lintMedia("not screen and (width >= 768px)")).toEqual([ruleName]);
  });

  test("allows a device-width < query", async () => {
    expect(await lintMedia("(device-width < 768px)")).toEqual([]);
  });
});
