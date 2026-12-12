import { describe, expect, test } from "bun:test";
import { backgroundBeside, visibleBorders } from "./controls-and-graphics.ts";

describe("backgroundBeside", () => {
  test("takes the nearest background that isn't transparent", () => {
    const backgrounds = ["rgba(0, 0, 0, 0)", "rgb(255, 235, 205)", "rgb(255, 255, 255)"];

    expect(backgroundBeside(backgrounds)).toBe("#ffebcd");
  });

  test("takes the page's white canvas where no element paints a background", () => {
    expect(backgroundBeside(["rgba(0, 0, 0, 0)"])).toBe("#ffffff");
  });
});

const noBorder = { style: "none", width: "0px", color: "rgb(0, 0, 0)" };

describe("visibleBorders", () => {
  test("names each side that draws a border", () => {
    const sides = {
      top: noBorder,
      right: noBorder,
      bottom: { style: "solid", width: "1px", color: "rgb(226, 226, 226)" },
      left: noBorder,
    };

    expect(visibleBorders(sides)).toEqual([{ part: "border-bottom", color: "rgb(226, 226, 226)" }]);
  });

  test("names a border drawn the same on all four sides once", () => {
    const side = { style: "solid", width: "1px", color: "rgb(130, 117, 96)" };

    expect(visibleBorders({ top: side, right: side, bottom: side, left: side })).toEqual([
      { part: "border", color: "rgb(130, 117, 96)" },
    ]);
  });

  test("leaves out a transparent side", () => {
    const transparent = { style: "solid", width: "26px", color: "rgba(0, 0, 0, 0)" };
    const sides = {
      top: noBorder,
      right: transparent,
      bottom: { style: "solid", width: "24px", color: "rgb(238, 238, 238)" },
      left: transparent,
    };

    expect(visibleBorders(sides)).toEqual([{ part: "border-bottom", color: "rgb(238, 238, 238)" }]);
  });

  test("names the sides that share a color together", () => {
    const side = { style: "solid", width: "1px", color: "rgb(0, 0, 0)" };

    expect(visibleBorders({ top: side, right: noBorder, bottom: side, left: noBorder })).toEqual([
      { part: "border-top and border-bottom", color: "rgb(0, 0, 0)" },
    ]);
  });
});
