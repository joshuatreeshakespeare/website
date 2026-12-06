import type { ScreenshotComparison } from "./compare-screenshots.ts";
import { imageFolder } from "./image-folder.ts";
import type { PagePair } from "./page-pairs.ts";
import type { ScreenWidth } from "./screens.ts";
import type { PageComparison } from "./visual-change-report.ts";

export type Shoot = (side: "before" | "after") => Promise<Buffer>;
export type CompareScreenshots = (before: Buffer, after: Buffer) => ScreenshotComparison;
export type PageResult = { comparison: PageComparison; images: Record<string, Buffer> };

function imagesIn(folder: string, images: Record<string, Buffer>): Record<string, Buffer> {
  return Object.fromEntries(Object.entries(images).map(([name, image]) => [`${folder}/${name}.png`, image]));
}

export async function comparePage(
  { page, kind }: PagePair,
  width: ScreenWidth,
  { shoot, compareScreenshots }: { shoot: Shoot; compareScreenshots: CompareScreenshots },
): Promise<PageResult> {
  const folder = imageFolder(page, width);
  if (kind === "new page") {
    return { comparison: { page, width, kind }, images: imagesIn(folder, { after: await shoot("after") }) };
  }
  if (kind === "removed page") {
    return { comparison: { page, width, kind }, images: imagesIn(folder, { before: await shoot("before") }) };
  }
  const [before, after] = [await shoot("before"), await shoot("after")];
  const { changedPixels, totalPixels, difference } = compareScreenshots(before, after);
  return {
    comparison: { page, width, kind: "compared", changedPixels, totalPixels },
    images: changedPixels > 0 ? imagesIn(folder, { before, after, difference }) : {},
  };
}
