import { expect, test } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile",
    "Only phones move Donate and sign-in into the drawer, as on the Old site",
  );
  await page.goto(unsearchableSite.url);
});

test("on phones the header shows no link but the logo", async ({ page }) => {
  const visibleLinks = page.getByRole("banner").getByRole("link").filter({ visible: true });

  await expect(visibleLinks).toHaveAccessibleName(/ home$/);
});

test("on phones the drawer links to Donate", async ({ page }) => {
  await page.locator("summary", { hasText: "Menu" }).click();

  await expect(page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Donate" })).toBeVisible();
});

test("on phones the drawer's sign-in link goes to /m/", async ({ page }) => {
  await page.locator("summary", { hasText: "Menu" }).click();

  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Sign in" }).click();

  await expect(page).toHaveURL(new URL("m/", unsearchableSite.url).href);
});

test("on phones the drawer's Create Account link goes to /m/create-account", async ({ page }) => {
  await page.locator("summary", { hasText: "Menu" }).click();

  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Create Account" }).click();

  await expect(page).toHaveURL(new URL("m/create-account", unsearchableSite.url).href);
});

test("on phones the drawer's My Account link goes to /m/account", async ({ page }) => {
  await page.locator("summary", { hasText: "Menu" }).click();

  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "My Account" }).click();

  await expect(page).toHaveURL(new URL("m/account", unsearchableSite.url).href);
});
