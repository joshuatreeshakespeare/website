import { buildSite } from "../harness/build-site.ts";
import { changePreviewSettingsFile, changePreviewUrl } from "../harness/change-preview.ts";
import { hugo as hugoRelease } from "../harness/hugo-release.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";

const pullRequestNumber = Number(process.argv[2]);
if (!Number.isInteger(pullRequestNumber)) {
  throw new Error(`Building a Change preview needs a PR number, not ${process.argv[2]}`);
}

const hugo = await pinnedBinary(hugoRelease, await pinnedVersionFile(hugoRelease).text());
await buildSite(hugo, [
  "--config",
  `hugo.toml,${changePreviewSettingsFile}`,
  "--baseURL",
  changePreviewUrl(pullRequestNumber),
]);
