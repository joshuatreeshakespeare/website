import type { ChangeKind } from "./classify-change.ts";
import type { StepOutcome, TimingRecord, TimingStep } from "./timing-record.ts";

export type RunViewStep = { name: string; status: string; conclusion: string; startedAt: string; completedAt: string };

export type RunViewJob = { name: string; status: string; steps: RunViewStep[] };

export type RunView = { headSha: string; headBranch: string; jobs: RunViewJob[] };

export function buildCiTimingRecord(run: RunView, classification: ChangeKind | undefined): TimingRecord {
  const steps = run.jobs
    .filter((job) => job.status === "completed")
    .flatMap((job) => job.steps.map((each) => step(job.name, each)));
  const outcome = steps.some((each) => each.outcome === "failure") ? "failure" : "success";
  const record: TimingRecord = { ranIn: "ci", commit: run.headSha, branch: run.headBranch, outcome, steps };
  return classification === undefined ? record : { ...record, classification };
}

function step(job: string, { name, conclusion, startedAt, completedAt }: RunViewStep): TimingStep {
  const durationMilliseconds = Date.parse(completedAt) - Date.parse(startedAt);
  return { name, job, startedAt, durationMilliseconds, outcome: stepOutcome(conclusion) };
}

function stepOutcome(conclusion: string): StepOutcome {
  if (conclusion === "success" || conclusion === "skipped") return conclusion;
  return "failure";
}
