import type { Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { colorBlindnessPictures, type ColorBlindnessFailure, type PictureVision } from "../harness/color-blindness.ts";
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

type Clip = { x: number; y: number; width: number; height: number };

// Scrolls in the page rather than through Playwright, which waits for an element to stop moving, as a carousel's never does.
async function clipAround(page: Page, selector: string): Promise<Clip> {
  const box = await page.locator(selector).evaluate((element) => {
    element.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  });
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
  for (const { pairOnPage, vision, fileName } of colorBlindnessPictures(failures)) {
    await session.send("Emulation.setEmulatedVisionDeficiency", { type: emulatedVisionDeficiencies[vision] });
    await inForcedState(page, document, pairOnPage, async () => {
      await page.screenshot({ path: join(folder, fileName), clip: await clipAround(page, pairOnPage.selector) });
    });
  }
  await session.send("Emulation.setEmulatedVisionDeficiency", { type: "none" });
  await session.detach();
}
