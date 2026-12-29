import { expect, type Locator, type Page } from "@playwright/test";

async function horizontalCentre(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  if (box === null) throw new Error(`${locator} isn't showing`);
  return box.x + box.width / 2;
}

async function scrollToPhoto(photos: Locator, name: string): Promise<void> {
  const photo = photos.getByAltText(name);
  await photos.press("ArrowRight");
  await expect.poll(async () => Math.round((await horizontalCentre(photo)) - (await horizontalCentre(photos)))).toBe(0);
}

export async function goToThirdPhoto(page: Page, wide: boolean): Promise<void> {
  if (wide) {
    await page.getByRole("link", { name: "The third fixture photo" }).click();
    return;
  }
  const photos = page.getByRole("list", { name: "Photos" });
  await scrollToPhoto(photos, "The second fixture photo");
  await scrollToPhoto(photos, "The third fixture photo");
}
