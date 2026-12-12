import { expect, test, type Browser, type Page } from "@playwright/test";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { parseBars, ratchetLevel } from "../harness/bars.ts";
import { colorBlindnessFailures, type ColorBlindnessFailure } from "../harness/color-blindness.ts";
import { linkFailures } from "../harness/links-in-text.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { isAboveRatchet, ratchetFailure } from "../harness/ratchet.ts";
import { textOverImagesOrGradients, textTheCssInserts, type CssInsertion } from "../harness/unchecked-colors.ts";
import { chromium, desktop, phone320, screenSettings, type Screen } from "../harness/site-test-screens.ts";
import { colorBlindnessFailureLinesToTheFix } from "./color-blindness-failure-lines.ts";
import { savePicturesOfFailures } from "./color-blindness-pictures.ts";
import { colorContrastResults, textColorPairs } from "./color-pairs.ts";
import { controlAndGraphicColorPairs, controlsAndGraphicsOverImagesOrGradients } from "./controls-and-graphics.ts";
import { colorPairsInForcedStates } from "./forced-states.ts";
import { linksInText } from "./links-in-text.ts";
import { builtPagePaths, contentSite, siteTag, unsearchableSite, type TestSite } from "./sites.ts";

const countedScreens = [phone320, desktop];

type PageCount = (page: Page, path: string, screen: Screen) => Promise<string[]>;

function ratchetOf(barName: string): number {
  return ratchetLevel(parseBars(readFileSync("BARS.md", "utf8")), barName);
}

async function pageAt(browser: Browser, screen: Screen): Promise<Page> {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = screenSettings(chromium, screen);
  const context = await browser.newContext({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent });
  return context.newPage();
}

async function countAt(browser: Browser, site: TestSite, screen: Screen, count: PageCount): Promise<string[]> {
  const page = await pageAt(browser, screen);
  const counted: string[] = [];
  for (const path of builtPagePaths(site)) {
    await page.goto(pageUrl(path, site.url));
    counted.push(...(await count(page, path, screen)).map((line) => `${screen.name} ${line}`));
  }
  await page.context().close();
  return counted;
}

async function countOnEveryPageAtEveryScreen(browser: Browser, site: TestSite, count: PageCount): Promise<string[]> {
  const counted: string[] = [];
  for (const screen of countedScreens) counted.push(...(await countAt(browser, site, screen, count)));
  return counted;
}

type FailuresOnPage = { screen: Screen; path: string; failures: ColorBlindnessFailure[] };

const colorBlindnessPicturesFolder = "color-blindness-pictures";

async function savePicturesOfFailuresOnPages(
  browser: Browser,
  site: TestSite,
  failuresOnPages: FailuresOnPage[],
  folder: string,
): Promise<void> {
  for (const screen of countedScreens) {
    const page = await pageAt(browser, screen);
    for (const { path, failures } of failuresOnPages.filter((failuresOnPage) => failuresOnPage.screen === screen)) {
      await page.goto(pageUrl(path, site.url));
      await savePicturesOfFailures(page, failures, join(folder, screen.name));
    }
    await page.context().close();
  }
}

// A site's Bars are named after the Content site's, with what sets them apart, such as " in the theme".
type RatchetedSite = { site: TestSite; barNameEnding: string };

const ratchetedSites: RatchetedSite[] = [
  { site: contentSite, barNameEnding: "" },
  { site: unsearchableSite, barNameEnding: " in the theme" },
];

function barOnEverySite(barName: string): { site: TestSite; siteBarName: string }[] {
  return ratchetedSites.map(({ site, barNameEnding }) => ({ site, siteBarName: `${barName}${barNameEnding}` }));
}

function testRatchetOnEverySite(barName: string, count: (site: TestSite, browser: Browser) => Promise<string[]>) {
  for (const { site, siteBarName } of barOnEverySite(barName))
    test(`${site.name} site holds the Ratchet of ${siteBarName}`, { tag: siteTag(site) }, async ({ browser }) => {
      const counted = await count(site, browser);

      expect(ratchetFailure(ratchetOf(siteBarName), counted)).toBeUndefined();
    });
}

