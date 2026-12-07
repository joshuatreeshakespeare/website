import { describe, expect, test } from "bun:test";
import { requiredEnvironment } from "./required-environment.ts";

describe("requiredEnvironment", () => {
  test("reads a variable that is set", () => {
    const environment = { GITHUB_RUN_ID: "47758957111" };
    const runId = requiredEnvironment(environment, "GITHUB_RUN_ID", "A CI Timing record");
    expect(runId).toBe("47758957111");
  });

  test("names what needs a variable that isn't set", () => {
    const environment = {};
    const reading = () => requiredEnvironment(environment, "GITHUB_RUN_ID", "A CI Timing record");
    expect(reading).toThrow("A CI Timing record needs GITHUB_RUN_ID, and it isn't set");
  });
});
