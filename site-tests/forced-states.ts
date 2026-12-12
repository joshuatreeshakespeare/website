import type { CDPSession, Page } from "@playwright/test";
import axe, { type AxeResults } from "axe-core";
import type { ForcedState, PairOnPage } from "../harness/color-blindness.ts";
import { textColorPairs } from "./color-pairs.ts";
import { linksAndControls } from "./keyboard-steps.ts";

// A keyboard focus matches both :focus and :focus-visible, and the site styles some of its focus with :focus.
const pseudoClassesForced: Record<ForcedState, string[]> = {
  hover: ["hover"],
  "focus-visible": ["focus", "focus-visible"],
};

export const forcedStates = Object.keys(pseudoClassesForced) as ForcedState[];

// axe runs in the page itself: AxeBuilder finishes each run in a new blank page, too slow to repeat for every link and control.
function colorContrastResultsOfLinkOrControl(page: Page, index: number): Promise<AxeResults> {
  return page
    .locator(linksAndControls)
    .nth(index)
    .evaluate((element) =>
      (window as unknown as { axe: typeof axe }).axe.run(element, { runOnly: ["color-contrast"] }),
    );
}

export type PageDocument = { session: CDPSession; nodeIdsOf: (selector: string) => Promise<number[]> };

// Node ids last until the next DOM.getDocument, so a session fetches the document once.
export async function pageDocument(session: CDPSession): Promise<PageDocument> {
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root } = await session.send("DOM.getDocument", { depth: 0 });
  return {
    session,
    nodeIdsOf: async (selector) =>
      (await session.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector })).nodeIds,
  };
}

export async function inStateOfNode<T>(
  session: CDPSession,
  nodeId: number,
  state: ForcedState,
  act: () => Promise<T>,
): Promise<T> {
  await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: pseudoClassesForced[state] });
  const result = await act();
  await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
  return result;
}

export async function colorPairsInForcedStates(page: Page, path: string): Promise<PairOnPage[]> {
  await page.evaluate(axe.source);
  const session = await page.context().newCDPSession(page);
  const { nodeIdsOf } = await pageDocument(session);
  const pairs: PairOnPage[] = [];
  for (const [index, nodeId] of (await nodeIdsOf(linksAndControls)).entries()) {
    for (const state of forcedStates) {
      const results = await inStateOfNode(session, nodeId, state, () =>
        colorContrastResultsOfLinkOrControl(page, index),
      );
      pairs.push(...textColorPairs(path, results, state));
    }
  }
  await session.detach();
  return pairs;
}

// A pair found in a forced state was found with the state forced on the link or control holding its element.
export async function inForcedState<T>(
  page: Page,
  { session, nodeIdsOf }: PageDocument,
  { selector, state }: Pick<PairOnPage, "selector" | "state">,
  act: () => Promise<T>,
): Promise<T> {
  if (state === undefined) return act();
  const index = await page
    .locator(selector)
    .evaluate(
      (element, linksAndControls) =>
        [...document.querySelectorAll(linksAndControls)].indexOf(element.closest(linksAndControls) as Element),
      linksAndControls,
    );
  const nodeId = (await nodeIdsOf(linksAndControls))[index] as number;
  return inStateOfNode(session, nodeId, state, act);
}
