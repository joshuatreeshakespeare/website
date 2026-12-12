import { expect, test } from "@playwright/test";
import { finishLoading, screenshotPage } from "../harness/screenshot-page.ts";
import { unsearchableSite } from "./sites.ts";

test("finishing loading a page loads an image it defers loading lazily", async ({ page }) => {
  await page.goto(unsearchableSite.url);
  await page.setContent(
    `<div style="height: 20000px"></div><img src="${unsearchableSite.url}banner.jpg" loading="lazy" alt="">`,
  );

  await finishLoading(page);

  expect(await page.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test("finishing loading a page settles on a broken image it defers loading lazily", async ({ page }) => {
  await page.goto(unsearchableSite.url);
  await page.setContent(
    `<div style="height: 20000px"></div><img src="${unsearchableSite.url}no-such-image.jpg" loading="lazy" alt="">`,
  );

  await finishLoading(page);

  expect(await page.locator("img").evaluate((image: HTMLImageElement) => image.complete)).toBe(true);
});

test("shooting a page that fails to load leaves no browser context open", async ({ browser }) => {
  const openContexts = browser.contexts().length;

  await expect(screenshotPage(browser, {}, "http://127.0.0.1:1/")).rejects.toThrow();

  expect(browser.contexts()).toHaveLength(openContexts);
});
