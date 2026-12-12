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

test("Escape in the open site menu closes it", async ({ page }) => {
  await page.goto(unsearchableSite.url);
  await page.locator("summary", { hasText: "Menu" }).click();
  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "About" }).focus();

  await page.keyboard.press("Escape");

  await expect(page.getByRole("navigation", { name: "Site" })).toBeHidden();
});

test("Escape in the open site menu returns focus to the menu button", async ({ page }) => {
  await page.goto(unsearchableSite.url);
  await page.locator("summary", { hasText: "Menu" }).click();
  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "About" }).focus();

  await page.keyboard.press("Escape");

  await expect(page.locator("summary", { hasText: "Menu" })).toBeFocused();
});
