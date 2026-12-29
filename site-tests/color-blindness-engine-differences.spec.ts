import { test as base, expect, type Browser, type Page } from "@playwright/test";
import { colorBlindnessFailures, type ColorBlindnessFailure } from "../harness/color-blindness.ts";
import { failuresChromiumLacks } from "../harness/color-blindness-engine-differences.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { colorContrastResults, textColorPairs } from "./color-pairs.ts";
import { controlAndGraphicColorPairsInEveryEngine } from "./controls-and-graphics.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag, type TestSite } from "./sites.ts";

const test = base.extend<object, { chromiumBrowser: Browser }>({
  chromiumBrowser: [
    async ({ playwright }, use) => {
      const browser = await playwright.chromium.launch();
      await use(browser);
      await browser.close();
    },
    { scope: "worker" },
  ],
});

// The Color pairs any engine reads without Chromium's DevTools Protocol, at rest.
async function failuresOnPage(page: Page, site: TestSite, path: string): Promise<ColorBlindnessFailure[]> {
  await page.goto(pageUrl(path, site.url));
  const pairs = [
    ...textColorPairs(path, await colorContrastResults(page)),
    ...(await controlAndGraphicColorPairsInEveryEngine(page, path)),
  ];
  return colorBlindnessFailures(pairs);
}

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} fails no Color pair Chromium passes`,
      { tag: siteTag(site) },
      async ({ page, chromiumBrowser, viewport, isMobile, hasTouch, deviceScaleFactor, userAgent }) => {
        const chromiumContext = await chromiumBrowser.newContext({
          viewport,
          isMobile,
          hasTouch,
          deviceScaleFactor,
          userAgent,
        });
        const chromiumFailures = await failuresOnPage(await chromiumContext.newPage(), site, path);
        await chromiumContext.close();

        const failures = failuresChromiumLacks(await failuresOnPage(page, site, path), chromiumFailures);

        expect(failures.map(({ line }) => line)).toEqual([]);
      },
    );
  }
}
