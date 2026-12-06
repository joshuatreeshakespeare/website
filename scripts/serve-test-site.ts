import { join } from "node:path";
import { installedHugoPath } from "../harness/hugo-release.ts";
import { builtFolder, fixtureContentFolder, siteUrl, testSites } from "../site-tests/sites.ts";

const site = testSites.find(({ name }) => name === process.argv[2]);
if (site === undefined) {
  throw new Error(`No test site named ${process.argv[2]}`);
}

const hugo = installedHugoPath(await Bun.file(".hugo-version").text());
const build = Bun.spawn(
  [
    hugo,
    "build",
    "--panicOnWarning",
    "--cleanDestinationDir",
    "--config",
    site.configFiles.join(","),
    "--contentDir",
    fixtureContentFolder,
    "--destination",
    builtFolder(site),
    "--baseURL",
    siteUrl(site),
  ],
  { stdio: ["inherit", "inherit", "inherit"] },
);
if ((await build.exited) !== 0) {
  process.exit(1);
}

const folder = builtFolder(site);
Bun.serve({
  port: site.port,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const file = Bun.file(join(folder, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : ""));
    return (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
  },
});
