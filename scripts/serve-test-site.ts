import { buildSite } from "../harness/build-site.ts";
import { serveFolder } from "../harness/built-folder.ts";
import { pinnedHugo, readHugoVersionFile } from "../harness/pinned-hugo.ts";
import { builtFolder, fixtureContentFolder, siteUrl, testSites } from "../site-tests/sites.ts";

const site = testSites.find(({ name }) => name === process.argv[2]);
if (site === undefined) {
  throw new Error(`No test site named ${process.argv[2]}`);
}

const hugo = await pinnedHugo(await readHugoVersionFile());
await buildSite(hugo, [
  "--config",
  site.configFiles.join(","),
  "--contentDir",
  fixtureContentFolder,
  "--destination",
  builtFolder(site),
  "--baseURL",
  siteUrl(site),
]);
serveFolder(builtFolder(site), site.port, new URL(siteUrl(site)).pathname);
