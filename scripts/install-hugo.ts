import { installedHugoPath } from "../harness/hugo-release.ts";
import { installPinnedHugo, readHugoVersionFile } from "../harness/pinned-hugo.ts";

const versionFile = await readHugoVersionFile();

await installPinnedHugo(versionFile);
console.log(`Installed ${installedHugoPath(versionFile)}`);
