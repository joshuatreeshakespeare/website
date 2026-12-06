import { hugo } from "../harness/hugo-release.ts";
import { installPinnedHugo, readHugoVersionFile } from "../harness/pinned-hugo.ts";
import { installedPath } from "../harness/tool-release.ts";

const versionFile = await readHugoVersionFile();

await installPinnedHugo(versionFile);
console.log(`Installed ${installedPath(hugo, versionFile)}`);
