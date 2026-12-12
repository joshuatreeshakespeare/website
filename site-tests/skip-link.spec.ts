import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { pressTab } from "./keyboard-steps.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag, unsearchableSite } from "./sites.ts";

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} shows the skip link on the first Tab`,
      { tag: siteTag(site) },
      async ({ page, browserName }) => {
        await page.goto(pageUrl(path, site.url));

        await pressTab(page, browserName);

        const skipLink = page.getByRole("link", { name: "Skip to main content" });
        await expect(skipLink).toBeFocused();
        await expect(skipLink).toBeVisible();
      },
    );
  }
}

test("pressing the skip link moves focus to the main content", async ({ page, browserName }) => {
  await page.goto(unsearchableSite.url);
  await pressTab(page, browserName);

  await page.keyboard.press("Enter");

  await expect(page.getByRole("main")).toBeFocused();
});
