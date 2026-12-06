import { checksumLineFor, type ReleasedTool } from "./tool-release.ts";

export const hugo: ReleasedTool = {
  name: "Hugo",
  repository: "gohugoio/hugo",
  binary: "hugo",
  releaseFileNames: (version) => ({
    "darwin arm64": `hugo_${version}_darwin-universal.pkg`,
    "darwin x64": `hugo_${version}_darwin-universal.pkg`,
    "linux x64": `hugo_${version}_linux-amd64.tar.gz`,
    "linux arm64": `hugo_${version}_linux-arm64.tar.gz`,
  }),
};

export function hugoVersionFileFrom(version: string, checksumsFile: string): string {
  const checksumLines = checksumsFile.split("\n");
  const pinnedLines = [...new Set(Object.values(hugo.releaseFileNames(version)))].map((fileName) => {
    const line = checksumLineFor(checksumLines, fileName);
    if (line === undefined) throw new Error(`Hugo ${version}'s checksums file has no line for ${fileName}`);
    return line;
  });
  return [version, ...pinnedLines, ""].join("\n");
}
