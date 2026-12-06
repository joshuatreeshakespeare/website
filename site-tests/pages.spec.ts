import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

for (const path of ["about/", "workshop/", "subscribe/"]) {
  test(`/${path} responds`, async ({ request }) => {
    const response = await request.get(new URL(path, siteUrl(unsearchableSite)).href);

    expect(response.status()).toBe(200);
  });
}

test("/romeo-%26-juliet-auditions responds", async ({ request }) => {
  const response = await request.get(new URL("romeo-%26-juliet-auditions", siteUrl(unsearchableSite)).href);

  expect(response.status()).toBe(200);
});

test("the Subscribe page has no form", async ({ page }) => {
  await page.goto(new URL("subscribe/", siteUrl(unsearchableSite)).href);

  await expect(page.locator("form, input, textarea")).toHaveCount(0);
});

test("the Subscribe page says mailing-list sign-up is coming soon", async ({ page }) => {
  await page.goto(new URL("subscribe/", siteUrl(unsearchableSite)).href);

  await expect(page.getByRole("main")).toContainText("Mailing-list sign-up is coming soon. Follow us on Facebook");
});
