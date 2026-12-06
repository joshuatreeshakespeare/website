import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("the site menu opens as a drawer down the left edge of the screen", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  await page.locator("summary", { hasText: "Menu" }).click();

  const drawer = await page.getByRole("navigation", { name: "Site" }).boundingBox();
  expect({ left: drawer?.x, top: drawer?.y, height: drawer?.height }).toEqual({
    left: 0,
    top: 0,
    height: page.viewportSize()?.height,
  });
});

test("the drawer's close button closes the site menu", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));
  await page.locator("summary", { hasText: "Menu" }).click();

  await page.locator("summary", { hasText: "Close menu" }).click();

  await expect(page.getByRole("navigation", { name: "Site" })).toBeHidden();
});
