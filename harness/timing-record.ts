import type { ChangeKind } from "./classify-change.ts";

export type Outcome = "success" | "failure";

export type TimingStep = {
  name: string;
  job: string;
  startedAt: string;
  durationMilliseconds: number;
  outcome: Outcome;
};

export type TimingRecord = {
  ranIn: "pre-commit" | "ci";
  commit: string;
  branch: string;
  classification: ChangeKind;
  outcome: Outcome;
  steps: TimingStep[];
};
