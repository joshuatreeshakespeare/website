import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

export type ScreenshotComparison = { changedPixels: number; totalPixels: number; difference: Buffer };

const paddingColor = [255, 0, 255, 255];

function padTo(image: PNG, width: number, height: number): PNG {
  const padded = new PNG({ width, height });
  for (let offset = 0; offset < padded.data.length; offset += 4) {
    padded.data.set(paddingColor, offset);
  }
  PNG.bitblt(image, padded, 0, 0, image.width, image.height, 0, 0);
  return padded;
}

export function compareScreenshots(before: Buffer, after: Buffer): ScreenshotComparison {
  const [beforeImage, afterImage] = [PNG.sync.read(before), PNG.sync.read(after)];
  const width = Math.max(beforeImage.width, afterImage.width);
  const height = Math.max(beforeImage.height, afterImage.height);
  const difference = new PNG({ width, height });
  const changedPixels = pixelmatch(
    padTo(beforeImage, width, height).data,
    padTo(afterImage, width, height).data,
    difference.data,
    width,
    height,
  );
  return { changedPixels, totalPixels: width * height, difference: PNG.sync.write(difference) };
}
