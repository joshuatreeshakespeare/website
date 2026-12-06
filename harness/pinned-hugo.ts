import { download } from "./download.ts";
import { installedHugoPath } from "./hugo-release.ts";
import { installHugo } from "./install-hugo.ts";
import { unpackPkg, unpackTarGz } from "./unpack-hugo.ts";

export async function pinnedHugo(versionFile: string): Promise<string> {
  const hugo = installedHugoPath(versionFile);
  if (!(await Bun.file(hugo).exists())) {
    const unpack = process.platform === "darwin" ? unpackPkg : unpackTarGz;
    await installHugo(versionFile, { os: process.platform, arch: process.arch }, { download, unpack });
  }
  return hugo;
}
