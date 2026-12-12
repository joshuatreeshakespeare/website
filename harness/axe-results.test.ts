import { describe, expect, test } from "bun:test";
import { colorContrastDataOf, selectorOf } from "./axe-results.ts";

describe("selectorOf", () => {
  test("joins the parts of axe's target into one selector", () => {
    expect(selectorOf({ target: [".band", "p > a"] })).toBe(".band p > a");
  });
});

const colorContrastData = { fgColor: "#c0392b", bgColor: "#ffffff", expectedContrastRatio: "4.5:1" };

describe("colorContrastDataOf", () => {
  test("reads the data of the color-contrast check axe ran on a node", () => {
    const node = { target: ["p"], any: [{ id: "color-contrast", data: colorContrastData }] };

    expect(colorContrastDataOf(node)).toEqual(colorContrastData);
  });

  test("refuses a node axe ran no color-contrast check on", () => {
    const node = { target: ["p"], any: [{ id: "link-in-text-block", data: null }] };

    expect(() => colorContrastDataOf(node)).toThrow("axe ran no color-contrast check on p");
  });
});
