import { describe, expect, test } from "bun:test";
import {
  backgroundBeside,
  drawnPseudoElements,
  graphicColorPairs,
  graphicsOverImagesOrGradients,
  propertiesSettingColor,
  visibleBorders,
} from "./controls-and-graphics.ts";

const plain = (color: string) => ({ color, image: "none" });

describe("backgroundBeside", () => {
  test("takes the nearest background that isn't transparent", () => {
    const layers = [plain("rgba(0, 0, 0, 0)"), plain("rgb(255, 235, 205)"), plain("rgb(255, 255, 255)")];

    expect(backgroundBeside(layers)).toEqual({ color: "#ffebcd" });
  });

  test("takes the page's white canvas where no element paints a background", () => {
    expect(backgroundBeside([plain("rgba(0, 0, 0, 0)")])).toEqual({ color: "#ffffff" });
  });

  test("composites a see-through background over the background behind it", () => {
    const layers = [plain("rgba(255, 0, 0, 0.5)"), plain("rgb(0, 0, 255)")];

    expect(backgroundBeside(layers)).toEqual({ color: "#800080" });
  });

  test("composites a see-through background over the page's white canvas", () => {
    expect(backgroundBeside([plain("rgba(0, 0, 0, 0.5)")])).toEqual({ color: "#808080" });
  });

  test("finds no single color where an image or gradient shows behind", () => {
    const layers = [plain("rgba(0, 0, 0, 0)"), { color: "rgba(0, 0, 0, 0)", image: "url(stage.jpg)" }, plain("white")];

    expect(backgroundBeside(layers)).toBe("image or gradient");
  });

  test("finds no single color where an image or gradient shows through a see-through background", () => {
    const layers = [plain("rgba(255, 255, 255, 0.5)"), { color: "white", image: "linear-gradient(red, blue)" }];

    expect(backgroundBeside(layers)).toBe("image or gradient");
  });

  test("ignores an image or gradient hidden behind an opaque background", () => {
    const layers = [plain("rgb(255, 235, 205)"), { color: "white", image: "url(stage.jpg)" }];

    expect(backgroundBeside(layers)).toEqual({ color: "#ffebcd" });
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

    expect(visibleBorders(sides)).toEqual([{ part: { border: ["bottom"] }, color: "rgb(226, 226, 226)" }]);
  });

  test("names a border drawn the same on all four sides once", () => {
    const side = { style: "solid", width: "1px", color: "rgb(130, 117, 96)" };

    expect(visibleBorders({ top: side, right: side, bottom: side, left: side })).toEqual([
      { part: { border: ["top", "right", "bottom", "left"] }, color: "rgb(130, 117, 96)" },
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

    expect(visibleBorders(sides)).toEqual([{ part: { border: ["bottom"] }, color: "rgb(238, 238, 238)" }]);
  });

  test("names the sides that share a color together", () => {
    const side = { style: "solid", width: "1px", color: "rgb(0, 0, 0)" };

    expect(visibleBorders({ top: side, right: noBorder, bottom: side, left: noBorder })).toEqual([
      { part: { border: ["top", "bottom"] }, color: "rgb(0, 0, 0)" },
    ]);
  });
});

const white = "rgb(255, 255, 255)";
const peach = "rgb(255, 235, 205)";
const line = { style: "solid", width: "1px", color: "rgb(226, 226, 226)" };
const fieldBorder = { top: noBorder, right: noBorder, bottom: line, left: noBorder };

describe("graphicColorPairs", () => {
  test("pairs a control's border with the background outside it, at 3:1", () => {
    const field = {
      selector: "#contact-email",
      drawnBy: { border: fieldBorder },
      layers: { ofElement: plain(white), behind: [plain(peach)] },
    };

    expect(graphicColorPairs("/contact/", [field])).toEqual([
      {
        page: "/contact/",
        selector: "#contact-email",
        part: { border: ["bottom"] },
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
      layers: { ofElement: plain(peach), behind: [plain(white)] },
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
      layers: { ofElement: plain(white), behind: [plain(peach)] },
    };

    expect(graphicColorPairs("/", [link])).toEqual([
      expect.objectContaining({
        state: "focus-visible",
        part: "outline",
        pair: { foreground: "#005fcc", background: "#ffebcd" },
      }),
    ]);
  });

  const iconOn = (shape: { fill: string; stroke: string; strokeWidth: string }) => ({
    selector: ".facebook > svg > path",
    drawnBy: { shape },
    layers: { ofElement: plain("rgba(0, 0, 0, 0)"), behind: [plain(peach)] },
  });

  test("pairs a shape's fill with the background behind it", () => {
    const icon = iconOn({ fill: "rgb(24, 119, 242)", stroke: "none", strokeWidth: "1px" });

    expect(graphicColorPairs("/", [icon]).map(({ part, pair }) => ({ part, pair }))).toEqual([
      { part: "fill", pair: { foreground: "#1877f2", background: "#ffebcd" } },
    ]);
  });

  test("pairs a shape's stroke with the background behind it", () => {
    const icon = iconOn({ fill: "none", stroke: "rgb(0, 0, 0)", strokeWidth: "1px" });

    expect(graphicColorPairs("/", [icon]).map(({ part, pair }) => ({ part, pair }))).toEqual([
      { part: "stroke", pair: { foreground: "#000000", background: "#ffebcd" } },
    ]);
  });

  test("leaves out a shape's stroke of no width", () => {
    const icon = iconOn({ fill: "none", stroke: "rgb(0, 0, 0)", strokeWidth: "0px" });

    expect(graphicColorPairs("/", [icon])).toEqual([]);
  });

  test("leaves out a shape's stroke of none", () => {
    const icon = iconOn({ fill: "none", stroke: "none", strokeWidth: "1px" });

    expect(graphicColorPairs("/", [icon])).toEqual([]);
  });

  test("leaves out a graphic over an image or gradient", () => {
    expect(graphicColorPairs("/", [iconOverPhoto])).toEqual([]);
  });
});

const photo = { color: "rgba(0, 0, 0, 0)", image: "url(stage.jpg)" };
const iconOverPhoto = {
  selector: ".hero > svg > path",
  drawnBy: { shape: { fill: "rgb(255, 255, 255)", stroke: "none", strokeWidth: "1px" } },
  layers: { ofElement: plain("rgba(0, 0, 0, 0)"), behind: [photo] },
};

describe("graphicsOverImagesOrGradients", () => {
  test("names each part a graphic draws over an image or gradient, for a person to review", () => {
    expect(graphicsOverImagesOrGradients("/", [iconOverPhoto])).toEqual([
      "/ .hero > svg > path fill: drawn over a background image or gradient, which no color check measures. " +
        "Whoever raises this Ratchet reviews it under DevTools' vision emulation and records what they saw in the pull request",
    ]);
  });

  test("names the element on its page as a failure line does, its state before its pseudo-element", () => {
    const tag = {
      selector: ".tag",
      state: "hover" as const,
      pseudoElement: "::after" as const,
      drawnBy: { border: fieldBorder },
      layers: { ofElement: plain("rgba(0, 0, 0, 0)"), behind: [photo] },
    };

    expect(graphicsOverImagesOrGradients("/", [tag])).toEqual([
      expect.stringMatching(/^\/ \.tag:hover::after border-bottom: /),
    ]);
  });

  test("leaves out a graphic over a single color", () => {
    const icon = { ...iconOverPhoto, layers: { ofElement: plain(white), behind: [photo] } };

    expect(graphicsOverImagesOrGradients("/", [icon])).toEqual([]);
  });
});

describe("propertiesSettingColor", () => {
  test("names the text color's property for text", () => {
    expect(propertiesSettingColor(undefined)).toEqual(["color"]);
  });

  test("names the properties that can set the color of each border side drawn", () => {
    expect(propertiesSettingColor({ border: ["top", "bottom"] })).toEqual([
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

const footerBefore = {
  element: 4,
  pseudoElement: "::before" as const,
  content: '""',
  display: "block",
  selectorsMatched: [],
};

describe("drawnPseudoElements", () => {
  test("keeps a displayed pseudo-element with content", () => {
    expect(drawnPseudoElements([footerBefore])).toEqual([{ element: 4, pseudoElement: "::before" }]);
  });

  test("leaves out a pseudo-element with no content", () => {
    expect(drawnPseudoElements([{ ...footerBefore, content: "none" }])).toEqual([]);
  });

  test("leaves out a pseudo-element with the normal content", () => {
    expect(drawnPseudoElements([{ ...footerBefore, content: "normal" }])).toEqual([]);
  });

  test("leaves out a pseudo-element that isn't displayed", () => {
    expect(drawnPseudoElements([{ ...footerBefore, display: "none" }])).toEqual([]);
  });

  test("leaves out a decorative shape on the list", () => {
    expect(drawnPseudoElements([{ ...footerBefore, selectorsMatched: [".site-footer"] }])).toEqual([]);
  });

  test("keeps a pseudo-element the list doesn't name on an element it does", () => {
    const footerAfter = { ...footerBefore, pseudoElement: "::after" as const, selectorsMatched: [".site-footer"] };

    expect(drawnPseudoElements([footerAfter])).toEqual([{ element: 4, pseudoElement: "::after" }]);
  });
});
