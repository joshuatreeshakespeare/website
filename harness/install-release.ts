import type { Download } from "./download.ts";
import { refuseUnlessHashMatches } from "./release-hash.ts";
import type { Platform } from "./platform.ts";
import { installDirectory, selectRelease, type ReleasedTool } from "./tool-release.ts";

export async function installRelease(
  tool: ReleasedTool,
  versionFile: string,
  platform: Platform,
  download: Download,
): Promise<void> {
  const release = selectRelease(tool, versionFile, platform);
  const file = await download(release.downloadUrl);
  refuseUnlessHashMatches(release, file);
  await tool.unpack(release.fileName, file, installDirectory(tool, release.version));
}
