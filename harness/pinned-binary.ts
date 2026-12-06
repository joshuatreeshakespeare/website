import { download } from "./download.ts";
import { installRelease, type Unpack } from "./install-release.ts";
import { installedPath, type ReleasedTool } from "./tool-release.ts";

export async function installPinnedBinary(tool: ReleasedTool, versionFile: string, unpack: Unpack): Promise<void> {
  await installRelease(tool, versionFile, { os: process.platform, arch: process.arch }, { download, unpack });
}

export async function pinnedBinary(tool: ReleasedTool, versionFile: string, unpack: Unpack): Promise<string> {
  const binary = installedPath(tool, versionFile);
  if (!(await Bun.file(binary).exists())) {
    console.error(`${binary} is missing, so installing the pinned ${tool.name}`);
    await installPinnedBinary(tool, versionFile, unpack);
  }
  return binary;
}
