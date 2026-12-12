import type { Page } from "@playwright/test";

// WebKit's plain Tab skips links, so it presses Alt+Tab, as a keyboard user with full keyboard access does.
function tabKey(browserName: string): string {
  return browserName === "webkit" ? "Alt+Tab" : "Tab";
}

export async function pressTab(page: Page, browserName: string): Promise<void> {
  await page.keyboard.press(tabKey(browserName));
}

export async function pressShiftTab(page: Page, browserName: string): Promise<void> {
  await page.keyboard.press(`Shift+${tabKey(browserName)}`);
}

export async function focusedElementIsUncovered(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const focused = document.activeElement ?? document.body;
    const box = focused.getBoundingClientRect();
    const topmost = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return topmost !== null && focused.contains(topmost);
  });
}
