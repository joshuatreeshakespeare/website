import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import type { AxeResults } from "axe-core";
import { thresholdAxeAssigned, type ForcedState, type PairOnPage } from "../harness/color-blindness.ts";

export function colorContrastResults(page: Page, include?: string): Promise<AxeResults> {
  const builder = new AxeBuilder({ page }).withRules(["color-contrast"]);
  return (include === undefined ? builder : builder.include(include)).analyze();
}

type ColorContrastData = { fgColor: string; bgColor: string; expectedContrastRatio: string };

export function textColorPairs(path: string, { passes, violations }: AxeResults, state?: ForcedState): PairOnPage[] {
  return [...passes, ...violations]
    .flatMap(({ nodes }) => nodes)
    .map(({ target, any }) => {
      const { fgColor, bgColor, expectedContrastRatio } = any.find(({ id }) => id === "color-contrast")
        ?.data as ColorContrastData;
      return {
        page: path,
        selector: target.join(" "),
        ...(state === undefined ? {} : { state }),
        pair: { foreground: fgColor, background: bgColor },
        threshold: thresholdAxeAssigned(expectedContrastRatio),
      };
    });
}
