import { installedHugoPath } from "../harness/hugo-release.ts";

const hugo = installedHugoPath(await Bun.file(".hugo-version").text());
const run = Bun.spawn([hugo, ...process.argv.slice(2)], { stdio: ["inherit", "inherit", "inherit"] });
process.exit(await run.exited);
