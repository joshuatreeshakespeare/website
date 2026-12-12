import { expect, test } from "@playwright/test";
import { menuButton, siteMenu } from "./site-menu-steps.ts";
import { unsearchableSite } from "./sites.ts";

test("the site menu opens as a drawer down the left edge of the screen", async ({ page }) => {
  await page.goto(unsearchableSite.url);

  await menuButton(page).click();

  const drawer = await siteMenu(page).boundingBox();
  expect({ left: drawer?.x, top: drawer?.y, height: drawer?.height }).toEqual({
    left: 0,
    top: 0,
    height: page.viewportSize()?.height,
  });
});

test("the drawer's close button closes the site menu", async ({ page }) => {
  await page.goto(unsearchableSite.url);
  await menuButton(page).click();

  await page.locator("summary", { hasText: "Close menu" }).click();

  await expect(siteMenu(page)).toBeHidden();
});
