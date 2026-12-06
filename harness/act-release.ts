import type { ReleasedTool } from "./tool-release.ts";
import { unpackTarGz } from "./unpack-release.ts";

export const act: ReleasedTool = {
  name: "act",
  repository: "nektos/act",
  releaseTagPrefix: "v",
  versionFile: ".act-version",
  binary: "act",
  checksumsFileName: () => "checksums.txt",
  releaseFileNames: () => ({
    "darwin arm64": "act_Darwin_arm64.tar.gz",
    "darwin x64": "act_Darwin_x86_64.tar.gz",
    "linux arm64": "act_Linux_arm64.tar.gz",
    "linux x64": "act_Linux_x86_64.tar.gz",
  }),
  unpack: unpackTarGz("act"),
};
