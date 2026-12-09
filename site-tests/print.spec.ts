import { expect, test } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ media: "print" });
  await page.goto(unsearchableSite.url);
});

test("the site menu doesn't print", async ({ page }) => {
  await expect(page.locator("summary", { hasText: "Menu" })).toBeHidden();
});

test("the banner doesn't print", async ({ page }) => {
  await expect(page.getByAltText("A fixture banner of a painted desert")).toBeHidden();
});
