import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("every Facebook link on the home page goes to the Facebook setting", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  const hrefs = await page
    .getByRole("link", { name: /Facebook/ })
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

  expect(hrefs).toEqual(["https://www.facebook.com/fixture-facebook-page"]);
});

test("every contact link on the home page mails the contact setting", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  const hrefs = await page
    .getByRole("link", { name: "fixture-contact@example.org" })
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

  expect(hrefs).toEqual(["mailto:fixture-contact@example.org", "mailto:fixture-contact@example.org"]);
});

test("every Donate link goes to the donate setting", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  const hrefs = await page
    .getByRole("link", { name: "Donate", includeHidden: true })
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

  expect(hrefs).toEqual([
    "https://www.zeffy.com/en-US/donation-form/fixture-donation",
    "https://www.zeffy.com/en-US/donation-form/fixture-donation",
    "https://www.zeffy.com/en-US/donation-form/fixture-donation",
  ]);
});

test("the Workshop page's Zeffy link goes to the zeffy setting", async ({ page }) => {
  await page.goto(new URL("workshop/", siteUrl(unsearchableSite)).href);

  await expect(page.getByRole("link", { name: "zeffy.com" })).toHaveAttribute(
    "href",
    "https://www.zeffy.com/en-US/ticketing/fixture-tickets",
  );
});

test("the auditions page's Sign Up Now link mails the contact setting about auditions", async ({ page }) => {
  await page.goto(new URL("romeo-%26-juliet-auditions", siteUrl(unsearchableSite)).href);

  await expect(page.getByRole("link", { name: "Sign Up Now" })).toHaveAttribute(
    "href",
    "mailto:fixture-contact@example.org?subject=Romeo%20and%20Juliet%20Auditions",
  );
});

test("the auditions page shows the address setting", async ({ page }) => {
  await page.goto(new URL("romeo-%26-juliet-auditions", siteUrl(unsearchableSite)).href);

  await expect(page.getByRole("main")).toContainText("1 Fixture Street, Fixture Town");
});
