import { expect, test, type Page } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

const workshopPage = new URL("workshop/", siteUrl(unsearchableSite)).href;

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

test("a photo's thumbnail shows that photo", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "Phones show no thumbnails, as on the Old site");
  await page.goto(workshopPage);

  await page.getByRole("link", { name: "The third fixture photo" }).click();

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
