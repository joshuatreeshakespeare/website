import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, realSite, siteUrl, unsearchableSite } from "./sites.ts";

for (const site of [unsearchableSite, realSite]) {
  const siteOrigin = new URL(siteUrl(site)).origin;

  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path} requests nothing from another domain`, async ({ page }) => {
      const requestsToOtherDomains: string[] = [];
      page.on("request", (request) => {
        if (new URL(request.url()).origin !== siteOrigin) {
          requestsToOtherDomains.push(request.url());
        }
      });

      await page.goto(pageUrl(path, siteUrl(site)));

      expect(requestsToOtherDomains).toEqual([]);
    });
  }
}
