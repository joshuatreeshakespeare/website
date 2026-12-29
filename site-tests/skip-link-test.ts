import { expect, test } from "@playwright/test";
import { pressTab } from "./keyboard-steps.ts";
import { unsearchableSite } from "./sites.ts";

export function testSkipLinkMovesFocusToMainContent(): void {
  test("pressing the skip link moves focus to the main content", async ({ page, browserName }) => {
    await page.goto(unsearchableSite.url);
    await pressTab(page, browserName);

    await page.keyboard.press("Enter");

    await expect(page.getByRole("main")).toBeFocused();
  });
}
