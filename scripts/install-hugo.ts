import { hugo } from "../harness/hugo-release.ts";
import { installPinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";
import { installedPath } from "../harness/tool-release.ts";

const versionFile = await pinnedVersionFile(hugo).text();

await installPinnedBinary(hugo, versionFile);
console.log(`Installed ${installedPath(hugo, versionFile)}`);
