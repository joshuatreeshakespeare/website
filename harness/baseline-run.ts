export type ChecksRun = { databaseId: number; conclusion: string; createdAt: string };

export function chooseBaselineRun(runs: readonly ChecksRun[]): number | undefined {
  const newestFirst = runs.toSorted((one, other) => Date.parse(other.createdAt) - Date.parse(one.createdAt));
  return newestFirst[0]?.databaseId;
}
