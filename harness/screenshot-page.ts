import type { Browser, BrowserContextOptions, Page } from "@playwright/test";

export async function finishLoading(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) => {
        image.loading = "eager";
        return new Promise((settle) => {
          if (image.complete) settle(image);
          image.addEventListener("load", settle);
          image.addEventListener("error", settle);
        });
      }),
    );
  });
}

export async function screenshotPage(browser: Browser, screen: BrowserContextOptions, url: string): Promise<Buffer> {
  const context = await browser.newContext(screen);
  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    await finishLoading(page);
    return await page.screenshot({ fullPage: true, animations: "disabled" });
  } finally {
    await context.close();
  }
}
