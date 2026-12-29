import { describe, expect, test } from "bun:test";
import { failureLineToTheFix, variableOfColor } from "./failure-line-to-the-fix.ts";

const bandText = {
  page: "/about/",
  selector: ".band > p",
  pair: { foreground: "#c0392b", background: "#ffffff" },
  threshold: 4.5,
};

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
