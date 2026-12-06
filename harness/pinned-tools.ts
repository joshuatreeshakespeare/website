import { hugoReleaseDownloadUrl, hugoVersionFileFrom, pinnedHugoVersion } from "./hugo-release.ts";
import type { Download } from "./install-hugo.ts";

export type PinnedTool = {
  repository: string;
  releaseTagPrefix: string;
  versionFile: string;
  pinnedVersion: (versionFile: string) => string;
  versionFileFor: (version: string, download: Download) => Promise<string>;
};

export const pinnedTools = {
  Hugo: {
    repository: "gohugoio/hugo",
    releaseTagPrefix: "v",
    versionFile: ".hugo-version",
    pinnedVersion: pinnedHugoVersion,
    versionFileFor: async (version, download) => {
      const checksumsFile = await download(hugoReleaseDownloadUrl(version, `hugo_${version}_checksums.txt`));
      return hugoVersionFileFrom(version, new TextDecoder().decode(checksumsFile));
    },
  },
  Bun: {
    repository: "oven-sh/bun",
    releaseTagPrefix: "bun-v",
    versionFile: ".bun-version",
    pinnedVersion: (versionFile) => versionFile.trim(),
    versionFileFor: async (version) => `${version}\n`,
  },
} satisfies Record<string, PinnedTool>;

export type PinnedToolName = keyof typeof pinnedTools;

export const pinnedToolNames = Object.keys(pinnedTools) as PinnedToolName[];
