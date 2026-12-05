import { download } from "../harness/download.ts";
import { installedHugoPath } from "../harness/hugo-release.ts";
import { installHugo } from "../harness/install-hugo.ts";
import { unpackPkg, unpackTarGz } from "../harness/unpack-hugo.ts";

const versionFile = await Bun.file(".hugo-version").text();
const unpack = process.platform === "darwin" ? unpackPkg : unpackTarGz;

await installHugo(versionFile, { os: process.platform, arch: process.arch }, { download, unpack });
console.log(`Installed ${installedHugoPath(versionFile)}`);
