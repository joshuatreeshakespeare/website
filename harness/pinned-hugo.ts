import { join } from "node:path";
import { download } from "./download.ts";
import { installedHugoPath } from "./hugo-release.ts";
import { installHugo } from "./install-hugo.ts";
import { pinnedTools } from "./pinned-tools.ts";
import { unpackPkg, unpackTarGz } from "./unpack-hugo.ts";

export function hugoVersionFileIn(folder = "."): Bun.BunFile {
  return Bun.file(join(folder, pinnedTools.Hugo.versionFile));
}

export function readHugoVersionFile(): Promise<string> {
  return hugoVersionFileIn().text();
}

export async function installPinnedHugo(versionFile: string): Promise<void> {
  const unpack = process.platform === "darwin" ? unpackPkg : unpackTarGz;
  await installHugo(versionFile, { os: process.platform, arch: process.arch }, { download, unpack });
}

export async function pinnedHugo(versionFile: string): Promise<string> {
  const hugo = installedHugoPath(versionFile);
  if (!(await Bun.file(hugo).exists())) {
    console.error(`${hugo} is missing, so installing the pinned Hugo`);
    await installPinnedHugo(versionFile);
  }
  return hugo;
}
