import { pinnedHugo, readHugoVersionFile } from "../harness/pinned-hugo.ts";

await pinnedHugo(await readHugoVersionFile());
