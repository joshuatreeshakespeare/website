import { describe, expect, test } from "bun:test";
import { backgroundBeside } from "./controls-and-graphics.ts";

describe("backgroundBeside", () => {
  test("takes the nearest background that isn't transparent", () => {
    const backgrounds = ["rgba(0, 0, 0, 0)", "rgb(255, 235, 205)", "rgb(255, 255, 255)"];

    expect(backgroundBeside(backgrounds)).toBe("#ffebcd");
  });

  test("takes the page's white canvas where no element paints a background", () => {
    expect(backgroundBeside(["rgba(0, 0, 0, 0)"])).toBe("#ffffff");
  });
});
