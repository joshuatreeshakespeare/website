import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag, siteUrl } from "./sites.ts";

for (const site of pageJudgedTestSites) {
  const siteOrigin = new URL(siteUrl(site)).origin;

  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} requests nothing from another domain`,
      { tag: siteTag(site) },
      async ({ page }) => {
        const requestsToOtherDomains: string[] = [];
        page.on("request", (request) => {
          if (new URL(request.url()).origin !== siteOrigin) {
            requestsToOtherDomains.push(request.url());
          }
        });

        await page.goto(pageUrl(path, siteUrl(site)));

        expect(requestsToOtherDomains).toEqual([]);
      },
    );
  }
}
