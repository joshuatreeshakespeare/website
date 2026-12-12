import type { Page } from "@playwright/test";
import axe, { type AxeResults } from "axe-core";
import type { ForcedState, PairOnPage } from "../harness/color-blindness.ts";
import { textColorPairs } from "./color-pairs.ts";
import { linksAndControls } from "./keyboard-steps.ts";

// A keyboard focus matches both :focus and :focus-visible, and the site styles some of its focus with :focus.
const pseudoClassesForced: Record<ForcedState, string[]> = {
  hover: ["hover"],
  "focus-visible": ["focus", "focus-visible"],
};

// axe runs in the page itself: AxeBuilder finishes each run in a new blank page, too slow to repeat for every link and control.
function colorContrastResultsOfLinkOrControl(page: Page, index: number): Promise<AxeResults> {
  return page
    .locator(linksAndControls)
    .nth(index)
    .evaluate((element) =>
      (window as unknown as { axe: typeof axe }).axe.run(element, { runOnly: ["color-contrast"] }),
    );
}

export async function colorPairsInForcedStates(page: Page, path: string): Promise<PairOnPage[]> {
  await page.evaluate(axe.source);
  const session = await page.context().newCDPSession(page);
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root } = await session.send("DOM.getDocument", { depth: 0 });
  const { nodeIds } = await session.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: linksAndControls });
  const pairs: PairOnPage[] = [];
  for (const [index, nodeId] of nodeIds.entries()) {
    for (const [state, forcedPseudoClasses] of Object.entries(pseudoClassesForced) as [ForcedState, string[]][]) {
      await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses });
      pairs.push(...textColorPairs(path, await colorContrastResultsOfLinkOrControl(page, index), state));
      await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
    }
  }
  await session.detach();
  return pairs;
}
