import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag } from "./sites.ts";

function metaTag(property: string): string {
  return `meta[property="${property}"], meta[name="${property}"]`;
}

for (const site of pageJudgedTestSites) {
  const defaultShareImage = new URL("banner.jpg", site.url).href;

  for (const path of builtPagePaths(site)) {
    const address = pageUrl(path, site.url);

    test(
      `${site.name} site's ${path} link card shows the default share image`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(address);

        await expect(page.locator(metaTag("og:image"))).toHaveAttribute("content", defaultShareImage);
      },
    );

    test(
      `${site.name} site's ${path} Twitter card shows the default share image`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(address);

        await expect(page.locator(metaTag("twitter:image"))).toHaveAttribute("content", defaultShareImage);
      },
    );

    test(
      `${site.name} site's ${path} link card describes the share image`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(address);

        await expect(page.locator(metaTag("og:image:alt"))).toHaveAttribute("content", /\S/);
      },
    );

    test(`${site.name} site's ${path} link card carries the page's title`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(address);

      await expect(page.locator(metaTag("og:title"))).toHaveAttribute("content", await page.title());
    });

    test(
      `${site.name} site's ${path} link card carries the page's description`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(address);
        const description = await page.locator('meta[name="description"]').getAttribute("content");

        await expect(page.locator(metaTag("og:description"))).toHaveAttribute("content", description ?? "");
      },
    );

    test(
      `${site.name} site's ${path} link card carries the page's address`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(address);

        await expect(page.locator(metaTag("og:url"))).toHaveAttribute("content", page.url());
      },
    );

    test(`${site.name} site's ${path} link card says it's a website`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(address);

      await expect(page.locator(metaTag("og:type"))).toHaveAttribute("content", "website");
    });

    test(`${site.name} site's ${path} Twitter card is a summary card`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(address);

      await expect(page.locator(metaTag("twitter:card"))).toHaveAttribute("content", "summary");
    });
  }

  test(`${site.name} site's default share image loads`, { tag: siteTag(site) }, async ({ request }) => {
    const response = await request.get(defaultShareImage);

    expect(response.headers()["content-type"]).toBe("image/jpeg");
  });
}
