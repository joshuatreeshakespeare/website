import type { Download } from "./download.ts";
import { listed } from "./listed.ts";
import { platformName, type Platform, type PlatformName } from "./platform.ts";

export type Unpack = (fileName: string, file: Uint8Array, destination: string) => Promise<void>;

export type ReleasedTool = {
  name: string;
  repository: string;
  releaseTagPrefix: string;
  versionFile: string;
  binary: string;
  checksumsFileName: (version: string) => string;
  releaseFileNames: (version: string) => Partial<Record<PlatformName, string>>;
  unpack: Unpack;
};

export type ToolRelease = {
  version: string;
  fileName: string;
  expectedHash: string;
  downloadUrl: string;
};

export function selectRelease(tool: ReleasedTool, versionFile: string, platform: Platform): ToolRelease {
  const [, ...checksumLines] = versionFile.trim().split("\n");
  const version = pinnedVersion(versionFile);
  const releaseFileNames = tool.releaseFileNames(version);
  const fileName = releaseFileNames[platformName(platform)] ?? "";
  const checksumLine = checksumLineFor(checksumLines, fileName);
  if (checksumLine === undefined) {
    throw new Error(
      `No pinned ${tool.name} release file for ${platformName(platform)}. ${tool.name} is set up only on ${listed(Object.keys(releaseFileNames))}; on Windows, use WSL.`,
    );
  }
  const [expectedHash = ""] = checksumLine.split("  ");
  return { version, fileName, expectedHash, downloadUrl: releaseDownloadUrl(tool, version, fileName) };
}

export function checksumLineFor(checksumLines: string[], fileName: string): string | undefined {
  return checksumLines.find((line) => line.endsWith(`  ${fileName}`));
}

export function releaseDownloadUrl(tool: ReleasedTool, version: string, fileName: string): string {
  return `https://github.com/${tool.repository}/releases/download/${tool.releaseTagPrefix}${version}/${fileName}`;
}

export function installedPath(tool: ReleasedTool, versionFile: string): string {
  return `${installDirectory(tool, pinnedVersion(versionFile))}/${tool.binary}`;
}

export function installDirectory(tool: ReleasedTool, version: string): string {
  return `.tools/${tool.binary}/${version}`;
}

export function pinnedVersion(versionFile: string): string {
  const [version = ""] = versionFile.trim().split("\n");
  return version.trim();
}

export function versionFileFrom(tool: ReleasedTool, version: string, checksumsFile: string): string {
  const checksumLines = checksumsFile.split("\n");
  const pinnedLines = [...new Set(Object.values(tool.releaseFileNames(version)))].map((fileName) => {
    const line = checksumLineFor(checksumLines, fileName);
    if (line === undefined) throw new Error(`${tool.name} ${version}'s checksums file has no line for ${fileName}`);
    return line;
  });
  return [version, ...pinnedLines, ""].join("\n");
}

export async function versionFileFor(tool: ReleasedTool, version: string, download: Download): Promise<string> {
  const checksumsFile = await download(releaseDownloadUrl(tool, version, tool.checksumsFileName(version)));
  return versionFileFrom(tool, version, new TextDecoder().decode(checksumsFile));
}
