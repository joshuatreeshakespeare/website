import { expect, type Page } from "@playwright/test";
import { goToThirdPhoto } from "./carousel-steps.ts";
import { test } from "./width-test.ts";
import { unsearchableSite } from "./sites.ts";

const workshopPage = new URL("workshop/", unsearchableSite.url).href;

function currentPhoto(page: Page) {
  return page.locator('[aria-current="true"] img');
}

test("the carousel starts on its first photo", async ({ page }) => {
  await page.goto(workshopPage);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The first fixture photo");
});

test("the Next photo button shows the next photo", async ({ page }) => {
  await page.goto(workshopPage);

  await page.getByRole("button", { name: "Next photo" }).click();

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The second fixture photo");
});

test("the Previous photo button on the first photo shows the last photo", async ({ page }) => {
  await page.goto(workshopPage);

  await page.getByRole("button", { name: "Previous photo" }).click();

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The third fixture photo");
});

test("the carousel shows thumbnails only on a wide screen", async ({ page, wide }) => {
  await page.goto(workshopPage);

  await expect(page.getByRole("link", { name: "The third fixture photo" })).toBeVisible({ visible: wide });
});

test("the screen's own way to the third photo shows it", async ({ page, wide }) => {
  await page.goto(workshopPage);

  await goToThirdPhoto(page, wide);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The third fixture photo");
});

test("the carousel moves on to the next photo by itself", async ({ page }) => {
  await page.clock.install();
  await page.goto(workshopPage);

  await page.clock.runFor(6000);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The second fixture photo");
});

test("the Pause slideshow button keeps the carousel on its photo", async ({ page }) => {
  await page.clock.install();
  await page.goto(workshopPage);
  await page.getByRole("button", { name: "Pause slideshow" }).click();

  await page.clock.runFor(6000);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The first fixture photo");
});

test("the carousel stays on its photo for a visitor who prefers reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto(workshopPage);

  await page.clock.runFor(6000);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The first fixture photo");
});

function scrollToNextPhoto(page: Page): Promise<void> {
  return page.getByRole("list", { name: "Photos" }).press("ArrowRight");
}

test("the carousel marks the photo a visitor scrolls to as showing", async ({ page }) => {
  await page.goto(workshopPage);

  await scrollToNextPhoto(page);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The second fixture photo");
});

test("the carousel moves on from the photo a visitor scrolls to", async ({ page }) => {
  await page.clock.install();
  await page.goto(workshopPage);
  await scrollToNextPhoto(page);
  await expect(currentPhoto(page)).toHaveAttribute("alt", "The second fixture photo");

  await page.clock.runFor(6000);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The third fixture photo");
});

test("the Next photo button gives the next photo its full time", async ({ page }) => {
  await page.clock.install();
  await page.goto(workshopPage);
  await page.clock.runFor(4000);
  await page.getByRole("button", { name: "Next photo" }).click();

  await page.clock.runFor(4000);

  await expect(currentPhoto(page)).toHaveAttribute("alt", "The second fixture photo");
});
