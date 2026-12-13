import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { pageWidths } from "./page-checks.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag } from "./sites.ts";

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path} doesn't scroll sideways`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(pageUrl(path, site.url));

      const { scrollWidth, viewportWidth } = await pageWidths(page);

      expect(scrollWidth).toBeLessThanOrEqual(viewportWidth);
    });
  }
}
