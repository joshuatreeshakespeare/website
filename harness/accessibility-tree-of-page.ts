import type { Browser, BrowserContextOptions } from "@playwright/test";

export async function accessibilityTreeOfPage(
  browser: Browser,
  screen: BrowserContextOptions,
  url: string,
): Promise<string> {
  const context = await browser.newContext(screen);
  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    return await page.locator("body").ariaSnapshot();
  } finally {
    await context.close();
  }
}
