import AxeBuilder from "@axe-core/playwright";
import { selectorOf } from "../harness/axe-results.ts";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag, unsearchableSite } from "./sites.ts";

const wcag22AaTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path} passes axe`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(pageUrl(path, site.url));

      const { violations } = await new AxeBuilder({ page }).withTags(wcag22AaTags).analyze();

      expect(
        violations.flatMap(({ id, help, helpUrl, nodes }) =>
          nodes.map((node) => `${id}: ${help} at ${selectorOf(node)}\n${node.failureSummary}\n${helpUrl}`),
        ),
      ).toEqual([]);
    });
  }
}

test("axe runs the axe-core version package.json pins", async ({ page }) => {
  await page.goto(unsearchableSite.url);

  const { testEngine } = await new AxeBuilder({ page }).withTags(wcag22AaTags).analyze();

  expect(testEngine.version).toBe(pinnedAxeCoreVersion());
});

function pinnedAxeCoreVersion(): string | undefined {
  const { devDependencies } = JSON.parse(readFileSync("package.json", "utf8")) as {
    devDependencies: Record<string, string>;
  };
  return devDependencies["axe-core"];
}
