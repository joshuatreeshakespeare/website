import { hugo as hugoRelease } from "../harness/hugo-release.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";

const hugo = await pinnedBinary(hugoRelease, await pinnedVersionFile(hugoRelease).text());
const run = Bun.spawn([hugo, ...process.argv.slice(2)], { stdio: ["inherit", "inherit", "inherit"] });
process.exit(await run.exited);
