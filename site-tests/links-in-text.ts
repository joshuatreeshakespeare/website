import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import type { AxeResults, NodeResult } from "axe-core";
import { colorContrastDataOf, selectorOf } from "../harness/axe-results.ts";
import type { Cues, LinkInText } from "../harness/color-blindness.ts";
import { forcedStates } from "../harness/element-on-page.ts";
import { installAxe, runAxeRuleOn } from "./axe-in-page.ts";
import { inForcedState, pageDocument } from "./forced-states.ts";

const nonColorCue = "link-in-text-block-style";

function hasNonColorCue({ passes }: AxeResults, selector: string): boolean {
  return passes
    .flatMap(({ nodes }) => nodes)
    .some((node) => selectorOf(node) === selector && node.any.some(({ id }) => id === nonColorCue));
}

function textColorsOf({ passes, violations }: AxeResults): Map<string, string> {
  return new Map(
    [...passes, ...violations]
      .filter(({ id }) => id === "color-contrast")
      .flatMap(({ nodes }) => nodes)
      .map((node) => [selectorOf(node), colorContrastDataOf(node).fgColor]),
  );
}

function textColorOf(textColors: Map<string, string>, selector: string): string {
  const color = textColors.get(selector);
  if (color === undefined) throw new Error(`axe's color-contrast has no text color for ${selector}`);
  return color;
}

async function cuesOf(page: Page, results: AxeResults, selector: string): Promise<Cues> {
  await installAxe(page);
  const session = await page.context().newCDPSession(page);
  const document = await pageDocument(session);
  const cues: Cues = { rest: hasNonColorCue(results, selector), hover: false, "focus-visible": false };
  for (const state of forcedStates)
    cues[state] = hasNonColorCue(
      await inForcedState(page, document, { selector, state }, () =>
        runAxeRuleOn(page.locator(selector), "link-in-text-block"),
      ),
      selector,
    );
  await session.detach();
  return cues;
}

// axe decides which links sit in a block of text, and names the block in relatedNodes.
export async function linksInText(page: Page, path: string): Promise<LinkInText[]> {
  const results = await new AxeBuilder({ page }).withRules(["link-in-text-block", "color-contrast"]).analyze();
  const textColors = textColorsOf(results);
  const links: LinkInText[] = [];
  for (const node of [...results.passes, ...results.violations]
    .filter(({ id }) => id === "link-in-text-block")
    .flatMap(({ nodes }) => nodes)) {
    const selector = selectorOf(node);
    const surroundingText = selectorOf(node.any[0]?.relatedNodes?.[0] as NodeResult);
    links.push({
      page: path,
      selector,
      surroundingText,
      colors: { link: textColorOf(textColors, selector), text: textColorOf(textColors, surroundingText) },
      cues: await cuesOf(page, results, selector),
    });
  }
  return links;
}
