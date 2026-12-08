import { readChangedPaths } from "./changed-paths.ts";
import type { Git } from "./git.ts";
import type { TimingRecord } from "./timing-record.ts";

export const baselinePath = "baseline/timing-record.json";

export function makesBaselineBranch(pushedPaths: readonly string[] | undefined): boolean {
  if (pushedPaths === undefined) return true;
  const onlyTheBaseline = pushedPaths.length > 0 && pushedPaths.every((path) => path === baselinePath);
  return !onlyTheBaseline;
}

export async function readPushedPaths(before: string, git: Git): Promise<string[] | undefined> {
  const beforeIsKnown = await git(["cat-file", "-e", `${before}^{commit}`]).then(
    () => true,
    () => false,
  );
  return beforeIsKnown ? readChangedPaths(before, git) : undefined;
}

export function baselineBranchName(time: Date): string {
  const toTheSecond = time.toISOString().replace(/\.\d+Z$/, "Z");
  return `baseline/${toTheSecond.replaceAll(":", "-")}`;
}

export async function readBaseline(git: Git, ref: string): Promise<TimingRecord | undefined> {
  const listing = await git(["ls-tree", "--name-only", ref, "--", baselinePath]);
  if (listing.trim() === "") return undefined;
  return JSON.parse(await git(["show", `${ref}:${baselinePath}`])) as TimingRecord;
}
