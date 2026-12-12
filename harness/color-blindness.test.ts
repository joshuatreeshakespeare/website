import { describe, expect, test } from "bun:test";
import {
  colorBlindnessFailureLine,
  colorBlindnessFailures,
  contrastRatioWithColorBlindness,
  thresholdAxeAssigned,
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
