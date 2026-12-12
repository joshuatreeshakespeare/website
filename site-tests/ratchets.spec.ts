import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import type { AxeResults } from "axe-core";
import { readFileSync } from "node:fs";
import { parseBars, ratchetLevel } from "../harness/bars.ts";
import { colorBlindnessFailureLines, thresholdAxeAssigned, type PairOnPage } from "../harness/color-blindness.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { ratchetFailure } from "../harness/ratchet.ts";
import { chromium, desktop, phone320, screenSettings, type Screen } from "../harness/site-test-screens.ts";
import { builtPagePaths, contentSite, siteTag } from "./sites.ts";

const countedScreens = [phone320, desktop];

type PageCount = (page: Page, path: string) => Promise<string[]>;

function ratchetOf(barName: string): number {
  return ratchetLevel(parseBars(readFileSync("BARS.md", "utf8")), barName);
}

async function countAt(browser: Browser, screen: Screen, count: PageCount): Promise<string[]> {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = screenSettings(chromium, screen);
  const context = await browser.newContext({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent });
  const page = await context.newPage();
  const counted: string[] = [];
  for (const path of builtPagePaths(contentSite)) {
    await page.goto(pageUrl(path, contentSite.url));
    counted.push(...(await count(page, path)).map((line) => `${screen.name} ${line}`));
  }
  await context.close();
  return counted;
}

async function countOnEveryPageAtEveryScreen(browser: Browser, count: PageCount): Promise<string[]> {
  const counted: string[] = [];
  for (const screen of countedScreens) counted.push(...(await countAt(browser, screen, count)));
  return counted;
}

function colorContrastResults(page: Page): Promise<AxeResults> {
  return new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
}

type ColorContrastData = { fgColor: string; bgColor: string; expectedContrastRatio: string };

function textColorPairs(path: string, { passes, violations }: AxeResults): PairOnPage[] {
  return [...passes, ...violations]
    .flatMap(({ nodes }) => nodes)
    .map(({ target, any }) => {
      const { fgColor, bgColor, expectedContrastRatio } = any.find(({ id }) => id === "color-contrast")
        ?.data as ColorContrastData;
      return {
        page: path,
        selector: target.join(" "),
        pair: { foreground: fgColor, background: bgColor },
        threshold: thresholdAxeAssigned(expectedContrastRatio),
      };
    });
}

const textReadableWithColorBlindness = "Text readable with Color blindness";

test(
  `${contentSite.name} site holds the Ratchet of ${textReadableWithColorBlindness}`,
  { tag: siteTag(contentSite) },
  async ({ browser }) => {
    const counted = await countOnEveryPageAtEveryScreen(browser, async (page, path) =>
      colorBlindnessFailureLines(textColorPairs(path, await colorContrastResults(page))),
    );

    expect(ratchetFailure(ratchetOf(textReadableWithColorBlindness), counted)).toBeUndefined();
  },
);
