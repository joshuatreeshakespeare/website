import type { Page } from "@playwright/test";
import type { ForcedState, PairOnPage } from "../harness/color-blindness.ts";
import { colorContrastResults, textColorPairs } from "./color-pairs.ts";
import { linksAndControls } from "./keyboard-steps.ts";

// A keyboard focus matches both :focus and :focus-visible, and the site styles some of its focus with :focus.
const pseudoClassesForced: Record<ForcedState, string[]> = {
  hover: ["hover"],
  "focus-visible": ["focus", "focus-visible"],
};

function linkAndControlPaths(page: Page): Promise<string[]> {
  return page.evaluate(
    (linksAndControlsSelector) =>
      [...document.querySelectorAll(linksAndControlsSelector)].map((element) => {
        const steps: string[] = [];
        for (let step: Element | null = element; step?.parentElement; step = step.parentElement)
          steps.unshift(`${step.localName}:nth-child(${[...step.parentElement.children].indexOf(step) + 1})`);
        return ["html", ...steps].join(" > ");
      }),
    linksAndControls,
  );
}

export async function colorPairsInForcedStates(page: Page, path: string): Promise<PairOnPage[]> {
  const session = await page.context().newCDPSession(page);
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root } = await session.send("DOM.getDocument", { depth: 0 });
  const { nodeIds } = await session.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: linksAndControls });
  const paths = await linkAndControlPaths(page);
  const pairs: PairOnPage[] = [];
  for (const [index, nodeId] of nodeIds.entries()) {
    for (const [state, forcedPseudoClasses] of Object.entries(pseudoClassesForced) as [ForcedState, string[]][]) {
      await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses });
      pairs.push(...textColorPairs(path, await colorContrastResults(page, paths[index]), state));
      await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
    }
  }
  await session.detach();
  return pairs;
}