type RatchetRun = {
  site: TestSite;
  level: number;
  counted: string[];
  failuresOnPages: FailuresOnPage[];
  folder: string;
};

const colorBlindnessRatchetRuns = new Map<string, RatchetRun>();

// A run counted above its Ratchet pictures its failures once the test has failed.
test.afterEach(async ({ browser }, testInfo) => {
  const run = colorBlindnessRatchetRuns.get(testInfo.testId);
  if (run !== undefined && isAboveRatchet(run.level, run.counted))
    await savePicturesOfFailuresOnPages(browser, run.site, run.failuresOnPages, run.folder);
});

// Every Color blindness check goes through here, so its failure lines lead to the fix and a failing run pictures them.
function testColorBlindnessRatchet(
  barName: string,
  failuresOf: (page: Page, path: string) => Promise<ColorBlindnessFailure[]>,
) {
  for (const { site, siteBarName } of barOnEverySite(barName))
    test(`${site.name} site holds the Ratchet of ${siteBarName}`, { tag: siteTag(site) }, async ({ browser }) => {
      test.slow();
      const folder = join(colorBlindnessPicturesFolder, siteBarName);
      rmSync(folder, { recursive: true, force: true });
      const run: RatchetRun = { site, level: ratchetOf(siteBarName), counted: [], failuresOnPages: [], folder };
      colorBlindnessRatchetRuns.set(test.info().testId, run);

      run.counted = await countOnEveryPageAtEveryScreen(browser, site, async (page, path, screen) => {
        const failures = await failuresOf(page, path);
        run.failuresOnPages.push({ screen, path, failures });
        return colorBlindnessFailureLinesToTheFix(page, failures, site.url);
      });

      expect(ratchetFailure(run.level, run.counted)).toBeUndefined();
    });
}

testColorBlindnessRatchet("Text readable with Color blindness", async (page, path) =>
  colorBlindnessFailures([
    ...textColorPairs(path, await colorContrastResults(page)),
    ...(await colorPairsInForcedStates(page, path)),
  ]),
);

testColorBlindnessRatchet("Links stand apart from their text", async (page, path) =>
  (await linksInText(page, path)).flatMap(linkFailures),
);

testColorBlindnessRatchet("Controls and graphics stand out", async (page, path) =>
  colorBlindnessFailures(await controlAndGraphicColorPairs(page, path)),
);

const uncheckedTextOverImagesOrGradients = "Unchecked text over images or gradients";

testRatchetOnEverySite(uncheckedTextOverImagesOrGradients, (site, browser) =>
  countOnEveryPageAtEveryScreen(browser, site, async (page, path) =>
    textOverImagesOrGradients(
      path,
      (await colorContrastResults(page)).incomplete.flatMap(({ nodes }) => nodes),
    ),
  ),
);

const uncheckedControlsAndGraphicsOverImagesOrGradients = "Unchecked controls and graphics over images or gradients";

testRatchetOnEverySite(uncheckedControlsAndGraphicsOverImagesOrGradients, (site, browser) =>
  countOnEveryPageAtEveryScreen(browser, site, controlsAndGraphicsOverImagesOrGradients),
);

function cssInsertions(page: Page): Promise<CssInsertion[]> {
  return page.evaluate(() =>
    [...document.body.querySelectorAll("*")]
      .filter((element) => element.checkVisibility())
      .flatMap((element) =>
        (["::before", "::after"] as const).map((pseudoElement) => {
          const { content, display } = getComputedStyle(element, pseudoElement);
          const { id, localName, classList } = element;
          return { element: { id, localName, classNames: [...classList] }, pseudoElement, content, display };
        }),
      ),
  );
}

const uncheckedTextTheCssInserts = "Unchecked text the CSS inserts";

testRatchetOnEverySite(uncheckedTextTheCssInserts, (site, browser) =>
  countOnEveryPageAtEveryScreen(browser, site, async (page, path) =>
    textTheCssInserts(path, await cssInsertions(page)),
  ),
);
