import { describe, expect, test } from "bun:test";
import stylelint from "stylelint";

describe("the stylesheet lint", () => {
  test("names a CSS feature that isn't Widely available", async () => {
    const { results } = await stylelint.lint({
      code: "a {\n  anchor-name: --menu;\n}\n",
      codeFilename: "static/css/site.css",
    });

    const warnings = results.flatMap((result) => result.warnings.map((warning) => warning.text));

    expect(warnings).toEqual([expect.stringContaining("anchor-name")]);
  });
});
