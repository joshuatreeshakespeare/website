import { describe, expect, test } from "bun:test";
import {
  colorBlindnessFailureLine,
  colorBlindnessFailures,
  colorBlindnessPictures,
  contrastRatioWithColorBlindness,
  failureLineToTheFix,
  failuresChromiumLacks,
  linkFailures,
  thresholdAxeAssigned,
  variableOfColor,
  type PairOnPage,
} from "./color-blindness.ts";

const redOnWhite = { foreground: "#ff0000", background: "#ffffff" };

describe("contrastRatioWithColorBlindness", () => {
  test("applies Machado's full protan matrix in linear light", () => {
    expect(contrastRatioWithColorBlindness(redOnWhite, "protan", 1)).toBeCloseTo(6.392, 3);
  });

  test("applies the matrix to linear channels, not gamma-encoded ones", () => {
    const brickOnWhite = { foreground: "#c0392b", background: "#ffffff" };

    expect(contrastRatioWithColorBlindness(brickOnWhite, "protan", 1)).toBeCloseTo(7.261, 3);
  });

  test("applies the matrix of the Severity asked for", () => {
    expect(contrastRatioWithColorBlindness(redOnWhite, "protan", 0.6)).toBeCloseTo(5.151, 3);
  });

  test("applies Machado's deutan matrix for deutan", () => {
    expect(contrastRatioWithColorBlindness(redOnWhite, "deutan", 1)).toBeCloseTo(3.197, 3);
  });

  test("clips channels the tritan matrix pushes past the display's range", () => {
    expect(contrastRatioWithColorBlindness(redOnWhite, "tritan", 1)).toBeCloseTo(3.993, 3);
  });

  test("measures the same ratio whichever color is lighter", () => {
    const whiteOnRed = { foreground: "#ffffff", background: "#ff0000" };

    expect(contrastRatioWithColorBlindness(whiteOnRed, "protan", 1)).toBeCloseTo(6.392, 3);
  });
});

const bandText = {
  page: "/about/",
  selector: ".band > p",
  pair: { foreground: "#c0392b", background: "#ffffff" },
  threshold: 4.5,
};

function stepsWithRatios(ratios: number[]) {
  return ratios.map((ratio, index) => ({ severity: (index + 1) / 10, ratio }));
}

const failingAtFullSeverity = stepsWithRatios([5, 5, 5, 5, 5, 5, 5, 5, 5, 3.8]);

describe("colorBlindnessFailureLine", () => {
  test("starts with the element on its page", () => {
    expect(colorBlindnessFailureLine(bandText, "protan", failingAtFullSeverity)).toStartWith("/about/ .band > p:");
  });

  test("names the pair's colors", () => {
    expect(colorBlindnessFailureLine(bandText, "protan", failingAtFullSeverity)).toContain(": #c0392b on #ffffff,");
  });

  test("names the Kind with its failing Severity", () => {
    expect(colorBlindnessFailureLine(bandText, "protan", failingAtFullSeverity)).toContain(", protan 1.0,");
  });

  test("names the worst ratio at its Severity", () => {
    expect(colorBlindnessFailureLine(bandText, "protan", failingAtFullSeverity)).toContain(", worst 3.8:1 at 1.0,");
  });

  test("ends with the threshold the pair needs", () => {
    expect(colorBlindnessFailureLine(bandText, "protan", failingAtFullSeverity)).toEndWith(", needs 4.5:1");
  });

  test("gives no line for a pair that meets its threshold at every Severity", () => {
    const steps = stepsWithRatios([5, 5, 5, 5, 5, 5, 5, 5, 5, 4.5]);

    expect(colorBlindnessFailureLine(bandText, "protan", steps)).toBeUndefined();
  });

  test("fails a ratio just under the threshold, without rounding it up", () => {
    const steps = stepsWithRatios([5, 5, 5, 5, 5, 5, 5, 5, 5, 4.499]);

    expect(colorBlindnessFailureLine(bandText, "protan", steps)).toContain("worst 4.49:1 at 1.0, needs 4.5:1");
  });

  test("joins neighboring failing Severity steps into a range", () => {
    const steps = stepsWithRatios([5, 5, 5, 5, 5, 4, 4, 4, 4, 4]);

    expect(colorBlindnessFailureLine(bandText, "protan", steps)).toContain("protan 0.6–1.0,");
  });

  test("lists failing Severity steps that aren't neighbors as separate ranges", () => {
    const steps = stepsWithRatios([5, 4, 5, 5, 5, 4, 4, 4, 4, 4]);

    expect(colorBlindnessFailureLine(bandText, "protan", steps)).toContain("protan 0.2, 0.6–1.0,");
  });

  test("names the Severity step with the worst ratio", () => {
    const steps = stepsWithRatios([5, 5, 5, 5, 3.2, 3.9, 5, 5, 5, 5]);

    expect(colorBlindnessFailureLine(bandText, "deutan", steps)).toContain("worst 3.2:1 at 0.5,");
  });

  test("names the state the element was forced into", () => {
    const hoveredButton = { ...bandText, selector: ".mail-send > button", state: "hover" as const };

    expect(colorBlindnessFailureLine(hoveredButton, "protan", stepsWithRatios([3.8]))).toStartWith(
      "/about/ .mail-send > button:hover: #c0392b on #ffffff, protan 0.1,",
    );
  });

  test("names the part of a control or graphic the color draws", () => {
    const fieldBorder = { ...bandText, selector: "#contact-email", part: { border: ["bottom" as const] } };

    expect(colorBlindnessFailureLine(fieldBorder, "protan", stepsWithRatios([2.8]))).toStartWith(
      "/about/ #contact-email border-bottom: #c0392b on #ffffff, protan 0.1,",
    );
  });

  test("names the pseudo-element that draws a graphic after the state", () => {
    const line = { ...bandText, selector: "button", state: "hover" as const, pseudoElement: "::before" as const };

    expect(colorBlindnessFailureLine(line, "protan", stepsWithRatios([2.8]))).toStartWith(
      "/about/ button:hover::before: #c0392b on #ffffff, protan 0.1,",
    );
  });
});

