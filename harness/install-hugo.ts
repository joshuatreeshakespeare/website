import { hugoInstallDirectory, selectHugoRelease, type Platform } from "./hugo-release.ts";
import { refuseUnlessHashMatches } from "./release-hash.ts";

export type Download = (url: string) => Promise<Uint8Array>;
export type Unpack = (fileName: string, file: Uint8Array, destination: string) => Promise<void>;

export async function installHugo(
  versionFile: string,
  platform: Platform,
  { download, unpack }: { download: Download; unpack: Unpack },
): Promise<void> {
  const release = selectHugoRelease(versionFile, platform);
  const file = await download(release.downloadUrl);
  refuseUnlessHashMatches(release, file);
  await unpack(release.fileName, file, hugoInstallDirectory(release.version));
}
