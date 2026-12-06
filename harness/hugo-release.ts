import { currentPlatform } from "./platform.ts";
import type { ReleasedTool } from "./tool-release.ts";
import { unpackPkg, unpackTarGz } from "./unpack-release.ts";

export const hugo: ReleasedTool = {
  name: "Hugo",
  repository: "gohugoio/hugo",
  releaseTagPrefix: "v",
  versionFile: ".hugo-version",
  binary: "hugo",
  checksumsFileName: (version) => `hugo_${version}_checksums.txt`,
  releaseFileNames: (version) => ({
    "darwin arm64": `hugo_${version}_darwin-universal.pkg`,
    "darwin x64": `hugo_${version}_darwin-universal.pkg`,
    "linux x64": `hugo_${version}_linux-amd64.tar.gz`,
    "linux arm64": `hugo_${version}_linux-arm64.tar.gz`,
  }),
  unpack: currentPlatform().os === "darwin" ? unpackPkg("hugo") : unpackTarGz("hugo"),
};
