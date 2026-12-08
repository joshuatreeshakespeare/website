import { describe, expect, test } from "bun:test";
import {
  buildCiTimingRecord,
  ciTimingRecordPath,
  classificationArgument,
  type RunView,
  type RunViewJob,
  type RunViewStep,
} from "./ci-timing-record.ts";

function runView(steps: RunViewStep[]): RunView {
  return runViewOfJobs([{ name: "fast", status: "completed", steps }]);
}

function runViewOfJobs(jobs: RunViewJob[]): RunView {
  return { headSha: "f64e107d0c967d3d3197dbb953c58c30638103f4", headBranch: "check-timings", jobs };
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

  test("marks a skipped step skipped", () => {
    const run = runView([runViewStep("Run bun run typecheck", "skipped")]);

    const record = buildCiTimingRecord(run, "Developer change");

    expect(record.steps[0]?.outcome).toBe("skipped");
  });

  test("marks a failed step failed", () => {
    const run = runView([runViewStep("Run bun run lint", "failure")]);

    const record = buildCiTimingRecord(run, "Developer change");

    expect(record.steps[0]?.outcome).toBe("failure");
  });

  test("a run with a failed step has a failed outcome", () => {
    const run = runView([runViewStep("Run bun run lint", "failure"), runViewStep("Run bun test", "skipped")]);

    const record = buildCiTimingRecord(run, "Developer change");

    expect(record.outcome).toBe("failure");
  });

  test("leaves out the job still running, which is the job reading the run", () => {
    const run = runViewOfJobs([
      { name: "fast", status: "completed", steps: [runViewStep("Run bun run lint", "success")] },
      { name: "checks", status: "in_progress", steps: [runViewStep("Set up job", "success")] },
    ]);

    const record = buildCiTimingRecord(run, "Developer change");

    expect(record.steps.map((each) => each.job)).toEqual(["fast"]);
  });

  test("leaves out the classification when the change was never classified", () => {
    const run = runView([runViewStep("Classify the change", "failure")]);

    const record = buildCiTimingRecord(run, undefined);

    expect(record).not.toHaveProperty("classification");
  });

  test("gives a step that never started no duration", () => {
    const neverStarted = { ...runViewStep("Run bun run test:site", "skipped"), startedAt: "", completedAt: "" };
    const record = buildCiTimingRecord(runView([neverStarted]), "Developer change");
    expect(record.steps[0]?.durationMilliseconds).toBe(0);
  });

  test("gives a step that started but has gh's unset completion time no duration", () => {
    const neverCompleted = {
      ...runViewStep("Run bun run test:site", "cancelled"),
      completedAt: "0001-01-01T00:00:00Z",
    };
    const record = buildCiTimingRecord(runView([neverCompleted]), "Developer change");
    expect(record.steps[0]?.durationMilliseconds).toBe(0);
  });
});

describe("classificationArgument", () => {
  test("leaves a run unclassified when the argument is empty", () => {
    const argument = "";
    const classification = classificationArgument(argument);
    expect(classification).toBeUndefined();
  });

  test("reads a change kind from the argument", () => {
    const argument = "Content change";
    const classification = classificationArgument(argument);
    expect(classification).toBe("Content change");
  });

  test("rejects an argument that isn't a change kind", () => {
    const argument = "Docs change";
    const reading = () => classificationArgument(argument);
    expect(reading).toThrow('A CI Timing record\'s classification is a change kind or empty, not "Docs change"');
  });
});

describe("ciTimingRecordPath", () => {
  test("names a CI Timing record by its run in the Timing records folder", () => {
    const runId = "47758957111";
    const path = ciTimingRecordPath(runId);
    expect(path).toBe(".timings/ci-47758957111.json");
  });
});

function runViewStep(name: string, conclusion: string): RunViewStep {
  return {
    name,
    status: "completed",
    conclusion,
    startedAt: "2026-12-06T06:18:41Z",
    completedAt: "2026-12-06T06:18:41Z",
  };
}
