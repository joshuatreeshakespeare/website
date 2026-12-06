import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("every Facebook link on the home page goes to the Facebook setting", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  const hrefs = await page
    .getByRole("link", { name: /Facebook/ })
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

  expect(hrefs).toEqual([
    "https://www.facebook.com/fixture-facebook-page",
    "https://www.facebook.com/fixture-facebook-page",
  ]);
});

test("every contact link on the home page mails the contact setting", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  const hrefs = await page
    .getByRole("link", { name: "fixture-contact@example.org" })
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

  expect(hrefs).toEqual(["mailto:fixture-contact@example.org", "mailto:fixture-contact@example.org"]);
});
