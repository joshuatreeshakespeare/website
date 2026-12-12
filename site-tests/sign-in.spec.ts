import { expect } from "@playwright/test";
import { test } from "./width-test.ts";
import { unsearchableSite } from "./sites.ts";

test.beforeEach(async ({ page }) => {
  await page.goto(unsearchableSite.url);
});

test("the header shows its Donate link only on a wide screen", async ({ page, wide }) => {
  await expect(page.getByRole("banner").getByRole("link", { name: "Donate" })).toBeVisible({ visible: wide });
});

test("the header shows its sign-in link only on a wide screen", async ({ page, wide }) => {
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toBeVisible({ visible: wide });
});

test("the header's sign-in link goes to /m/", async ({ page }) => {
  const signIn = page.getByRole("banner").getByLabel("Sign in");

  await expect(signIn).toHaveJSProperty("href", new URL("m/", unsearchableSite.url).href);
});
