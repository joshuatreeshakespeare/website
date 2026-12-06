import type { Download } from "./download.ts";
import { refuseUnlessHashMatches } from "./release-hash.ts";
import { installDirectory, selectRelease, type Platform, type ReleasedTool } from "./tool-release.ts";

export type Unpack = (fileName: string, file: Uint8Array, destination: string) => Promise<void>;

export async function installRelease(
  tool: ReleasedTool,
  versionFile: string,
  platform: Platform,
  { download, unpack }: { download: Download; unpack: Unpack },
): Promise<void> {
  const release = selectRelease(tool, versionFile, platform);
  const file = await download(release.downloadUrl);
  refuseUnlessHashMatches(release, file);
  await unpack(release.fileName, file, installDirectory(tool, release.version));
}
