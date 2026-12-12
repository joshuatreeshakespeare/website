import { expect, test, type Page } from "@playwright/test";
import { linksInText } from "./links-in-text.ts";

async function showStandInPage(page: Page): Promise<void> {
  await page.setContent(
    `<!doctype html><html lang="en"><title>Stand-in</title><main><p style="color: #1b1b1b">` +
      `Text around a link, <a href="#more" style="color: #c0392b; text-decoration: none">told apart</a> ` +
      `by its color alone.</p></main></html>`,
  );
}

test("reads a link's color beside the color of the text around it", async ({ page }) => {
  await showStandInPage(page);

  const links = await linksInText(page, "/stand-in/");

  expect(links).toEqual([expect.objectContaining({ colors: { link: "#c0392b", text: "#1b1b1b" } })]);
});

test("reads whether a link has a non-color cue at rest and in each forced state", async ({ page }) => {
  await showStandInPage(page);

  const links = await linksInText(page, "/stand-in/");

  expect(links).toEqual([expect.objectContaining({ cues: { rest: false, hover: false, "focus-visible": true } })]);
});
