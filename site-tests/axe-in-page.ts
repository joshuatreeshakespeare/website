import type { Locator, Page } from "@playwright/test";
import axe, { type AxeResults } from "axe-core";

// getSelector is the axe utility that names each element in axe's own results, missing from its published types.
export type AxeInPage = { axe: typeof axe & { utils: { getSelector(element: Element): string } } };

export async function installAxe(page: Page): Promise<void> {
  await page.evaluate(axe.source);
}

// axe runs in the page itself: AxeBuilder finishes each run in a new blank page, too slow to repeat for every state.
export function runAxeRuleOn(element: Locator, rule: string): Promise<AxeResults> {
  return element.evaluate(
    (element, rule) => (window as unknown as AxeInPage).axe.run(element, { runOnly: [rule] }),
    rule,
  );
}
