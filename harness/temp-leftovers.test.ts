import { describe, expect, test } from "bun:test";
import { tempLeftoversRefusal } from "./temp-leftovers.ts";

describe("tempLeftoversRefusal", () => {
  test("accepts a run that left no temp folders", () => {
    const refusal = tempLeftoversRefusal([]);

    expect(refusal).toBeUndefined();
  });

  test("names each temp folder a run left behind", () => {
    const refusal = tempLeftoversRefusal(["stand-in-release-abc123", "content-def456"]);

    expect(refusal).toBe(
      "The unit tests left 2 temp folders behind: stand-in-release-abc123, content-def456. Make each test remove what it makes, as harness/scratch-folders.ts does.",
    );
  });
});
