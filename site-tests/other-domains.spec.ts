import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, siteUrl, unsearchableSite } from "./sites.ts";

test("no page requests anything from another domain", async ({ page }) => {
  const siteOrigin = new URL(siteUrl(unsearchableSite)).origin;
  const requestsToOtherDomains: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== siteOrigin) {
      requestsToOtherDomains.push(`${page.url()} requested ${request.url()}`);
    }
  });

  for (const path of builtPagePaths(unsearchableSite)) {
    await page.goto(pageUrl(path, siteUrl(unsearchableSite)));
  }

  expect(requestsToOtherDomains).toEqual([]);
});
