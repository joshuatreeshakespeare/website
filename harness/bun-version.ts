export type BunVersionComparison = { matches: true } | { matches: false; message: string };

export function compareBunVersion(versionFile: string, runningVersion: string): BunVersionComparison {
  const pinnedVersion = versionFile.trim();
  if (runningVersion === pinnedVersion) return { matches: true };
  return {
    matches: false,
    message: `Bun ${runningVersion} is running, but .bun-version pins ${pinnedVersion}. Install Bun ${pinnedVersion}.`,
  };
}
