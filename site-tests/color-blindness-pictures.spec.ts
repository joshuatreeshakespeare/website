import { expect, test, type Page } from "@playwright/test";
import { readdirSync } from "node:fs";
import { colorBlindnessFailures } from "../harness/color-blindness.ts";
import { savePicturesOfFailures } from "./color-blindness-pictures.ts";
import { colorContrastResults, textColorPairs } from "./color-pairs.ts";

async function showStandInPage(page: Page, color: string): Promise<void> {
  await page.setContent(
    `<!doctype html><html lang="en"><title>Stand-in</title>` +
      `<main><p class="stand-in" style="color: ${color}; background: #ffffff">Text a check flags</p></main></html>`,
  );
}

async function picturesSavedOfStandInPage(page: Page, folder: string): Promise<string[]> {
  const failures = colorBlindnessFailures(textColorPairs("/stand-in/", await colorContrastResults(page)));
  await savePicturesOfFailures(page, failures, folder);
  return readdirSync(folder).sort();
}

test("pictures a failing Color pair under Typical color vision and each Kind it fails", async ({ page }, testInfo) => {
  await showStandInPage(page, "#2f6fd6");

  const pictures = await picturesSavedOfStandInPage(page, testInfo.outputPath("pictures"));

  expect(pictures).toEqual(["stand-in-p-protan.png", "stand-in-p-tritan.png", "stand-in-p-typical.png"]);
});

test("pictures a failing Color pair on an element that never stops moving", async ({ page }, testInfo) => {
  await page.setContent(
    `<!doctype html><html lang="en"><title>Stand-in</title>` +
      `<style>@keyframes sway { to { translate: 40px } } .stand-in { animation: sway 1s infinite alternate }</style>` +
      `<main><p class="stand-in" style="color: #777777; background: #ffffff">Text a check flags</p></main></html>`,
  );

  const pictures = await picturesSavedOfStandInPage(page, testInfo.outputPath("pictures"));

  expect(pictures).toContain("stand-in-p-typical.png");
});

test("pictures a Color pair that fails under Typical color vision in Grayscale", async ({ page }, testInfo) => {
  await showStandInPage(page, "#777777");

  const pictures = await picturesSavedOfStandInPage(page, testInfo.outputPath("pictures"));

  expect(pictures).toContain("stand-in-p-grayscale.png");
});
