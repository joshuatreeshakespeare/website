import { describe, expect, test } from "bun:test";
import { PNG } from "pngjs";
import { compareScreenshots } from "./compare-screenshots.ts";

function whiteImage(width: number, height: number): Buffer {
  const image = new PNG({ width, height });
  image.data.fill(255);
  return PNG.sync.write(image);
}

describe("compareScreenshots", () => {
  test("finds no changed pixels between matching screenshots", () => {
    const { changedPixels } = compareScreenshots(whiteImage(4, 3), whiteImage(4, 3));

    expect(changedPixels).toBe(0);
  });

  test("counts the rows a taller page adds as changed", () => {
    const { changedPixels } = compareScreenshots(whiteImage(4, 3), whiteImage(4, 5));

    expect(changedPixels).toBe(8);
  });

  test("measures the page at the taller screenshot's size", () => {
    const { totalPixels } = compareScreenshots(whiteImage(4, 5), whiteImage(4, 3));

    expect(totalPixels).toBe(20);
  });

  test("draws the difference at the taller screenshot's size", () => {
    const { difference } = compareScreenshots(whiteImage(4, 3), whiteImage(4, 5));

    expect(PNG.sync.read(difference).height).toBe(5);
  });
});
