import { describe, expect, test } from "bun:test";
import { elementOnPageText } from "./element-on-page.ts";

const field = { page: "/contact/", selector: "#email" };

describe("elementOnPageText", () => {
  test("names a border drawn on every side as the border", () => {
    const part = { border: ["top" as const, "right" as const, "bottom" as const, "left" as const] };

    expect(elementOnPageText({ ...field, part })).toBe("/contact/ #email border");
  });

  test("names each side of a border drawn on some sides", () => {
    expect(elementOnPageText({ ...field, part: { border: ["top", "bottom"] } })).toBe(
      "/contact/ #email border-top and border-bottom",
    );
  });

  test("names a shape's part as it is", () => {
    expect(elementOnPageText({ ...field, part: "fill" })).toBe("/contact/ #email fill");
  });
});
