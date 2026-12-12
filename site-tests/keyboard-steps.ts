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

// WCAG 2.4.11 asks that focus isn't entirely hidden, so any line of a wrapped link, or any part of a field partly
// scrolled into view, that is topmost at its centre counts.
export async function focusedElementIsUncovered(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const focused = document.activeElement ?? document.body;
    return [...focused.getClientRects()].some((box) => {
      const top = Math.max(box.top, 0);
      const bottom = Math.min(box.bottom, window.innerHeight);
      const left = Math.max(box.left, 0);
      const right = Math.min(box.right, window.innerWidth);
      if (top >= bottom || left >= right) return false;
      const topmost = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
      return topmost !== null && focused.contains(topmost);
    });
  });
}
