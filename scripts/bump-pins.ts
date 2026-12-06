import { download } from "../harness/download.ts";
import { gh } from "../harness/gh.ts";
import { git } from "../harness/git.ts";
import { readLatestReleaseTag } from "../harness/latest-release.ts";
import { openPinBump } from "../harness/open-pin-bump.ts";
import { pinBumpChange } from "../harness/pin-bump-change.ts";
import { decidePinBumps } from "../harness/pin-bumps.ts";
import { readHugoVersionFile } from "../harness/pinned-hugo.ts";

const dryRun = process.argv.includes("--dry-run");
const pins = {
  hugoVersionFile: await readHugoVersionFile(),
  bunVersionFile: await Bun.file(".bun-version").text(),
};
const latest = {
  hugoTag: await readLatestReleaseTag("gohugoio/hugo", gh),
  bunTag: await readLatestReleaseTag("oven-sh/bun", gh),
};
const writeFile = async (path: string, contents: string) => void (await Bun.write(path, contents));

for (const bump of decidePinBumps(pins, latest)) {
  const change = await pinBumpChange(bump, download);
  console.log(`${change.title} on ${change.branch}`);
  if (dryRun) console.log(change.files);
  else await openPinBump(change, { git, gh, writeFile });
}
console.log(`Hugo ${latest.hugoTag} and Bun ${latest.bunTag} are the latest releases.`);
