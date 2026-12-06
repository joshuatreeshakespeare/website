import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, siteUrl, unsearchableSite } from "./sites.ts";

const siteOrigin = new URL(siteUrl(unsearchableSite)).origin;

for (const path of builtPagePaths(unsearchableSite)) {
  test(`${path} requests nothing from another domain`, async ({ page }) => {
    const requestsToOtherDomains: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).origin !== siteOrigin) {
        requestsToOtherDomains.push(request.url());
      }
    });

    await page.goto(pageUrl(path, siteUrl(unsearchableSite)));

    expect(requestsToOtherDomains).toEqual([]);
  });
}
