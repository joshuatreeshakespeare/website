import { expect, type Page } from "@playwright/test";
import { test } from "./width-test.ts";
import { menuButton, siteMenu } from "./site-menu-steps.ts";
import { unsearchableSite } from "./sites.ts";

test.beforeEach(async ({ page }) => {
  await page.goto(unsearchableSite.url);
  await menuButton(page).click();
});

function drawerLink(page: Page, name: string) {
  return siteMenu(page).getByRole("link", { name, exact: true, includeHidden: true });
}

const accountLinks = [
  { name: "Sign in", path: "m/" },
  { name: "Create Account", path: "m/create-account" },
  { name: "My Account", path: "m/account" },
];

for (const name of ["Donate", ...accountLinks.map((link) => link.name)]) {
  test(`the drawer holds ${name} only on a narrow screen`, async ({ page, wide }) => {
    await expect(drawerLink(page, name)).toBeVisible({ visible: !wide });
  });
}

for (const { name, path } of accountLinks) {
  test(`the drawer's ${name} link goes to /${path}`, async ({ page }) => {
    await expect(drawerLink(page, name)).toHaveJSProperty("href", new URL(path, unsearchableSite.url).href);
  });
}
