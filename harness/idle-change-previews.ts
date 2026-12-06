export type ChangePreview = { pullRequestNumber: number; lastUpdated: Date };

const idleTime = 7 * 24 * 60 * 60 * 1000;

export function idleChangePreviews(previews: ChangePreview[], now: Date): number[] {
  return previews
    .filter((preview) => now.getTime() - preview.lastUpdated.getTime() >= idleTime)
    .map((preview) => preview.pullRequestNumber);
}
