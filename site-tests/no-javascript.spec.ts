import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag, unsearchableSite } from "./sites.ts";

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path} shows its main content`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(pageUrl(path, site.url));

      const main = page.getByRole("main");
      await expect(main).toBeVisible();
      await expect(main).toHaveText(/\S/, { useInnerText: true });
    });
  }
}

const homePage = unsearchableSite.url;

test("the site menu opens", async ({ page }) => {
  await page.goto(homePage);

  await page.locator("summary", { hasText: "Menu" }).click();

  await expect(page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "About" })).toBeVisible();
});

const workshopPage = new URL("workshop/", homePage).href;

test("the carousel shows its first photo", async ({ page }) => {
  await page.goto(workshopPage);
  const photos = page.getByRole("list", { name: "Photos" });

  await photos.scrollIntoViewIfNeeded();

  await expect(photos.getByAltText("The first fixture photo")).toBeInViewport();
});

test("a photo's thumbnail scrolls the carousel to that photo", async ({ page }) => {
  await page.goto(workshopPage);

  await page.getByRole("link", { name: "The third fixture photo" }).click();

  await expect(page.getByRole("list", { name: "Photos" }).getByAltText("The third fixture photo")).toBeInViewport();
});
