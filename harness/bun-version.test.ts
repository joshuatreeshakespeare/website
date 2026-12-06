import { describe, expect, test } from "bun:test";
import { compareBunVersion } from "./bun-version.ts";

describe("compareBunVersion", () => {
  test("reports a match when the running Bun is the pinned version", () => {
    const comparison = compareBunVersion("1.4.5\n", "1.4.5");

    expect(comparison).toEqual({ matches: true });
  });

  test("reports a mismatch naming the pinned and the running versions", () => {
    const comparison = compareBunVersion("1.4.5\n", "1.3.9");

    expect(comparison).toEqual({
      matches: false,
      message: "Bun 1.3.9 is running, but .bun-version pins 1.4.5. Install Bun 1.4.5.",
    });
  });
});
