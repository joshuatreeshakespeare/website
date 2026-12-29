import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import type { AxeResults } from "axe-core";
import { colorContrastDataOf, selectorOf } from "../harness/axe-results.ts";
import { thresholdAxeAssigned, type PairOnPage } from "../harness/color-blindness.ts";
import type { ForcedState } from "../harness/element-on-page.ts";

export function colorContrastResults(page: Page): Promise<AxeResults> {
  return new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
}

export function textColorPairs(path: string, { passes, violations }: AxeResults, state?: ForcedState): PairOnPage[] {
  return [...passes, ...violations]
    .flatMap(({ nodes }) => nodes)
    .map((node) => {
      const { fgColor, bgColor, expectedContrastRatio } = colorContrastDataOf(node);
      return {
        page: path,
        selector: selectorOf(node),
        ...(state === undefined ? {} : { state }),
        pair: { foreground: fgColor, background: bgColor },
        threshold: thresholdAxeAssigned(expectedContrastRatio),
      };
    });
}
