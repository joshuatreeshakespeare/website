import { classifyChange } from "./classify-change.ts";
import { runOutcome, timingRecordsFolder, type Outcome, type TimingRecord, type TimingStep } from "./timing-record.ts";

export type PreCommitRun = { commit: string; branch: string; stagedPaths: string[] };

export type TimedCommand = { name: string; startedAt: string; durationMilliseconds: number; exitCode: number };

const preCommitFlag = "--pre-commit";

export function ranByPreCommit(scriptArguments: readonly string[]): boolean {
  return scriptArguments.includes(preCommitFlag);
}

export function preCommitTimingRecordPath(time: Date): string {
  return `${timingRecordsFolder}/pre-commit-${time.toISOString().replaceAll(":", "-")}.json`;
}

export function buildPreCommitTimingRecord(
  { commit, branch, stagedPaths }: PreCommitRun,
  timedCommands: TimedCommand[],
): TimingRecord {
  const steps = timedCommands.map(step);
  const record: TimingRecord = { ranIn: "pre-commit", commit, branch, outcome: runOutcome(steps), steps };
  return stagedPaths.length === 0 ? record : { ...record, classification: classifyChange(stagedPaths) };
}

function step({ name, startedAt, durationMilliseconds, exitCode }: TimedCommand): TimingStep {
  return { name, job: "check:fast", startedAt, durationMilliseconds, outcome: commandOutcome(exitCode) };
}

function commandOutcome(exitCode: number): Outcome {
  return exitCode === 0 ? "success" : "failure";
}
