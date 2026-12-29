import { describe, expect, test } from "bun:test";
import { ratchetFailure } from "./ratchet.ts";

describe("ratchetFailure", () => {
  test("fails a count above the level, listing what it counted", () => {
    expect(ratchetFailure(1, ["/ .first", "/about/ .second"])).toBe(
      "2 counted, above the Ratchet of 1:\n/ .first\n/about/ .second",
    );
  });

  test("passes a count at the level", () => {
    expect(ratchetFailure(2, ["/ .first", "/about/ .second"])).toBeUndefined();
  });

  test("fails a count below the level, naming the level to write", () => {
    expect(ratchetFailure(3, ["/ .first"])).toBe(
      "1 counted, below the Ratchet of 3: write 1 as its Ratchet in BARS.md, so the level only comes down",
    );
  });
});
