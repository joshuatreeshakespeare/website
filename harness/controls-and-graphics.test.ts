import { describe, expect, test } from "bun:test";
import {
  backgroundBeside,
  graphicColorPairs,
  propertiesSettingColor,
  visibleBorders,
} from "./controls-and-graphics.ts";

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

const white = "rgb(255, 255, 255)";
const peach = "rgb(255, 235, 205)";
const line = { style: "solid", width: "1px", color: "rgb(226, 226, 226)" };
const fieldBorder = { top: noBorder, right: noBorder, bottom: line, left: noBorder };

describe("graphicColorPairs", () => {
  test("pairs a control's border with the background outside it, at 3:1", () => {
    const field = { selector: "#contact-email", drawnBy: { border: fieldBorder }, backgrounds: [white, peach] };

    expect(graphicColorPairs("/contact/", [field])).toEqual([
      {
        page: "/contact/",
        selector: "#contact-email",
        part: "border-bottom",
        pair: { foreground: "#e2e2e2", background: "#ffebcd" },
        threshold: 3,
      },
    ]);
  });

  test("pairs a pseudo-element's border with the background of the element it's drawn in", () => {
    const lines = {
      selector: ".mail-send > button",
      pseudoElement: "::before" as const,
      drawnBy: { border: fieldBorder },
      backgrounds: [peach, white],
    };

    expect(graphicColorPairs("/", [lines])).toEqual([
      expect.objectContaining({ pseudoElement: "::before", pair: { foreground: "#e2e2e2", background: "#ffebcd" } }),
    ]);
  });

  test("pairs a focus outline with the background outside the element, in its forced state", () => {
    const outline = { style: "auto", width: "1px", color: "rgb(0, 95, 204)" };
    const link = {
      selector: ".site-donate",
      state: "focus-visible" as const,
      drawnBy: { outline },
      backgrounds: [white, peach],
    };

    expect(graphicColorPairs("/", [link])).toEqual([
      expect.objectContaining({
        state: "focus-visible",
        part: "outline",
        pair: { foreground: "#005fcc", background: "#ffebcd" },
      }),
    ]);
  });

  test("pairs a shape's fill and its stroke with the background behind it", () => {
    const shape = { fill: "rgb(24, 119, 242)", stroke: "rgb(0, 0, 0)", strokeWidth: "1px" };
    const icon = { selector: ".facebook > svg > path", drawnBy: { shape }, backgrounds: ["rgba(0, 0, 0, 0)", peach] };

    expect(graphicColorPairs("/", [icon]).map(({ part, pair }) => ({ part, pair }))).toEqual([
      { part: "fill", pair: { foreground: "#1877f2", background: "#ffebcd" } },
      { part: "stroke", pair: { foreground: "#000000", background: "#ffebcd" } },
    ]);
  });

  test("leaves out a shape's fill or stroke that paints nothing", () => {
    const shape = { fill: "none", stroke: "rgb(0, 0, 0)", strokeWidth: "0px" };
    const icon = { selector: "svg > path", drawnBy: { shape }, backgrounds: [white] };

    expect(graphicColorPairs("/", [icon])).toEqual([]);
  });
});

describe("propertiesSettingColor", () => {
  test("names the text color's property for text", () => {
    expect(propertiesSettingColor(undefined)).toEqual(["color"]);
  });

  test("names the properties that can set the color of each border side drawn", () => {
    expect(propertiesSettingColor("border-top and border-bottom")).toEqual([
      "border",
      "border-color",
      "border-top",
      "border-top-color",
      "border-bottom",
      "border-bottom-color",
    ]);
  });

  test("names the properties that can set an outline's color", () => {
    expect(propertiesSettingColor("outline")).toEqual(["outline", "outline-color"]);
  });

  test("names the shape property a fill comes from", () => {
    expect(propertiesSettingColor("fill")).toEqual(["fill"]);
  });
});
