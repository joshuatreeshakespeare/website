import { expect, test } from "@playwright/test";
import { finishLoading } from "../harness/screenshot-page.ts";
import { unsearchableSite } from "./sites.ts";

test("finishing loading a page loads an image it defers loading lazily", async ({ page }) => {
  await page.goto(unsearchableSite.url);
  await page.setContent(
    `<div style="height: 20000px"></div><img src="${unsearchableSite.url}banner.jpg" loading="lazy" alt="">`,
  );

  await finishLoading(page);

  expect(await page.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});
