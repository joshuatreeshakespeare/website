export type Platform = { os: string; arch: string };

export type HugoRelease = {
  version: string;
  fileName: string;
  expectedHash: string;
  downloadUrl: string;
};

const releaseFileSuffixes: Record<string, string> = {
  "darwin arm64": "darwin-universal.pkg",
  "darwin x64": "darwin-universal.pkg",
  "linux x64": "linux-amd64.tar.gz",
  "linux arm64": "linux-arm64.tar.gz",
};

const supportedPlatforms = Object.keys(releaseFileSuffixes);

export function hugoReleaseFileNames(version: string): string[] {
  return [...new Set(Object.values(releaseFileSuffixes))].map((suffix) => `hugo_${version}_${suffix}`);
}

export function selectHugoRelease(versionFile: string, platform: Platform): HugoRelease {
  const [, ...checksumLines] = versionFile.trim().split("\n");
  const version = pinnedHugoVersion(versionFile);
  const fileName = `hugo_${version}_${releaseFileSuffixes[`${platform.os} ${platform.arch}`]}`;
  const checksumLine = checksumLineFor(checksumLines, fileName);
  if (checksumLine === undefined) {
    throw new Error(
      `No pinned Hugo release file for ${platform.os} ${platform.arch}. Hugo is set up only on ${listed(supportedPlatforms)}; on Windows, use WSL.`,
    );
  }
  const [expectedHash = ""] = checksumLine.split("  ");
  return { version, fileName, expectedHash, downloadUrl: hugoReleaseDownloadUrl(version, fileName) };
}

function listed(items: string[]): string {
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

export function checksumLineFor(checksumLines: string[], fileName: string): string | undefined {
  return checksumLines.find((line) => line.endsWith(`  ${fileName}`));
}

export function hugoReleaseDownloadUrl(version: string, fileName: string): string {
  return `https://github.com/gohugoio/hugo/releases/download/v${version}/${fileName}`;
}

export function installedHugoPath(versionFile: string): string {
  return `${hugoInstallDirectory(pinnedHugoVersion(versionFile))}/hugo`;
}

export function hugoInstallDirectory(version: string): string {
  return `.tools/hugo/${version}`;
}

export function pinnedHugoVersion(versionFile: string): string {
  const [version = ""] = versionFile.trim().split("\n");
  return version.trim();
}

export function hugoVersionFileFrom(version: string, checksumsFile: string): string {
  const checksumLines = checksumsFile.split("\n");
  const pinnedLines = hugoReleaseFileNames(version).map((fileName) => {
    const line = checksumLineFor(checksumLines, fileName);
    if (line === undefined) throw new Error(`Hugo ${version}'s checksums file has no line for ${fileName}`);
    return line;
  });
  return [version, ...pinnedLines, ""].join("\n");
}
