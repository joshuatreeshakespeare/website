import { pinnedHugo, readHugoVersionFile } from "../harness/pinned-hugo.ts";

const hugo = await pinnedHugo(await readHugoVersionFile());
const run = Bun.spawn([hugo, ...process.argv.slice(2)], { stdio: ["inherit", "inherit", "inherit"] });
process.exit(await run.exited);
