import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Unpack } from "./tool-release.ts";

type Expand = (releaseFile: string, expanded: string) => Promise<string>;

async function installFromScratchFolder(
  binary: string,
  { fileName, file, destination }: { fileName: string; file: Uint8Array; destination: string },
  expand: Expand,
) {
  await mkdir(dirname(destination), { recursive: true });
  const scratchFolder = await mkdtemp(`${destination}-unpacking-`);
  try {
    const releaseFile = join(scratchFolder, fileName);
    await Bun.write(releaseFile, file);
    const unpacked = await expand(releaseFile, join(scratchFolder, "expanded"));
    await mkdir(destination, { recursive: true });
    await rename(unpacked, join(destination, binary));
  } finally {
    await rm(scratchFolder, { recursive: true, force: true });
  }
}

export function unpackTarGz(binary: string): Unpack {
  return (fileName, file, destination) =>
    installFromScratchFolder(binary, { fileName, file, destination }, async (releaseFile, expanded) => {
      await mkdir(expanded);
      const unpacking = await Bun.$`tar -xzf ${releaseFile} -C ${expanded} ${binary}`.nothrow().quiet();
      if (unpacking.exitCode !== 0) {
        throw new Error(`tar couldn't unpack ${fileName}: ${unpacking.stderr.toString().trim()}`);
      }
      return join(expanded, binary);
    });
}

export function unpackPkg(binary: string): Unpack {
  return (fileName, file, destination) =>
    installFromScratchFolder(binary, { fileName, file, destination }, async (releaseFile, expanded) => {
      await Bun.$`pkgutil --expand-full ${releaseFile} ${expanded}`.quiet();
      return join(expanded, "Payload", binary);
    });
}
