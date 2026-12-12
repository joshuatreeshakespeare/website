import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag } from "./sites.ts";

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} shows its main content at 200% zoom`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(pageUrl(path, site.url));

        const main = page.getByRole("main");
        await expect(main).toBeVisible();
        await expect(main).toHaveText(/\S/, { useInnerText: true });
      },
    );

    test(
      `${site.name} site's ${path} doesn't scroll sideways at 200% zoom`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(pageUrl(path, site.url));

        const { scrollWidth, viewportWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        }));

        expect(scrollWidth).toBeLessThanOrEqual(viewportWidth);
      },
    );
  }
}
