import { expect, test, type Browser, type Page } from "@playwright/test";
import type { AxeResults } from "axe-core";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { parseBars, ratchetLevel } from "../harness/bars.ts";
import { colorBlindnessFailures, linkFailures, type ColorBlindnessFailure } from "../harness/color-blindness.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { isAboveRatchet, ratchetFailure } from "../harness/ratchet.ts";
import { chromium, desktop, phone320, screenSettings, type Screen } from "../harness/site-test-screens.ts";
import { colorBlindnessFailureLinesToTheFix } from "./color-blindness-failure-lines.ts";
import { savePicturesOfFailures } from "./color-blindness-pictures.ts";
import { colorContrastResults, textColorPairs } from "./color-pairs.ts";
import { controlAndGraphicColorPairs, controlsAndGraphicsOverImagesOrGradients } from "./controls-and-graphics.ts";
import { colorPairsInForcedStates } from "./forced-states.ts";
import { linksInText } from "./links-in-text.ts";
import { builtPagePaths, contentSite, siteTag } from "./sites.ts";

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

async function countAt(browser: Browser, screen: Screen, count: PageCount): Promise<string[]> {
  const page = await pageAt(browser, screen);
  const counted: string[] = [];
  for (const path of builtPagePaths(contentSite)) {
    await page.goto(pageUrl(path, contentSite.url));
    counted.push(...(await count(page, path, screen)).map((line) => `${screen.name} ${line}`));
  }
  await page.context().close();
  return counted;
}

async function countOnEveryPageAtEveryScreen(browser: Browser, count: PageCount): Promise<string[]> {
  const counted: string[] = [];
  for (const screen of countedScreens) counted.push(...(await countAt(browser, screen, count)));
  return counted;
}

type FailuresOnPage = { screen: Screen; path: string; failures: ColorBlindnessFailure[] };

const colorBlindnessPicturesFolder = "color-blindness-pictures";

async function savePicturesOfFailuresOnPages(browser: Browser, failuresOnPages: FailuresOnPage[]): Promise<void> {
  for (const screen of countedScreens) {
    const page = await pageAt(browser, screen);
    for (const { path, failures } of failuresOnPages.filter((failuresOnPage) => failuresOnPage.screen === screen)) {
      await page.goto(pageUrl(path, contentSite.url));
      await savePicturesOfFailures(page, failures, join(colorBlindnessPicturesFolder, screen.name));
    }
    await page.context().close();
  }
}

// Every Color blindness check goes through here, so its failure lines lead to the fix and a failing run pictures them.
function testColorBlindnessRatchet(
  barName: string,
  failuresOf: (page: Page, path: string) => Promise<ColorBlindnessFailure[]>,
) {
  test(
    `${contentSite.name} site holds the Ratchet of ${barName}`,
    { tag: siteTag(contentSite) },
    async ({ browser }) => {
      rmSync(colorBlindnessPicturesFolder, { recursive: true, force: true });
      const failuresOnPages: FailuresOnPage[] = [];

      const counted = await countOnEveryPageAtEveryScreen(browser, async (page, path, screen) => {
        const failures = await failuresOf(page, path);
        failuresOnPages.push({ screen, path, failures });
        return colorBlindnessFailureLinesToTheFix(page, failures, contentSite.url);
      });
      const level = ratchetOf(barName);
      if (isAboveRatchet(level, counted)) await savePicturesOfFailuresOnPages(browser, failuresOnPages);

      expect(ratchetFailure(level, counted)).toBeUndefined();
    },
  );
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

type IncompleteColorContrastData = { messageKey?: string };

const backgroundsAxeCantRead = ["bgImage", "bgGradient"];

function textOverImagesOrGradients(path: string, { incomplete }: AxeResults): string[] {
  return incomplete
    .flatMap(({ nodes }) => nodes)
    .filter(({ any }) =>
      any.some(({ data }) => backgroundsAxeCantRead.includes((data as IncompleteColorContrastData).messageKey ?? "")),
    )
    .map(
      ({ target }) =>
        `${path} ${target.join(" ")}: text over a background image or gradient, which axe can't check. ` +
        "Whoever raises this Ratchet reviews it under DevTools' vision emulation and records what they saw in the pull request",
    );
}

const uncheckedTextOverImagesOrGradients = "Unchecked text over images or gradients";

test(
  `${contentSite.name} site holds the Ratchet of ${uncheckedTextOverImagesOrGradients}`,
  { tag: siteTag(contentSite) },
  async ({ browser }) => {
    const counted = await countOnEveryPageAtEveryScreen(browser, async (page, path) =>
      textOverImagesOrGradients(path, await colorContrastResults(page)),
    );

    expect(ratchetFailure(ratchetOf(uncheckedTextOverImagesOrGradients), counted)).toBeUndefined();
  },
);

const uncheckedControlsAndGraphicsOverImagesOrGradients = "Unchecked controls and graphics over images or gradients";

test(
  `${contentSite.name} site holds the Ratchet of ${uncheckedControlsAndGraphicsOverImagesOrGradients}`,
  { tag: siteTag(contentSite) },
  async ({ browser }) => {
    const counted = await countOnEveryPageAtEveryScreen(browser, controlsAndGraphicsOverImagesOrGradients);

    expect(ratchetFailure(ratchetOf(uncheckedControlsAndGraphicsOverImagesOrGradients), counted)).toBeUndefined();
  },
);

function textTheCssInserts(page: Page, path: string): Promise<string[]> {
  return page.evaluate(
    (path) =>
      [...document.body.querySelectorAll("*")]
        .filter((element) => element.checkVisibility())
        .flatMap((element) =>
          ["::before", "::after"].flatMap((pseudoElement) => {
            const { content, display } = getComputedStyle(element, pseudoElement);
            const text = content
              .replace(/url\([^)]*\)/g, "")
              .replace(/"\s*"/g, "")
              .trim();
            if (display === "none" || ["", "none", "normal"].includes(text)) return [];
            const name = element.id
              ? `#${element.id}`
              : [element.localName, ...[...element.classList].map((className) => `.${className}`)].join("");
            return [`${path} ${name}${pseudoElement}: the CSS inserts ${content}, which no color check reads`];
          }),
        ),
    path,
  );
}

const uncheckedTextTheCssInserts = "Unchecked text the CSS inserts";

test(
  `${contentSite.name} site holds the Ratchet of ${uncheckedTextTheCssInserts}`,
  { tag: siteTag(contentSite) },
  async ({ browser }) => {
    const counted = await countOnEveryPageAtEveryScreen(browser, textTheCssInserts);

    expect(ratchetFailure(ratchetOf(uncheckedTextTheCssInserts), counted)).toBeUndefined();
  },
);