describe("colorBlindnessFailures", () => {
  test("checks each Kind at every Severity step from 0.1 to 1.0", () => {
    const redOnBlack = {
      page: "/",
      selector: "h1",
      pair: { foreground: "#ff0000", background: "#000000" },
      threshold: 4.5,
    };

    expect(colorBlindnessFailures([redOnBlack])).toEqual([
      {
        pairOnPage: redOnBlack,
        vision: "protan",
        line: "/ h1: #ff0000 on #000000, protan 0.4–1.0, worst 3.28:1 at 1.0, needs 4.5:1",
      },
    ]);
  });

  test("checks Typical color vision, which also covers Grayscale", () => {
    const grayOnWhite = {
      page: "/",
      selector: "p",
      pair: { foreground: "#777777", background: "#ffffff" },
      threshold: 4.5,
    };

    expect(colorBlindnessFailures([grayOnWhite])).toContainEqual({
      pairOnPage: grayOnWhite,
      vision: "typical",
      line: "/ p: #777777 on #ffffff, typical + grayscale, 4.47:1, needs 4.5:1",
    });
  });
});

const bandTextFailure = {
  pairOnPage: bandText,
  vision: "protan" as const,
  line: "/about/ .band > p: #c0392b on #ffffff, protan 1.0, worst 3.8:1 at 1.0, needs 4.5:1",
};

const bandTextDetails = {
  text: "Our story",
  foregroundRule: { file: "static/css/site.css", line: 120 },
  backgroundRule: { file: "static/css/site.css", line: 88 },
};

const changePreview = "https://joshuatreeshakespeare.github.io/website-previews/pr-124/";

describe("failureLineToTheFix", () => {
  test("links to the flagged text on the page's Change preview", () => {
    expect(failureLineToTheFix(bandTextFailure, bandTextDetails, changePreview)).toEndWith(
      "; https://joshuatreeshakespeare.github.io/website-previews/pr-124/about/#:~:text=Our%20story",
    );
  });

  test("names the stylesheet line of the rule that sets each of the pair's colors", () => {
    expect(failureLineToTheFix(bandTextFailure, bandTextDetails, changePreview)).toContain(
      "needs 4.5:1; color from static/css/site.css:120, background from static/css/site.css:88;",
    );
  });

  test("names the stylesheet line of the rule that sets a link's surrounding text color", () => {
    const linkFailure = { ...bandTextFailure, pairOnPage: { ...bandText, surroundingText: ".band > p" } };

    expect(failureLineToTheFix(linkFailure, bandTextDetails, changePreview)).toContain(
      "color from static/css/site.css:120, the text's color from static/css/site.css:88;",
    );
  });

  test("names the stylesheet line that sets the value of the CSS variable a color comes from", () => {
    const variable = { name: "--link", file: "static/css/site.css", line: 74 };
    const details = { ...bandTextDetails, foregroundRule: { file: "static/css/site.css", line: 97, variable } };

    expect(failureLineToTheFix(bandTextFailure, details, changePreview)).toContain(
      "color from static/css/site.css:97 (--link set at static/css/site.css:74), background from",
    );
  });

  test("names the browser's default for a color no rule sets", () => {
    const details = { ...bandTextDetails, backgroundRule: undefined };

    expect(failureLineToTheFix(bandTextFailure, details, changePreview)).toContain(
      "background from the browser's default;",
    );
  });

  test("names the attribute that sets a shape's color", () => {
    const iconFailure = { ...bandTextFailure, pairOnPage: { ...bandText, part: "fill" as const } };
    const details = { ...bandTextDetails, foregroundRule: "attribute" as const };

    expect(failureLineToTheFix(iconFailure, details, changePreview)).toContain("color from its fill attribute,");
  });

  test("links to the page itself when the flagged element has no text", () => {
    const details = { ...bandTextDetails, text: "" };

    expect(failureLineToTheFix(bandTextFailure, details, changePreview)).toEndWith(
      "; https://joshuatreeshakespeare.github.io/website-previews/pr-124/about/",
    );
  });

  test("leaves the link out without a Change preview, since the line names the page's path", () => {
    expect(failureLineToTheFix(bandTextFailure, bandTextDetails, undefined)).toBe(
      "/about/ .band > p: #c0392b on #ffffff, protan 1.0, worst 3.8:1 at 1.0, needs 4.5:1; " +
        "color from static/css/site.css:120, background from static/css/site.css:88",
    );
  });
});

describe("variableOfColor", () => {
  test("reads the CSS variable a declared color comes from", () => {
    expect(variableOfColor("1px solid var(--link)")).toBe("--link");
  });

  test("reads no CSS variable from a color declared outright", () => {
    expect(variableOfColor("rgb(130 117 96)")).toBeUndefined();
  });
});

describe("thresholdAxeAssigned", () => {
  test("reads the threshold axe assigned a pair of normal text", () => {
    expect(thresholdAxeAssigned("4.5:1")).toBe(4.5);
  });

  test("reads the threshold axe assigned a pair of large text", () => {
    expect(thresholdAxeAssigned("3:1")).toBe(3);
  });

  test("refuses a threshold that isn't a WCAG AA contrast threshold", () => {
    expect(() => thresholdAxeAssigned("7:1")).toThrow('axe assigned the threshold "7:1", which isn\'t 4.5:1 or 3:1');
  });
});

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
