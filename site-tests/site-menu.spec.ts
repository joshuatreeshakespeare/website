import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("the site menu links to every page with a menu entry, in order", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  await page.locator("summary", { hasText: "Menu" }).click();

  await expect(page.getByRole("navigation", { name: "Site" }).getByRole("link")).toHaveText(["Home", "About"]);
});
