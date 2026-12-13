import type { Page } from "@playwright/test";

export const linksAndControls =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';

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

// Firefox can drop the scroll that brings a focused element into view when the next Tab comes within a frame, and
// WebKit scrolls a focused form field into view up to about a tenth of a second after Tab. So this waits two frames,
// then up to half a second for any part of the focused element to be in view, and returns either way.
export async function waitForFocusToSettle(page: Page): Promise<void> {
  await page.evaluate(
    (allowance) =>
      new Promise<void>((resolve) => {
        const deadline = performance.now() + allowance;
        const inView = () =>
          [...(document.activeElement ?? document.body).getClientRects()].some(
            (box) => box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth,
          );
        const check = () => (inView() || performance.now() > deadline ? resolve() : requestAnimationFrame(check));
        requestAnimationFrame(() => requestAnimationFrame(check));
      }),
    500,
  );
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

// Blurs the focused element to compare it with itself unfocused, then focuses it again, since WebKit's next Tab after a
// blur starts over from the top of the page.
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
  const element = await page.evaluateHandle(() => document.activeElement as HTMLElement);
  await element.evaluate((focusedElement) => focusedElement.blur());
  const blurred = await page.screenshot({ clip: area });
  await element.evaluate((blurredElement) => blurredElement.focus({ preventScroll: true }));
  return !focused.equals(blurred);
}
