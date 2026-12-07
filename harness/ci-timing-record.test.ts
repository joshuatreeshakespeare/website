import { describe, expect, test } from "bun:test";
import { buildCiTimingRecord, type RunView, type RunViewStep } from "./ci-timing-record.ts";

function runView(steps: RunViewStep[]): RunView {
  return {
    headSha: "f64e107d0c967d3d3197dbb953c58c30638103f4",
    headBranch: "check-timings",
    jobs: [{ name: "fast", status: "completed", steps }],
  };
}

describe("buildCiTimingRecord", () => {
  test("records each step of a passing run with its job, start, duration and outcome", () => {
    const passingRun = runView([
      {
        name: "Run bun run lint",
        status: "completed",
        conclusion: "success",
        startedAt: "2026-12-06T06:18:41Z",
        completedAt: "2026-12-06T06:18:44Z",
      },
    ]);

    const record = buildCiTimingRecord(passingRun, "Developer change");

    expect(record).toEqual({
      ranIn: "ci",
      commit: "f64e107d0c967d3d3197dbb953c58c30638103f4",
      branch: "check-timings",
      classification: "Developer change",
      outcome: "success",
      steps: [
        {
          name: "Run bun run lint",
          job: "fast",
          startedAt: "2026-12-06T06:18:41Z",
          durationMilliseconds: 3000,
          outcome: "success",
        },
      ],
    });
  });
});
