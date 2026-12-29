import { describe, expect, test } from "bun:test";
import { textOverImagesOrGradients, textTheCssInserts } from "./unchecked-colors.ts";

const review =
  "Whoever raises this Ratchet reviews it under DevTools' vision emulation and records what they saw in the pull request";

function incompleteNode(messageKey: string) {
  return {
    target: [".hero", "h1"],
    any: [
      { id: "color-contrast", data: { fgColor: "#ffffff", bgColor: "", expectedContrastRatio: "3:1", messageKey } },
    ],
  };
}

describe("textOverImagesOrGradients", () => {
  test("names text axe can't check over a background image, for a person to review", () => {
    expect(textOverImagesOrGradients("/", [incompleteNode("bgImage")])).toEqual([
      `/ .hero h1: text over a background image or gradient, which axe can't check. ${review}`,
    ]);
  });

  test("names text axe can't check over a gradient", () => {
    expect(textOverImagesOrGradients("/", [incompleteNode("bgGradient")])).toHaveLength(1);
  });

  test("leaves out text axe can't check for another reason", () => {
    expect(textOverImagesOrGradients("/", [incompleteNode("bgOverlap")])).toEqual([]);
  });

  test("refuses text axe can't check without saying why", () => {
    const node = { target: ["h1"], any: [{ id: "color-contrast", data: { fgColor: "#ffffff" } }] };

    expect(() => textOverImagesOrGradients("/", [node])).toThrow("axe gave no reason it can't check h1");
  });
});

const quote = {
  element: { id: "", localName: "blockquote", classNames: ["pull", "wide"] },
  pseudoElement: "::before" as const,
  content: '"“"',
  display: "inline",
};

describe("textTheCssInserts", () => {
  test("names the text a pseudo-element inserts, for a person to review", () => {
    expect(textTheCssInserts("/", [quote])).toEqual([
      '/ blockquote.pull.wide::before: the CSS inserts "“", which no color check reads',
    ]);
  });

  test("names an element with an id by its id", () => {
    const element = { ...quote.element, id: "opening" };

    expect(textTheCssInserts("/", [{ ...quote, element }])).toEqual([
      '/ #opening::before: the CSS inserts "“", which no color check reads',
    ]);
  });

  test("leaves out an inserted image", () => {
    expect(textTheCssInserts("/", [{ ...quote, content: 'url("mask.svg")' }])).toEqual([]);
  });

  test("leaves out an empty string", () => {
    expect(textTheCssInserts("/", [{ ...quote, content: '""' }])).toEqual([]);
  });

  test("leaves out a pseudo-element with no content", () => {
    expect(textTheCssInserts("/", [{ ...quote, content: "none" }])).toEqual([]);
  });

  test("leaves out a pseudo-element with the normal content", () => {
    expect(textTheCssInserts("/", [{ ...quote, content: "normal" }])).toEqual([]);
  });

  test("leaves out a pseudo-element that isn't displayed", () => {
    expect(textTheCssInserts("/", [{ ...quote, display: "none" }])).toEqual([]);
  });
});
