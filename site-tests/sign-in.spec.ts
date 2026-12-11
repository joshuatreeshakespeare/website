import { expect } from "@playwright/test";
import { test } from "./width-test.ts";
import { unsearchableSite } from "./sites.ts";

test.beforeEach(async ({ page }) => {
  await page.goto(unsearchableSite.url);
});

test("the header shows Donate and sign-in beside the logo only on a wide screen", async ({ page, wide }) => {
  const visibleLinks = page.getByRole("banner").getByRole("link").filter({ visible: true });

  await expect(visibleLinks).toHaveCount(wide ? 3 : 1);
});

test("the header shows its sign-in link only on a wide screen", async ({ page, wide }) => {
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toBeVisible({ visible: wide });
});

test("the header's sign-in link goes to /m/", async ({ page }) => {
  const signIn = page.getByRole("banner").getByLabel("Sign in");

  await expect(signIn).toHaveJSProperty("href", new URL("m/", unsearchableSite.url).href);
});
