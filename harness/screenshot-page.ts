import type { Browser, BrowserContextOptions } from "@playwright/test";

export async function screenshotPage(browser: Browser, screen: BrowserContextOptions, url: string): Promise<Buffer> {
  const context = await browser.newContext(screen);
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate("document.fonts.ready.then(() => true)");
  const screenshot = await page.screenshot({ fullPage: true, animations: "disabled" });
  await context.close();
  return screenshot;
}
