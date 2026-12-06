import { hugoReleaseFileNames, pinnedHugoVersion } from "./hugo-release.ts";

export type Pins = { hugoVersionFile: string; bunVersionFile: string };
export type LatestReleaseTags = { hugoTag: string; bunTag: string };
export type PinBump = { tool: "Hugo" | "Bun"; from: string; to: string };

export const releaseTagPrefixes = { Hugo: "v", Bun: "bun-v" };

export function decidePinBumps(pins: Pins, latest: LatestReleaseTags): PinBump[] {
  const candidates: PinBump[] = [
    {
      tool: "Hugo",
      from: pinnedHugoVersion(pins.hugoVersionFile),
      to: latest.hugoTag.replace(releaseTagPrefixes.Hugo, ""),
    },
    { tool: "Bun", from: pins.bunVersionFile.trim(), to: latest.bunTag.replace(releaseTagPrefixes.Bun, "") },
  ];
  return candidates.filter((bump) => isNewer(bump.to, bump.from));
}

function isNewer(candidate: string, pinned: string): boolean {
  const candidateParts = candidate.split(".").map(Number);
  const pinnedParts = pinned.split(".").map(Number);
  const firstDifference = candidateParts.findIndex((part, index) => part !== pinnedParts[index]);
  return firstDifference !== -1 && (candidateParts[firstDifference] ?? 0) > (pinnedParts[firstDifference] ?? 0);
}

export function hugoVersionFileFrom(version: string, checksumsFile: string): string {
  const checksumLines = checksumsFile.split("\n");
  const pinnedLines = hugoReleaseFileNames(version).map((fileName) => {
    const line = checksumLines.find((checksumLine) => checksumLine.endsWith(`  ${fileName}`));
    if (line === undefined) throw new Error(`Hugo ${version}'s checksums file has no line for ${fileName}`);
    return line;
  });
  return [version, ...pinnedLines, ""].join("\n");
}
