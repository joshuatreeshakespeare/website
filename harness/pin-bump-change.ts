import type { Download } from "./install-hugo.ts";
import type { PinBump } from "./pin-bumps.ts";
import { pinnedTools } from "./pinned-tools.ts";

export type PinBumpChange = { branch: string; title: string; body: string; files: Record<string, string> };

export async function pinBumpChange(bump: PinBump, download: Download): Promise<PinBumpChange> {
  const tool = pinnedTools[bump.tool];
  return {
    branch: `bump-${bump.tool.toLowerCase()}-${bump.to}`,
    title: `Bump ${bump.tool} from ${bump.from} to ${bump.to}`,
    body: [
      `Bumps the pinned ${bump.tool} from ${bump.from} to ${bump.to}. Release notes: https://github.com/${tool.repository}/releases/tag/${tool.releaseTagPrefix}${bump.to}`,
      "Opened by the weekly `bump-pins` workflow, which then started `checks` on this branch.",
    ].join("\n\n"),
    files: { [tool.versionFile]: await tool.versionFileFor(bump.to, download) },
  };
}
