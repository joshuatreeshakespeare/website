export type ChangePreview = { pullRequestNumber: number; lastUpdated: Date };

export const idleDays = 7;

const idleTime = idleDays * 24 * 60 * 60 * 1000;

export function idleChangePreviews(previews: readonly ChangePreview[], now: Date): number[] {
  return previews
    .filter((preview) => now.getTime() - preview.lastUpdated.getTime() >= idleTime)
    .map((preview) => preview.pullRequestNumber);
}
