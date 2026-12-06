import { pinnedToolNames, pinnedTools, type PinnedToolName } from "./pinned-tools.ts";

export type Pins = Record<PinnedToolName, string>;
export type LatestReleaseTags = Record<PinnedToolName, string>;
export type PinBump = { tool: PinnedToolName; from: string; to: string };

export function decidePinBumps(pins: Pins, latest: LatestReleaseTags): PinBump[] {
  const candidates = pinnedToolNames.map((tool) => ({
    tool,
    from: pinnedTools[tool].pinnedVersion(pins[tool]),
    to: latest[tool].replace(pinnedTools[tool].releaseTagPrefix, ""),
  }));
  return candidates.filter((bump) => isNewer(bump.to, bump.from));
}

function isNewer(candidate: string, pinned: string): boolean {
  const candidateParts = candidate.split(".").map(Number);
  const pinnedParts = pinned.split(".").map(Number);
  const firstDifference = candidateParts.findIndex((part, index) => part !== pinnedParts[index]);
  return firstDifference !== -1 && (candidateParts[firstDifference] ?? 0) > (pinnedParts[firstDifference] ?? 0);
}
