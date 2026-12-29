import { expect, type Page } from "@playwright/test";

export async function expectMainContentShown(page: Page): Promise<void> {
  const main = page.getByRole("main");
  await expect(main).toBeVisible();
  await expect(main).toHaveText(/\S/, { useInnerText: true });
}

export async function pageWidths(page: Page): Promise<{ scrollWidth: number; viewportWidth: number }> {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth,
  }));
}
