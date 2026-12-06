import type { ReleasedTool } from "./tool-release.ts";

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
