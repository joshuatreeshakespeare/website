import { describe, expect, test } from "bun:test";
import { contrastRatioWithColorBlindness } from "./color-blindness.ts";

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
