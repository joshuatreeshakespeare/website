import { expect, type Page } from "@playwright/test";
import { focusedElementIsUncovered, pressShiftTab, pressTab } from "./keyboard-steps.ts";
import { unsearchableSite } from "./sites.ts";
import { test } from "./width-test.ts";

test.beforeEach(async ({ page }) => {
  await page.goto(unsearchableSite.url);
});

function menuButton(page: Page) {
  return page.locator("summary", { hasText: "Menu" });
}

function siteMenu(page: Page) {
  return page.getByRole("navigation", { name: "Site" });
}

async function openWithKeyboard(page: Page): Promise<void> {
  await menuButton(page).focus();
  await page.keyboard.press("Enter");
}

for (const key of ["Enter", "Space"]) {
  test(`${key} on the menu button opens the site menu`, async ({ page }) => {
    await menuButton(page).focus();

    await page.keyboard.press(key);

    await expect(siteMenu(page)).toBeVisible();
  });

  test(`${key} on the close button closes the site menu`, async ({ page }) => {
    await openWithKeyboard(page);

    await page.keyboard.press(key);

    await expect(siteMenu(page)).toBeHidden();
  });
}

test("Escape in the open site menu closes it", async ({ page }) => {
  await openWithKeyboard(page);
  await siteMenu(page).getByRole("link", { name: "About" }).focus();

  await page.keyboard.press("Escape");

  await expect(siteMenu(page)).toBeHidden();
});

test("Escape in the open site menu returns focus to the menu button", async ({ page }) => {
  await openWithKeyboard(page);
  await siteMenu(page).getByRole("link", { name: "About" }).focus();

  await page.keyboard.press("Escape");

  await expect(menuButton(page)).toBeFocused();
});

test("Tab past the drawer's last link closes the site menu", async ({ page, browserName }) => {
  await openWithKeyboard(page);
  await siteMenu(page).getByRole("link").last().focus();

  await pressTab(page, browserName);

  await expect(siteMenu(page)).toBeHidden();
});

test("Tab past the drawer's last link focuses an element nothing covers", async ({ page, browserName }) => {
  await openWithKeyboard(page);
  await siteMenu(page).getByRole("link").last().focus();

  await pressTab(page, browserName);

  await expect.poll(() => focusedElementIsUncovered(page)).toBe(true);
});

test("Shift+Tab back past the close button closes the site menu", async ({ page, browserName }) => {
  await openWithKeyboard(page);

  await pressShiftTab(page, browserName);

  await expect(siteMenu(page)).toBeHidden();
});

test("Shift+Tab back past the close button focuses an element nothing covers", async ({ page, browserName }) => {
  await openWithKeyboard(page);

  await pressShiftTab(page, browserName);

  await expect.poll(() => focusedElementIsUncovered(page)).toBe(true);
});
