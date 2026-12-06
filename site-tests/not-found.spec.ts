import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("an unknown address returns the 404 page", async ({ page }) => {
  const response = await page.goto(new URL("no-such-page/", siteUrl(unsearchableSite)).href);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
});
