import { expect, test } from "@playwright/test";
import { colorPairsInForcedStates } from "./forced-states.ts";
import { siteTag, unsearchableSite } from "./sites.ts";

test(
  "the mail-send button's Color pair is read in its forced hover state",
  { tag: siteTag(unsearchableSite) },
  async ({ page }) => {
    await page.goto(unsearchableSite.url);

    const pairs = await colorPairsInForcedStates(page, "/");

    expect(pairs).toContainEqual(
      expect.objectContaining({
        selector: ".mail-form-message > .mail-send > button",
        state: "hover",
        pair: { foreground: "#1d1b19", background: "#fedea9" },
      }),
    );
  },
);
