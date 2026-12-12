import { describe, expect, test } from "bun:test";
import { findFocusOrderProblems } from "./focus-order.ts";

const readingOrder = ["skip link", "logo", "menu", "footer link"];

describe("findFocusOrderProblems", () => {
  test("finds none in a walk that reaches each element in reading order before leaving the page", () => {
    const walk = { focused: readingOrder, leftThePage: true };

    expect(findFocusOrderProblems(readingOrder, walk)).toEqual([]);
  });

  test("names an element Tab never reaches", () => {
    const walk = { focused: ["skip link", "logo", "footer link"], leftThePage: true };

    expect(findFocusOrderProblems(readingOrder, walk)).toContain('Tab never reaches "menu"');
  });

  test("names only the unreached element when the rest keep reading order", () => {
    const walk = { focused: ["skip link", "logo", "footer link"], leftThePage: true };

    expect(findFocusOrderProblems(readingOrder, walk)).toEqual(['Tab never reaches "menu"']);
  });

  test("names where Tab first leaves reading order", () => {
    const walk = { focused: ["skip link", "menu", "logo", "footer link"], leftThePage: true };

    expect(findFocusOrderProblems(readingOrder, walk)).toEqual([
      'Tab moves from "skip link" to "menu", but reading order puts "logo" next',
    ]);
  });

  test("names the top of the page when the first Tab leaves reading order", () => {
    const walk = { focused: ["menu", "skip link", "logo", "footer link"], leftThePage: true };

    expect(findFocusOrderProblems(readingOrder, walk)).toEqual([
      'Tab moves from the top of the page to "menu", but reading order puts "skip link" next',
    ]);
  });

  test("names where focus gets stuck when Tab never leaves the page", () => {
    const walk = { focused: ["skip link", "logo", "menu", "footer link", "menu"], leftThePage: false };

    expect(findFocusOrderProblems(readingOrder, walk)).toEqual([
      'Focus is stuck: Tab moves from "footer link" back to "menu" instead of leaving the page',
    ]);
  });
});
