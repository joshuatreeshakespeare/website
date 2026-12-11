import type { ScreenshotComparison } from "./compare-screenshots.ts";
import { imageFolder } from "./image-folder.ts";
import type { PagePair } from "./page-pairs.ts";
import type { VisualChangeScreenName } from "./visual-change-screens.ts";
import type { PageComparison } from "./visual-change-report.ts";

export type Shoot = (side: "before" | "after") => Promise<Buffer>;
export type CompareScreenshots = (before: Buffer, after: Buffer) => ScreenshotComparison;
export type PageResult = { comparison: PageComparison; images: Record<string, Buffer> };

const onlySide = { "new page": "after", "removed page": "before" } as const;

function imagesIn(folder: string, images: Record<string, Buffer>): Record<string, Buffer> {
  return Object.fromEntries(Object.entries(images).map(([name, image]) => [`${folder}/${name}.png`, image]));
}

export async function comparePage(
  { page, kind }: PagePair,
  screen: VisualChangeScreenName,
  { shoot, compareScreenshots }: { shoot: Shoot; compareScreenshots: CompareScreenshots },
): Promise<PageResult> {
  const folder = imageFolder(page, screen);
  if (kind !== "on both sites") {
    const side = onlySide[kind];
    return { comparison: { page, screen, kind }, images: imagesIn(folder, { [side]: await shoot(side) }) };
  }
  const [before, after] = [await shoot("before"), await shoot("after")];
  const { changedPixels, totalPixels, difference } = compareScreenshots(before, after);
  return {
    comparison: { page, screen, kind, changedPixels, totalPixels },
    images: changedPixels > 0 ? imagesIn(folder, { before, after, difference }) : {},
  };
}
