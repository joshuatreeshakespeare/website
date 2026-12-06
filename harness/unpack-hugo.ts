import { mkdir, mkdtemp, rename } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Unpack } from "./install-hugo.ts";

async function writeToScratchFolder(fileName: string, file: Uint8Array) {
  const scratchFolder = await mkdtemp(join(tmpdir(), "hugo-release-"));
  const path = join(scratchFolder, fileName);
  await Bun.write(path, file);
  return { scratchFolder, path };
}

export const unpackTarGz: Unpack = async (fileName, file, destination) => {
  const { scratchFolder, path } = await writeToScratchFolder(fileName, file);
  const expanded = join(scratchFolder, "expanded");
  await mkdir(expanded);
  await Bun.$`tar -xzf ${path} -C ${expanded} hugo`;
  await mkdir(destination, { recursive: true });
  await rename(join(expanded, "hugo"), join(destination, "hugo"));
};

export const unpackPkg: Unpack = async (fileName, file, destination) => {
  const { scratchFolder, path } = await writeToScratchFolder(fileName, file);
  const expanded = join(scratchFolder, "expanded");
  await Bun.$`pkgutil --expand-full ${path} ${expanded}`.quiet();
  await mkdir(destination, { recursive: true });
  await rename(join(expanded, "Payload", "hugo"), join(destination, "hugo"));
};
