import { describe, expect, test } from "bun:test";
import { tempLeftoversRefusal, unitTestsExitCode } from "./temp-leftovers.ts";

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

describe("unitTestsExitCode", () => {
  test("passes a clean run", () => {
    expect(unitTestsExitCode(0, [])).toBe(0);
  });

  test("keeps the code of a run whose tests failed", () => {
    expect(unitTestsExitCode(2, [])).toBe(2);
  });

  test("fails a run whose tests passed but left temp folders", () => {
    expect(unitTestsExitCode(0, ["content-def456"])).toBe(1);
  });

  test("keeps a failed run's code even when it left temp folders", () => {
    expect(unitTestsExitCode(2, ["content-def456"])).toBe(2);
  });
});
