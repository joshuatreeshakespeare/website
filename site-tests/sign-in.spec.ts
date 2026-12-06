import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("the header's sign-in link goes to /m/", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();

  await expect(page).toHaveURL(new URL("m/", siteUrl(unsearchableSite)).href);
});
