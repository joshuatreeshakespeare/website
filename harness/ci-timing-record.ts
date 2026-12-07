import type { ChangeKind } from "./classify-change.ts";
import type { TimingRecord, TimingStep } from "./timing-record.ts";

export type RunViewStep = { name: string; status: string; conclusion: string; startedAt: string; completedAt: string };

export type RunViewJob = { name: string; status: string; steps: RunViewStep[] };

export type RunView = { headSha: string; headBranch: string; jobs: RunViewJob[] };

export function buildCiTimingRecord(run: RunView, classification: ChangeKind): TimingRecord {
  const steps = run.jobs.flatMap((job) => job.steps.map((each) => step(job.name, each)));
  return { ranIn: "ci", commit: run.headSha, branch: run.headBranch, classification, outcome: "success", steps };
}

function step(job: string, { name, startedAt, completedAt }: RunViewStep): TimingStep {
  const durationMilliseconds = Date.parse(completedAt) - Date.parse(startedAt);
  return { name, job, startedAt, durationMilliseconds, outcome: "success" };
}
