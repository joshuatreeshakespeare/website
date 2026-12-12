import { expect, test, type Page } from "@playwright/test";
import { findFocusOrderProblems, type KeyboardWalk } from "../harness/focus-order.ts";
import { pageUrl } from "../harness/page-paths.ts";
import {
  focusedElementIsUncovered,
  focusedElementLooksDifferentBlurred,
  pressTab,
  waitForFocusToSettle,
} from "./keyboard-steps.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag } from "./sites.ts";

type FocusState = { readingOrder: string[]; focused: string | null };

function readFocusState(page: Page): Promise<FocusState> {
  return page.evaluate(() => {
    const linksAndControls = [
      ...document.querySelectorAll<HTMLElement>(
        'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])',
      ),
    ];
    const describe = (element: HTMLElement) => {
      const name = [
        element.getAttribute("aria-label"),
        "labels" in element ? (element.labels as NodeListOf<HTMLLabelElement>)[0]?.textContent : null,
        element.textContent,
        element.querySelector("img")?.alt,
      ]
        .map((text) => text?.replace(/\s+/g, " ").trim())
        .find(Boolean);
      return `<${element.tagName.toLowerCase()}> ${name ?? ""} (link or control ${linksAndControls.indexOf(element) + 1})`;
    };
    const readingOrder = linksAndControls
      .filter((element) => !element.matches(":disabled") && element.checkVisibility({ visibilityProperty: true }))
      .map(describe);
    const active = document.activeElement;
    const focused = active instanceof HTMLElement && active !== document.body ? describe(active) : null;
    return { readingOrder, focused };
  });
}

async function walkByKeyboard(page: Page, browserName: string, pressLimit: number): Promise<KeyboardWalk> {
  const focused: string[] = [];
  for (let press = 0; press < pressLimit; press++) {
    await pressTab(page, browserName);
    const element = (await readFocusState(page)).focused;
    if (element === null) return { focused, leftThePage: true };
    const reachedBefore = focused.includes(element);
    focused.push(element);
    if (reachedBefore) break;
  }
  return { focused, leftThePage: false };
}

async function focusedElementsFailing(
  page: Page,
  browserName: string,
  pressCount: number,
  passes: () => Promise<boolean>,
): Promise<string[]> {
  const failing: string[] = [];
  for (let press = 0; press < pressCount; press++) {
    await pressTab(page, browserName);
    const element = (await readFocusState(page)).focused;
    if (element === null) break;
    await waitForFocusToSettle(page);
    if (!(await passes())) failing.push(element);
  }
  return failing;
}

// Photos and scrolling bands that move would change between two screenshots whatever the focus style.
async function openHeldStill(page: Page, url: string): Promise<void> {
  await page.clock.install();
  await page.goto(url);
  await page.addStyleTag({ content: "*, ::before, ::after { animation-play-state: paused !important; }" });
}

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(
      `${site.name} site's ${path} reaches every link and control by Tab in reading order`,
      { tag: siteTag(site) },
      async ({ page, browserName }) => {
        await page.goto(pageUrl(path, site.url));
        const { readingOrder } = await readFocusState(page);

        const walk = await walkByKeyboard(page, browserName, readingOrder.length + 2);

        expect(findFocusOrderProblems(readingOrder, walk), `${site.name} site's ${path}`).toEqual([]);
      },
    );

    test(
      `${site.name} site's ${path} keeps each element Tab reaches in view and uncovered`,
      { tag: siteTag(site) },
      async ({ page, browserName }) => {
        await page.goto(pageUrl(path, site.url));
        const { readingOrder } = await readFocusState(page);

        const covered = await focusedElementsFailing(page, browserName, readingOrder.length, () =>
          focusedElementIsUncovered(page),
        );

        expect(covered, `${site.name} site's ${path}`).toEqual([]);
      },
    );

    test(
      `${site.name} site's ${path} shows a focus indicator on each element Tab reaches`,
      { tag: siteTag(site) },
      async ({ page, browserName }) => {
        await openHeldStill(page, pageUrl(path, site.url));
        const { readingOrder } = await readFocusState(page);

        const unchanged = await focusedElementsFailing(page, browserName, readingOrder.length, () =>
          focusedElementLooksDifferentBlurred(page),
        );

        expect(unchanged, `${site.name} site's ${path}`).toEqual([]);
      },
    );
  }
}
