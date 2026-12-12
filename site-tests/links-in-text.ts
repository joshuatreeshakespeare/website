import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import axe, { type AxeResults, type NodeResult } from "axe-core";
import type { Cues, ForcedState, LinkInText } from "../harness/color-blindness.ts";
import { inForcedState, pageDocument } from "./forced-states.ts";

type ColorContrastData = { fgColor: string };

const nonColorCue = "link-in-text-block-style";

function selectorOf({ target }: Pick<NodeResult, "target">): string {
  return target.join(" ");
}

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
      .map((node) => [
        selectorOf(node),
        (node.any.find(({ id }) => id === "color-contrast")?.data as ColorContrastData).fgColor,
      ]),
  );
}

function textColorOf(textColors: Map<string, string>, selector: string): string {
  const color = textColors.get(selector);
  if (color === undefined) throw new Error(`axe's color-contrast has no text color for ${selector}`);
  return color;
}

// axe runs in the page itself: AxeBuilder finishes each run in a new blank page, too slow to repeat for every state.
function linkInTextBlockResults(page: Page, selector: string): Promise<AxeResults> {
  return page
    .locator(selector)
    .evaluate((element) =>
      (window as unknown as { axe: typeof axe }).axe.run(element, { runOnly: ["link-in-text-block"] }),
    );
}

const forcedStates: ForcedState[] = ["hover", "focus-visible"];

async function cuesOf(page: Page, results: AxeResults, selector: string): Promise<Cues> {
  await page.evaluate(axe.source);
  const session = await page.context().newCDPSession(page);
  const document = await pageDocument(session);
  const cues: Cues = { rest: hasNonColorCue(results, selector), hover: false, "focus-visible": false };
  for (const state of forcedStates)
    cues[state] = hasNonColorCue(
      await inForcedState(page, document, { selector, state }, () => linkInTextBlockResults(page, selector)),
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
