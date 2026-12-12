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

// Blurs the focused element to compare it with itself unfocused. Chromium's next Tab still moves on from it.
export async function focusedElementLooksDifferentBlurred(page: Page): Promise<boolean> {
  const area = await page.evaluate(() => {
    const ringAllowance = 8;
    const box = (document.activeElement ?? document.body).getBoundingClientRect();
    const x = Math.max(box.left - ringAllowance, 0);
    const y = Math.max(box.top - ringAllowance, 0);
    const width = Math.min(box.right + ringAllowance, window.innerWidth) - x;
    const height = Math.min(box.bottom + ringAllowance, window.innerHeight) - y;
    return { x, y, width, height };
  });
  const focused = await page.screenshot({ clip: area });
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  const blurred = await page.screenshot({ clip: area });
  return !focused.equals(blurred);
}
