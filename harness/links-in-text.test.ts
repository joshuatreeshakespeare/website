import { describe, expect, test } from "bun:test";
import { linkFailures } from "./links-in-text.ts";

const linkInText = {
  page: "/about/",
  selector: ".band-story p > a",
  surroundingText: ".band-story p",
  colors: { link: "#c0392b", text: "#1b1b1b" },
  cues: { rest: false, hover: true, "focus-visible": true },
};

describe("linkFailures", () => {
  test("writes a line for each Kind under which a link without a cue falls below 3:1 beside its text", () => {
    expect(linkFailures(linkInText).map(({ line }) => line)).toEqual([
      "/about/ .band-story p > a: #c0392b beside the text's #1b1b1b, protan 0.3–1.0, worst 2.37:1 at 1.0, " +
        "needs 3:1 or a non-color cue",
    ]);
  });

  test("checks a link without a cue under Typical color vision, which also covers Grayscale", () => {
    const subtleLink = { ...linkInText, colors: { link: "#827560", text: "#5e5e5e" } };

    expect(linkFailures(subtleLink).map(({ line }) => line)).toContain(
      "/about/ .band-story p > a: #827560 beside the text's #5e5e5e, typical + grayscale, 1.43:1, " +
        "needs 3:1 or a non-color cue",
    );
  });

  test("passes a link with a non-color cue at rest, whatever its colors", () => {
    const underlinedLink = { ...linkInText, cues: { ...linkInText.cues, rest: true } };

    expect(linkFailures(underlinedLink)).toEqual([]);
  });

  test("writes a line of its own for a link without a cue that gains none on hover", () => {
    const linkWithoutHoverCue = { ...linkInText, cues: { ...linkInText.cues, hover: false } };

    expect(linkFailures(linkWithoutHoverCue).map(({ line }) => line)).toContain(
      "/about/ .band-story p > a:hover: #c0392b beside the text's #1b1b1b, no non-color cue, " +
        "needs one since color alone sets it apart",
    );
  });

  test("writes a line of its own for a link without a cue that gains none on focus", () => {
    const linkWithoutFocusCue = { ...linkInText, cues: { ...linkInText.cues, "focus-visible": false } };

    expect(linkFailures(linkWithoutFocusCue).map(({ line }) => line)).toContain(
      "/about/ .band-story p > a:focus-visible: #c0392b beside the text's #1b1b1b, no non-color cue, " +
        "needs one since color alone sets it apart",
    );
  });
});
