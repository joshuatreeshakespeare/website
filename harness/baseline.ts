import type { Git } from "./git.ts";
import type { TimingRecord } from "./timing-record.ts";

export const baselinePath = "baseline/timing-record.json";

export function makesBaselineBranch(changedPaths: readonly string[]): boolean {
  const onlyTheBaseline = changedPaths.length > 0 && changedPaths.every((path) => path === baselinePath);
  return !onlyTheBaseline;
}

export function baselineBranchName(time: Date): string {
  const toTheSecond = time.toISOString().replace(/\.\d+Z$/, "Z");
  return `baseline/${toTheSecond.replaceAll(":", "-")}`;
}

export async function readBaseline(git: Git, ref: string): Promise<TimingRecord | "no baseline"> {
  const listing = await git(["ls-tree", "--name-only", ref, "--", baselinePath]);
  if (listing.trim() === "") return "no baseline";
  return JSON.parse(await git(["show", `${ref}:${baselinePath}`])) as TimingRecord;
}
