import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

const aboutPage = new URL("about/", siteUrl(unsearchableSite)).href;

function scrollingAnimationStates(page: import("@playwright/test").Page): Promise<string[]> {
  return page
    .locator(".scrolling-track")
    .evaluate((track) => track.getAnimations().map((animation) => animation.playState));
}

test("a scrolling section's words scroll", async ({ page }) => {
  await page.goto(aboutPage);

  expect(await scrollingAnimationStates(page)).toEqual(["running"]);
});

test("the Pause scrolling switch stops a scrolling section", async ({ page }) => {
  await page.goto(aboutPage);

  await page.getByRole("checkbox", { name: "Pause scrolling" }).check();

  expect(await scrollingAnimationStates(page)).toEqual(["paused"]);
});

test("a scrolling section stays still for a visitor who prefers reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto(aboutPage);

  expect(await scrollingAnimationStates(page)).toEqual([]);
});
