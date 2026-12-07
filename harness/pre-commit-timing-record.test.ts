import { describe, expect, test } from "bun:test";
import { buildPreCommitTimingRecord, preCommitTimingRecordPath } from "./pre-commit-timing-record.ts";

const run = { commit: "656fc5d", branch: "check-timings", classification: "Developer change" } as const;

describe("buildPreCommitTimingRecord", () => {
  test("records every timed command of a passing run as a successful step", () => {
    const timedCommands = [
      { name: "check:bun", startedAt: "2026-12-06T10:00:00.000Z", durationMilliseconds: 42, exitCode: 0 },
      { name: "lint", startedAt: "2026-12-06T10:00:00.042Z", durationMilliseconds: 1800, exitCode: 0 },
    ];

    const record = buildPreCommitTimingRecord(run, timedCommands);

    expect(record).toEqual({
      ranIn: "pre-commit",
      commit: "656fc5d",
      branch: "check-timings",
      classification: "Developer change",
      outcome: "success",
      steps: [
        {
          name: "check:bun",
          job: "check:fast",
          startedAt: "2026-12-06T10:00:00.000Z",
          durationMilliseconds: 42,
          outcome: "success",
        },
        {
          name: "lint",
          job: "check:fast",
          startedAt: "2026-12-06T10:00:00.042Z",
          durationMilliseconds: 1800,
          outcome: "success",
        },
      ],
    });
  });

  test("a run that stops at a failing command has a failed outcome", () => {
    const record = buildPreCommitTimingRecord(run, failingRun);

    expect(record.outcome).toBe("failure");
  });

  test("a failing run's record names the failed step", () => {
    const record = buildPreCommitTimingRecord(run, failingRun);

    expect(record.steps.at(-1)).toEqual({
      name: "typecheck",
      job: "check:fast",
      startedAt: "2026-12-06T10:00:00.042Z",
      durationMilliseconds: 2500,
      outcome: "failure",
    });
  });
});

describe("preCommitTimingRecordPath", () => {
  test("names a pre-commit Timing record by its time with dashes in place of colons", () => {
    const time = new Date("2026-12-07T18:04:09.123Z");
    const path = preCommitTimingRecordPath(time);
    expect(path).toBe(".timings/pre-commit-2026-12-07T18-04-09.123Z.json");
  });
});

const failingRun = [
  { name: "check:bun", startedAt: "2026-12-06T10:00:00.000Z", durationMilliseconds: 42, exitCode: 0 },
  { name: "typecheck", startedAt: "2026-12-06T10:00:00.042Z", durationMilliseconds: 2500, exitCode: 2 },
];
