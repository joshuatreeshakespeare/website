import { join } from "node:path";
import { hugo } from "./hugo-release.ts";
import { installPinnedBinary, pinnedBinary } from "./pinned-binary.ts";
import { pinnedTools } from "./pinned-tools.ts";
import { unpackPkg, unpackTarGz } from "./unpack-release.ts";

export function hugoVersionFileIn(folder = "."): Bun.BunFile {
  return Bun.file(join(folder, pinnedTools.Hugo.versionFile));
}

export function readHugoVersionFile(): Promise<string> {
  return hugoVersionFileIn().text();
}

const unpackHugo = process.platform === "darwin" ? unpackPkg(hugo.binary) : unpackTarGz(hugo.binary);

export function installPinnedHugo(versionFile: string): Promise<void> {
  return installPinnedBinary(hugo, versionFile, unpackHugo);
}

export function pinnedHugo(versionFile: string): Promise<string> {
  return pinnedBinary(hugo, versionFile, unpackHugo);
}
