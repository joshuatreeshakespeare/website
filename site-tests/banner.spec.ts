import { expect, test } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";

test("the banner's alt text is the page's imageAlt setting", async ({ page }) => {
  await page.goto(unsearchableSite.url);

  await expect(page.locator("img.banner")).toHaveAttribute("alt", "A fixture banner of a painted desert");
});
