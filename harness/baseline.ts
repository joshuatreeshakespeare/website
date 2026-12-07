export const baselinePath = "baseline/timing-record.json";

export function makesBaselineBranch(changedPaths: readonly string[]): boolean {
  const onlyTheBaseline = changedPaths.length > 0 && changedPaths.every((path) => path === baselinePath);
  return !onlyTheBaseline;
}

export function baselineBranchName(time: Date): string {
  const toTheSecond = time.toISOString().replace(/\.\d+Z$/, "Z");
  return `baseline/${toTheSecond.replaceAll(":", "-")}`;
}
