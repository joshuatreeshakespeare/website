import { act } from "./act-release.ts";
import { pinnedBinary } from "./pinned-binary.ts";
import { unpackTarGz } from "./unpack-release.ts";

export function readActVersionFile(): Promise<string> {
  return Bun.file(act.versionFile).text();
}

export function pinnedAct(versionFile: string): Promise<string> {
  return pinnedBinary(act, versionFile, unpackTarGz(act.binary));
}
