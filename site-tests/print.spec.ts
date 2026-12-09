import { expect, test } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";

const homePage = unsearchableSite.url;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ media: "print" });
});

test("the site menu doesn't print", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.locator("summary", { hasText: "Menu" })).toBeHidden();
});

test("the banner doesn't print", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.getByAltText("A fixture banner of a painted desert")).toBeHidden();
});

test("the carousel's controls don't print", async ({ page }) => {
  await page.goto(new URL("workshop/", homePage).href);

  await expect(page.getByRole("button", { name: "Next photo" })).toBeHidden();
});
