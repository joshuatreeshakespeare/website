import type { Page } from "@playwright/test";

// WebKit's plain Tab skips links, so it presses Alt+Tab, as a keyboard user with full keyboard access does.
export async function pressTab(page: Page, browserName: string): Promise<void> {
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
}
