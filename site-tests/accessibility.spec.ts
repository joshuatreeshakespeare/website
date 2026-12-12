import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { AxeResults } from "axe-core";
import { readFileSync } from "node:fs";
import { colorBlindnessFailureLines, thresholdAxeAssigned, type PairOnPage } from "../harness/color-blindness.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, contentSite, pageJudgedTestSites, siteTag, unsearchableSite } from "./sites.ts";

const wcag22AaTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path} passes axe`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(pageUrl(path, site.url));

      const results = await new AxeBuilder({ page }).withTags(wcag22AaTags).analyze();

      expect
        .soft(
          results.violations.flatMap(({ id, help, helpUrl, nodes }) =>
            nodes.map(
              ({ target, failureSummary }) => `${id}: ${help} at ${target.join(" ")}\n${failureSummary}\n${helpUrl}`,
            ),
          ),
        )
        .toEqual([]);
      if (site === contentSite)
        expect
          .soft(colorBlindnessFailureLines(textColorPairs(path, results)), "Text readable with Color blindness")
          .toEqual([]);
    });
  }
}

type ColorContrastData = { fgColor: string; bgColor: string; expectedContrastRatio: string };

function textColorPairs(path: string, { passes, violations }: AxeResults): PairOnPage[] {
  return [...passes, ...violations]
    .filter(({ id }) => id === "color-contrast")
    .flatMap(({ nodes }) => nodes)
    .map(({ target, any }) => {
      const { fgColor, bgColor, expectedContrastRatio } = any.find(({ id }) => id === "color-contrast")
        ?.data as ColorContrastData;
      return {
        page: path,
        selector: target.join(" "),
        pair: { foreground: fgColor, background: bgColor },
        threshold: thresholdAxeAssigned(expectedContrastRatio),
      };
    });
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
