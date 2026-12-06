import { installedHugoPath } from "../harness/hugo-release.ts";
import { readHugoVersionFile } from "../harness/pinned-hugo.ts";

const hugo = installedHugoPath(await readHugoVersionFile());
if (!(await Bun.file(hugo).exists())) {
  console.log(`${hugo} is missing, so installing the pinned Hugo`);
  await Bun.$`bun run setup`;
}
