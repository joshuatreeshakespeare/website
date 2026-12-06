import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedSites, searchableSite, siteTag, siteUrl } from "./sites.ts";

for (const site of pageJudgedSites) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} says noindex while the site isn't searchable`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(pageUrl(path, siteUrl(site)));

        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      },
    );
  }

  test(
    `${site.name} site's robots.txt disallows every crawler while the site isn't searchable`,
    { tag: siteTag(site) },
    async ({ request }) => {
      const response = await request.get(new URL("robots.txt", siteUrl(site)).href);

      expect(await response.text()).toMatch(/^User-agent: \*\nDisallow: \/$/m);
    },
  );
}

for (const path of builtPagePaths(searchableSite)) {
  test(`${path} doesn't say noindex once the site is searchable`, async ({ page }) => {
    await page.goto(pageUrl(path, siteUrl(searchableSite)));

    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
}

test("robots.txt disallows nothing once the site is searchable", async ({ request }) => {
  const response = await request.get(new URL("robots.txt", siteUrl(searchableSite)).href);

  expect((await response.text()).trim()).toBe("User-agent: *");
});
