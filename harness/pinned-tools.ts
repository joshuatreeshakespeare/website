import { act } from "./act-release.ts";
import { hugo } from "./hugo-release.ts";
import { pinnedVersion, versionFileFor, type ReleasedTool } from "./tool-release.ts";
import type { Download } from "./download.ts";

export type PinnedTool = Pick<ReleasedTool, "repository" | "releaseTagPrefix" | "versionFile"> & {
  pinnedVersion: (versionFile: string) => string;
  versionFileFor: (version: string, download: Download) => Promise<string>;
};

function pinnedRelease(tool: ReleasedTool): PinnedTool {
  return { ...tool, pinnedVersion, versionFileFor: (version, download) => versionFileFor(tool, version, download) };
}

export const pinnedTools = {
  Hugo: pinnedRelease(hugo),
  Bun: {
    repository: "oven-sh/bun",
    releaseTagPrefix: "bun-v",
    versionFile: ".bun-version",
    pinnedVersion: (versionFile) => versionFile.trim(),
    versionFileFor: async (version) => `${version}\n`,
  },
  act: pinnedRelease(act),
} satisfies Record<string, PinnedTool>;

export type PinnedToolName = keyof typeof pinnedTools;

export const pinnedToolNames = Object.keys(pinnedTools) as PinnedToolName[];
