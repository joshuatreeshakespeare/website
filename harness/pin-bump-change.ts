import { hugoReleaseDownloadUrl } from "./hugo-release.ts";
import type { Download } from "./install-hugo.ts";
import { hugoVersionFileFrom, type PinBump } from "./pin-bumps.ts";

export type PinBumpChange = { branch: string; title: string; body: string; files: Record<string, string> };

const pinnedTools = {
  Hugo: {
    releaseUrl: (version: string) => `https://github.com/gohugoio/hugo/releases/tag/v${version}`,
    pinnedFiles: async (version: string, download: Download) => {
      const checksumsFile = await download(hugoReleaseDownloadUrl(version, `hugo_${version}_checksums.txt`));
      return { ".hugo-version": hugoVersionFileFrom(version, new TextDecoder().decode(checksumsFile)) };
    },
  },
  Bun: {
    releaseUrl: (version: string) => `https://github.com/oven-sh/bun/releases/tag/bun-v${version}`,
    pinnedFiles: async (version: string) => ({ ".bun-version": `${version}\n` }),
  },
};

export async function pinBumpChange(bump: PinBump, download: Download): Promise<PinBumpChange> {
  const tool = pinnedTools[bump.tool];
  return {
    branch: `bump-${bump.tool.toLowerCase()}-${bump.to}`,
    title: `Bump ${bump.tool} from ${bump.from} to ${bump.to}`,
    body: [
      `Bumps the pinned ${bump.tool} from ${bump.from} to ${bump.to}. Release notes: ${tool.releaseUrl(bump.to)}`,
      "Opened by the weekly `bump-pins` workflow, which then started `checks` on this branch.",
    ].join("\n\n"),
    files: await tool.pinnedFiles(bump.to, download),
  };
}
