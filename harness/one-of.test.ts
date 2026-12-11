import { describe, expect, test } from "bun:test";
import { oneOf } from "./one-of.ts";

describe("oneOf", () => {
  test("joins the choices with commas and or before the last", () => {
    expect(oneOf(["Every change", "Developer change only", "Weekly on main"])).toBe(
      "Every change, Developer change only or Weekly on main",
    );
  });
});
