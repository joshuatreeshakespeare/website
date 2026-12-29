import { describe, expect, test } from "bun:test";
import type { PairOnPage } from "./color-blindness.ts";
import { colorBlindnessPictures } from "./color-blindness-pictures.ts";

const bandText = {
  page: "/about/",
  selector: ".band > p",
  pair: { foreground: "#c0392b", background: "#ffffff" },
  threshold: 4.5,
};

describe("colorBlindnessPictures", () => {
  const pseudoElementLines = {
    ...bandText,
    selector: ".mail-send > button",
    pseudoElement: "::before" as const,
    part: { border: ["top" as const] },
  };

  function pictureNames(pairOnPage: PairOnPage): string[] {
    return colorBlindnessPictures([{ pairOnPage, vision: "tritan", line: "" }]).map(({ fileName }) => fileName);
  }

  test("names a picture after the element on its page under each Vision pictured", () => {
    expect(pictureNames(bandText)).toEqual(["about-band-p-typical.png", "about-band-p-tritan.png"]);
  });

  test("names a picture after the pseudo-element that draws the graphic", () => {
    expect(pictureNames({ ...bandText, pseudoElement: "::before" })).toContain("about-band-p-before-typical.png");
  });

  test("names a picture after the part of the graphic it shows", () => {
    expect(pictureNames({ ...bandText, part: { border: ["top"] } })).toContain("about-band-p-border-top-typical.png");
  });

  test("names the pseudo-element before the part", () => {
    expect(pictureNames(pseudoElementLines)).toContain("about-mail-send-button-before-border-top-tritan.png");
  });
});
