import { describe, expect, test } from "bun:test";
import { failuresChromiumLacks } from "./color-blindness-engine-differences.ts";

const bandText = {
  page: "/about/",
  selector: ".band > p",
  pair: { foreground: "#c0392b", background: "#ffffff" },
  threshold: 4.5,
};

describe("failuresChromiumLacks", () => {
  const grayText = {
    pairOnPage: { ...bandText, pair: { foreground: "#777777", background: "#ffffff" } },
    vision: "typical" as const,
    line: "/about/ .band > p: #777777 on #ffffff, typical + grayscale, 4.48:1, needs 4.5:1",
  };

  test("keeps a failing pair Chromium passes", () => {
    expect(failuresChromiumLacks([grayText], [])).toEqual([grayText]);
  });

  test("drops a failing pair Chromium also fails", () => {
    expect(failuresChromiumLacks([grayText], [grayText])).toEqual([]);
  });

  test("drops a failing pair Chromium also fails at a different ratio", () => {
    const chromiumGrayText = {
      pairOnPage: { ...grayText.pairOnPage, pair: { foreground: "#787878", background: "#ffffff" } },
      vision: "typical" as const,
      line: "/about/ .band > p: #787878 on #ffffff, typical + grayscale, 4.42:1, needs 4.5:1",
    };

    expect(failuresChromiumLacks([grayText], [chromiumGrayText])).toEqual([]);
  });

  test("keeps a failing pair Chromium fails under another Vision only", () => {
    expect(failuresChromiumLacks([grayText], [{ ...grayText, vision: "protan" }])).toEqual([grayText]);
  });
});
