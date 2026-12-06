import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("a band is named by its own title when another band's title differs only in punctuation", async ({ page }) => {
  await page.goto(new URL("similar-titles/", siteUrl(unsearchableSite)).href);

  await expect(page.getByRole("region", { name: "Our cast!", exact: true })).toBeVisible();
});
