import { buildSite } from "../harness/build-site.ts";
import { serveFolder } from "../harness/built-folder.ts";
import { hugo as hugoRelease } from "../harness/hugo-release.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";
import { builtFolder, siteUrl, testSites } from "../site-tests/sites.ts";

const site = testSites.find(({ name }) => name === process.argv[2]);
if (site === undefined) {
  throw new Error(`No test site named ${process.argv[2]}`);
}

const hugo = await pinnedBinary(hugoRelease, await pinnedVersionFile(hugoRelease).text());
await buildSite(hugo, [
  "--config",
  site.configFiles.join(","),
  "--contentDir",
  site.contentFolder,
  "--destination",
  builtFolder(site),
  "--baseURL",
  siteUrl(site),
]);
serveFolder(builtFolder(site), site.port, new URL(siteUrl(site)).pathname);
