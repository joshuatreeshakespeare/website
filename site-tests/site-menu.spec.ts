import { expect, test } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";

test("the site menu links to every page with a menu entry, in order", async ({ page }) => {
  await page.goto(unsearchableSite.url);

  await page.locator("summary", { hasText: "Menu" }).click();

  await expect(page.getByRole("navigation", { name: "Site" }).getByRole("list").getByRole("link")).toHaveText([
    "Home",
    "About",
    "Workshop",
    "Subscribe",
  ]);
});

test("the footer links to every page with a footer menu entry", async ({ page }) => {
  await page.goto(unsearchableSite.url);

  await expect(page.getByRole("navigation", { name: "Footer" }).getByRole("link")).toHaveText(["Subscribe"]);
});
