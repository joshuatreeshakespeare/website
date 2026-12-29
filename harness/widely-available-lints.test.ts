import { describe, expect, test } from "bun:test";
import { ESLint } from "eslint";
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

describe("the script lint", () => {
  test("names a JavaScript feature that isn't Widely available", async () => {
    const [result] = await new ESLint().lintText("export const total = Math.sumPrecise([0.1, 0.2]);\n", {
      filePath: "assets/js/total.ts",
    });

    const messages = result?.messages.map((message) => message.message);

    expect(messages).toEqual([expect.stringContaining("Math.sumPrecise")]);
  });
});

describe("the template lint", () => {
  test("names an HTML feature that isn't Widely available", async () => {
    const [result] = await new ESLint().lintText('<dialog closedby="any"></dialog>\n', {
      filePath: "layouts/_partials/menu.html",
    });

    const messages = result?.messages.map((message) => message.message);

    expect(messages).toEqual([expect.stringContaining("closedby")]);
  });
});
