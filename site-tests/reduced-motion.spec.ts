import { expect, test, type Page } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag } from "./sites.ts";

function runningAnimations(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === "running")
      .map((animation) => {
        const name = animation instanceof CSSAnimation ? animation.animationName : animation.constructor.name;
        const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
        return `${name} on ${target?.className ?? "nothing"}`;
      }),
  );
}

function photosShowing(page: Page): Promise<string[]> {
  return page
    .locator('[aria-current="true"] img')
    .evaluateAll((photos: HTMLImageElement[]) => photos.map((photo) => photo.alt));
}

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} runs no animation for a visitor who prefers reduced motion`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });

        await page.goto(pageUrl(path, site.url));

        expect(await runningAnimations(page)).toEqual([]);
      },
    );

    test(
      `${site.name} site's ${path} keeps its carousels on their photos for a visitor who prefers reduced motion`,
      { tag: siteTag(site) },
      async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.clock.install();
        await page.goto(pageUrl(path, site.url));
        const photosAtFirst = await photosShowing(page);

        await page.clock.runFor(6000);

        expect(await photosShowing(page)).toEqual(photosAtFirst);
      },
    );
  }
}
