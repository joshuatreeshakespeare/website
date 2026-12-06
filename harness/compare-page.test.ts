import { describe, expect, test } from "bun:test";
import { comparePage, type Shoot } from "./compare-page.ts";

const shoot: Shoot = async (side) => Buffer.from(side);

function compareWith(changedPixels: number) {
  return () => ({ changedPixels, totalPixels: 1000, difference: Buffer.from("difference") });
}

describe("comparePage", () => {
  test("keeps only the after image of a new page", async () => {
    const { images } = await comparePage({ page: "/workshop/", kind: "new page" }, "mobile", {
      shoot,
      compareScreenshots: compareWith(0),
    });

    expect(images).toEqual({ "mobile/workshop/after.png": Buffer.from("after") });
  });

  test("keeps only the before image of a removed page", async () => {
    const { images } = await comparePage({ page: "/workshop/", kind: "removed page" }, "mobile", {
      shoot,
      compareScreenshots: compareWith(0),
    });

    expect(images).toEqual({ "mobile/workshop/before.png": Buffer.from("before") });
  });

  test("marks a page only the change has as a new page", async () => {
    const { comparison } = await comparePage({ page: "/workshop/", kind: "new page" }, "mobile", {
      shoot,
      compareScreenshots: compareWith(0),
    });

    expect(comparison).toEqual({ page: "/workshop/", width: "mobile", kind: "new page" });
  });

  test("counts the changed pixels of a page on both sites", async () => {
    const { comparison } = await comparePage({ page: "/about/", kind: "on both sites" }, "desktop", {
      shoot,
      compareScreenshots: compareWith(25),
    });

    expect(comparison).toEqual({
      page: "/about/",
      width: "desktop",
      kind: "on both sites",
      changedPixels: 25,
      totalPixels: 1000,
    });
  });

  test("keeps the before, after and difference images of a changed page", async () => {
    const { images } = await comparePage({ page: "/about/", kind: "on both sites" }, "desktop", {
      shoot,
      compareScreenshots: compareWith(25),
    });

    expect(images).toEqual({
      "desktop/about/before.png": Buffer.from("before"),
      "desktop/about/after.png": Buffer.from("after"),
      "desktop/about/difference.png": Buffer.from("difference"),
    });
  });

  test("keeps no images of an unchanged page", async () => {
    const { images } = await comparePage({ page: "/about/", kind: "on both sites" }, "desktop", {
      shoot,
      compareScreenshots: compareWith(0),
    });

    expect(images).toEqual({});
  });
});
