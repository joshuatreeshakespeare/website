import { join } from "node:path";
import { download } from "./download.ts";
import { installRelease } from "./install-release.ts";
import { currentPlatform } from "./platform.ts";
import { installedPath, type ReleasedTool } from "./tool-release.ts";

export function pinnedVersionFile(tool: ReleasedTool, folder = "."): Bun.BunFile {
  return Bun.file(join(folder, tool.versionFile));
}

export async function installPinnedBinary(tool: ReleasedTool, versionFile: string): Promise<void> {
  await installRelease(tool, versionFile, currentPlatform(), download);
}

export async function pinnedBinary(tool: ReleasedTool, versionFile: string): Promise<string> {
  const binary = installedPath(tool, versionFile);
  if (!(await Bun.file(binary).exists())) {
    console.error(`${binary} is missing, so installing the pinned ${tool.name}`);
    await installPinnedBinary(tool, versionFile);
  }
  return binary;
}
