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
