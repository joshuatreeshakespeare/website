import type { Browser, BrowserContextOptions, Page } from "@playwright/test";

export async function finishLoading(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) => {
        image.loading = "eager";
        return image.decode();
      }),
    );
  });
}

export async function screenshotPage(browser: Browser, screen: BrowserContextOptions, url: string): Promise<Buffer> {
  const context = await browser.newContext(screen);
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await finishLoading(page);
  const screenshot = await page.screenshot({ fullPage: true, animations: "disabled" });
  await context.close();
  return screenshot;
}
