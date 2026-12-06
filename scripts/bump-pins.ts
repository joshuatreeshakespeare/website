import { download } from "../harness/download.ts";
import { gh } from "../harness/gh.ts";
import { git } from "../harness/git.ts";
import { readLatestReleaseTag } from "../harness/latest-release.ts";
import { openPinBump } from "../harness/open-pin-bump.ts";
import { pinBumpChange } from "../harness/pin-bump-change.ts";
import { decidePinBumps, type LatestReleaseTags, type Pins } from "../harness/pin-bumps.ts";
import { pinnedToolNames, pinnedTools } from "../harness/pinned-tools.ts";
import { listed } from "../harness/tool-release.ts";

const dryRun = process.argv.includes("--dry-run");
const pins = {} as Pins;
const latest = {} as LatestReleaseTags;
for (const name of pinnedToolNames) {
  pins[name] = await Bun.file(pinnedTools[name].versionFile).text();
  latest[name] = await readLatestReleaseTag(pinnedTools[name].repository, gh);
}
const writeFile = async (path: string, contents: string) => void (await Bun.write(path, contents));

for (const bump of decidePinBumps(pins, latest)) {
  const change = await pinBumpChange(bump, download);
  console.log(`${change.title} on ${change.branch}`);
  if (dryRun) console.log(change.files);
  else await openPinBump(change, { git, gh, writeFile });
}
console.log(`${listed(pinnedToolNames.map((name) => `${name} ${latest[name]}`))} are the latest releases.`);
