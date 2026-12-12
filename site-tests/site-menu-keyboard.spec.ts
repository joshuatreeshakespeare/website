import { expect } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";
import { test } from "./width-test.ts";

for (const key of ["Enter", "Space"]) {
  test(`${key} on the menu button opens the site menu`, async ({ page }) => {
    await page.goto(unsearchableSite.url);
    await page.locator("summary", { hasText: "Menu" }).focus();

    await page.keyboard.press(key);

    await expect(page.getByRole("navigation", { name: "Site" })).toBeVisible();
  });

  test(`${key} on the close button closes the site menu`, async ({ page }) => {
    await page.goto(unsearchableSite.url);
    await page.locator("summary", { hasText: "Menu" }).click();
    await page.locator("summary", { hasText: "Close menu" }).focus();

    await page.keyboard.press(key);

    await expect(page.getByRole("navigation", { name: "Site" })).toBeHidden();
  });
}
