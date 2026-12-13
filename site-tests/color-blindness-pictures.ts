import type { Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { ColorBlindnessFailure } from "../harness/color-blindness.ts";
import { colorBlindnessPictures, type PictureVision } from "../harness/color-blindness-pictures.ts";
import { installElementsBehind, type BoxOnScreen, type ElementsBehindInPage } from "./elements-behind.ts";
import { inForcedState, pageDocument } from "./forced-states.ts";

// Chromium's vision emulation, the one DevTools uses, shows each Kind at full Severity only.
const emulatedVisionDeficiencies = {
  typical: "none",
  protan: "protanopia",
  deutan: "deuteranopia",
  tritan: "tritanopia",
  grayscale: "achromatopsia",
} as const satisfies Record<PictureVision, string>;

const surroundingPixels = 48;

// Scrolls in the page rather than through Playwright, which waits for an element to stop moving, as a carousel's never does.
async function clipAround(page: Page, selector: string): Promise<BoxOnScreen> {
  const box = await page
    .locator(selector)
    .evaluate((element) => (window as unknown as ElementsBehindInPage).boxCenteredOnScreen(element));
  const viewport = page.viewportSize();
  if (viewport === null) throw new Error(`${selector} isn't on screen to picture`);
  const [left, top] = [Math.max(0, box.x - surroundingPixels), Math.max(0, box.y - surroundingPixels)];
  const right = Math.min(viewport.width, box.x + box.width + surroundingPixels);
  const bottom = Math.min(viewport.height, box.y + box.height + surroundingPixels);
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export async function savePicturesOfFailures(
  page: Page,
  failures: ColorBlindnessFailure[],
  folder: string,
): Promise<void> {
  mkdirSync(folder, { recursive: true });
  const session = await page.context().newCDPSession(page);
  const document = await pageDocument(session);
  await installElementsBehind(page);
  for (const { pairOnPage, vision, fileName } of colorBlindnessPictures(failures)) {
    await session.send("Emulation.setEmulatedVisionDeficiency", { type: emulatedVisionDeficiencies[vision] });
    await inForcedState(page, document, pairOnPage, async () => {
      await page.screenshot({ path: join(folder, fileName), clip: await clipAround(page, pairOnPage.selector) });
    });
  }
  await session.send("Emulation.setEmulatedVisionDeficiency", { type: "none" });
  await session.detach();
}
