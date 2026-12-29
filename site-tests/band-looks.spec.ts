import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { unshownBandLooks } from "../harness/band-looks.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, siteTag, unsearchableSite } from "./sites.ts";

async function classesOfBandsWithLinkedText(page: Page, path: string): Promise<string[]> {
  await page.goto(pageUrl(path, unsearchableSite.url));
  return page.locator("section.band:has(p a)").evaluateAll((bands) => bands.flatMap((band) => [...band.classList]));
}

test(
  "the Fixture site shows every band look the theme defines, with a link in its text",
  { tag: siteTag(unsearchableSite) },
  async ({ page }) => {
    const stylesheet = readFileSync("static/css/site.css", "utf8");
    const shownBandClasses: string[] = [];
    for (const path of builtPagePaths(unsearchableSite)) {
      shownBandClasses.push(...(await classesOfBandsWithLinkedText(page, path)));
    }

    const unshownLooks = unshownBandLooks(stylesheet, shownBandClasses);

    expect(unshownLooks).toEqual([]);
  },
);
