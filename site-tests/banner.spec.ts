import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("the banner's alt text is the page's imageAlt setting", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  await expect(page.locator("img.banner")).toHaveAttribute("alt", "A fixture banner of a painted desert");
});
