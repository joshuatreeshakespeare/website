import { expect, test } from "@playwright/test";
import { builtPagePaths, siteUrl, unsearchableSite } from "./sites.ts";

test("every page says noindex while the site isn't searchable", async ({ page }) => {
  for (const path of builtPagePaths(unsearchableSite)) {
    await page.goto(new URL(path.slice(1), siteUrl(unsearchableSite)).href);

    await expect.soft(page.locator('meta[name="robots"]'), path).toHaveAttribute("content", "noindex");
  }
});
