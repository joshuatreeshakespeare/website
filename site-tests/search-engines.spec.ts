import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, isSearchableSite, siteTag, searchSettingTestSites } from "./sites.ts";

for (const site of searchSettingTestSites.filter((site) => !isSearchableSite(site))) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} says noindex while the site isn't searchable`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(pageUrl(path, site.url));

        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      },
    );
  }

  test(
    `${site.name} site's robots.txt disallows every crawler while the site isn't searchable`,
    { tag: siteTag(site) },
    async ({ request }) => {
      const response = await request.get(new URL("robots.txt", site.url).href);

      expect(await response.text()).toMatch(/^User-agent: \*\nDisallow: \/$/m);
    },
  );
}

for (const site of searchSettingTestSites.filter(isSearchableSite)) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} doesn't say noindex once the site is searchable`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.goto(pageUrl(path, site.url));

        await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      },
    );
  }

  test(
    `${site.name} site's robots.txt disallows nothing once the site is searchable`,
    { tag: siteTag(site) },
    async ({ request }) => {
      const response = await request.get(new URL("robots.txt", site.url).href);

      expect((await response.text()).trim()).toBe("User-agent: *");
    },
  );
}
