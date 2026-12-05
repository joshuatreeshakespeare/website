import { installedHugoPath } from "../harness/hugo-release.ts";

const hugo = installedHugoPath(await Bun.file(".hugo-version").text());
if (!(await Bun.file(hugo).exists())) {
  console.log(`${hugo} is missing, so installing the pinned Hugo`);
  await Bun.$`bun run setup`;
}
