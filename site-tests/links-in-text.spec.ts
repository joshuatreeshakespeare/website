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

test("reads that a link set apart by color alone has no non-color cue at rest", async ({ page }) => {
  await showStandInPage(page);

  const links = await linksInText(page, "/stand-in/");

  expect(links.map(({ cues }) => cues.rest)).toEqual([false]);
});

test("reads that a link gains no non-color cue on hover", async ({ page }) => {
  await showStandInPage(page);

  const links = await linksInText(page, "/stand-in/");

  expect(links.map(({ cues }) => cues.hover)).toEqual([false]);
});

test("reads that a link gains a non-color cue on focus, from the browser's focus outline", async ({ page }) => {
  await showStandInPage(page);

  const links = await linksInText(page, "/stand-in/");

  expect(links.map(({ cues }) => cues["focus-visible"])).toEqual([true]);
});
