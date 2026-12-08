import { describe, expect, test } from "bun:test";
import { runOutcome, type StepOutcome, type TimingStep } from "./timing-record.ts";

function step(outcome: StepOutcome): TimingStep {
  return { name: "lint", job: "fast", startedAt: "2026-12-07T05:43:05Z", durationMilliseconds: 1200, outcome };
}

describe("runOutcome", () => {
  test("a run with a failed step fails", () => {
    const steps = [step("success"), step("failure"), step("skipped")];
    const outcome = runOutcome(steps);
    expect(outcome).toBe("failure");
  });

  test("a run whose steps passed or were skipped succeeds", () => {
    const steps = [step("success"), step("skipped")];
    const outcome = runOutcome(steps);
    expect(outcome).toBe("success");
  });
});
