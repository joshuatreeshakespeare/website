import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Unpack } from "./install-hugo.ts";

type Expand = (releaseFile: string, expanded: string) => Promise<string>;

async function installFromScratchFolder(fileName: string, file: Uint8Array, destination: string, expand: Expand) {
  await mkdir(dirname(destination), { recursive: true });
  const scratchFolder = await mkdtemp(`${destination}-unpacking-`);
  try {
    const releaseFile = join(scratchFolder, fileName);
    await Bun.write(releaseFile, file);
    const hugo = await expand(releaseFile, join(scratchFolder, "expanded"));
    await mkdir(destination, { recursive: true });
    await rename(hugo, join(destination, "hugo"));
  } finally {
    await rm(scratchFolder, { recursive: true, force: true });
  }
}

export const unpackTarGz: Unpack = (fileName, file, destination) =>
  installFromScratchFolder(fileName, file, destination, async (releaseFile, expanded) => {
    await mkdir(expanded);
    await Bun.$`tar -xzf ${releaseFile} -C ${expanded} hugo`;
    return join(expanded, "hugo");
  });

export const unpackPkg: Unpack = (fileName, file, destination) =>
  installFromScratchFolder(fileName, file, destination, async (releaseFile, expanded) => {
    await Bun.$`pkgutil --expand-full ${releaseFile} ${expanded}`.quiet();
    return join(expanded, "Payload", "hugo");
  });
