import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag } from "./sites.ts";

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} shows the skip link on the first Tab`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(pageUrl(path, site.url));

        await page.keyboard.press("Tab");

        const skipLink = page.getByRole("link", { name: "Skip to main content" });
        await expect(skipLink).toBeFocused();
        await expect(skipLink).toBeVisible();
      },
    );
  }
}
