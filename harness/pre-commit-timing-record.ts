import type { ChangeKind } from "./classify-change.ts";
import { runOutcome, timingRecordsFolder, type Outcome, type TimingRecord, type TimingStep } from "./timing-record.ts";

export type PreCommitRun = { commit: string; branch: string; classification: ChangeKind };

export type TimedCommand = { name: string; startedAt: string; durationMilliseconds: number; exitCode: number };

export function preCommitTimingRecordPath(time: Date): string {
  return `${timingRecordsFolder}/pre-commit-${time.toISOString().replaceAll(":", "-")}.json`;
}

export function buildPreCommitTimingRecord(run: PreCommitRun, timedCommands: TimedCommand[]): TimingRecord {
  const steps = timedCommands.map(step);
  return { ranIn: "pre-commit", ...run, outcome: runOutcome(steps), steps };
}

function step({ name, startedAt, durationMilliseconds, exitCode }: TimedCommand): TimingStep {
  return { name, job: "check:fast", startedAt, durationMilliseconds, outcome: commandOutcome(exitCode) };
}

function commandOutcome(exitCode: number): Outcome {
  return exitCode === 0 ? "success" : "failure";
}
