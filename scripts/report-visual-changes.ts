import { chromium, type Browser } from "@playwright/test";
import { appendFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildSite } from "../harness/build-site.ts";
import { pagePathsIn, serveFolder } from "../harness/built-folder.ts";
import { comparePage, type Shoot } from "../harness/compare-page.ts";
import { compareScreenshots } from "../harness/compare-screenshots.ts";
import { git } from "../harness/git.ts";
import { hasUnintendedVisualChange, matchIntendedChanges, parseIntendedChanges } from "../harness/intended-changes.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { pairPages, type PagePair } from "../harness/page-pairs.ts";
import { hugo as hugoRelease } from "../harness/hugo-release.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";
import { screens, screenWidths, type ScreenWidth } from "../harness/screens.ts";
import { screenshotPage } from "../harness/screenshot-page.ts";
import { formatVisualChangeReport, type MainSite, type PageComparison } from "../harness/visual-change-report.ts";

const [base = "origin/main"] = process.argv.slice(2);
const reportFolder = "visual-changes";
const mainPort = 4811;
const changePort = 4812;
const mainUrl = `http://localhost:${mainPort}/`;
const changeUrl = `http://localhost:${changePort}/`;

async function buildMain(scratch: string): Promise<MainSite> {
  const source = join(scratch, "main-source");
  await git(["worktree", "add", "--detach", source, base]);
  try {
    const versionFile = pinnedVersionFile(hugoRelease, source);
    if (!(await versionFile.exists())) {
      return "nothing to build";
    }
    const hugo = await pinnedBinary(hugoRelease, await versionFile.text());
    await buildSite(hugo, ["--source", source, "--destination", join(scratch, "main"), "--baseURL", mainUrl]);
    return "built";
  } finally {
    await git(["worktree", "remove", "--force", source]);
  }
}

async function buildChange(scratch: string): Promise<void> {
  const hugo = await pinnedBinary(hugoRelease, await pinnedVersionFile(hugoRelease).text());
  await buildSite(hugo, ["--destination", join(scratch, "change"), "--baseURL", changeUrl]);
}

async function saveImages(images: Record<string, Buffer>): Promise<void> {
  for (const [path, image] of Object.entries(images)) {
    await Bun.write(join(reportFolder, path), image);
  }
}

async function shootAndCompare(browser: Browser, pair: PagePair, width: ScreenWidth): Promise<PageComparison> {
  const siteUrls = { before: mainUrl, after: changeUrl };
  const shoot: Shoot = (side) => screenshotPage(browser, screens[width], pageUrl(pair.page, siteUrls[side]));
  const { comparison, images } = await comparePage(pair, width, { shoot, compareScreenshots });
  await saveImages(images);
  return comparison;
}

async function comparePages(pairs: PagePair[]): Promise<PageComparison[]> {
  const browser = await chromium.launch();
  const comparisons: PageComparison[] = [];
  for (const pair of pairs) {
    for (const width of screenWidths) {
      comparisons.push(await shootAndCompare(browser, pair, width));
    }
  }
  await browser.close();
  return comparisons;
}

async function publishReport(report: string): Promise<void> {
  console.log(report);
  await Bun.write(join(reportFolder, "report.md"), `${report}\n`);
  if (process.env.GITHUB_STEP_SUMMARY !== undefined) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
  }
}

await rm(reportFolder, { recursive: true, force: true });
const scratch = await mkdtemp(join(tmpdir(), "visual-changes-"));
const mainSite = await buildMain(scratch);
await buildChange(scratch);
const mainPages = mainSite === "built" ? pagePathsIn(join(scratch, "main")) : [];
const servers = [serveFolder(join(scratch, "main"), mainPort), serveFolder(join(scratch, "change"), changePort)];
const pages = await comparePages(pairPages(mainPages, pagePathsIn(join(scratch, "change"))));
servers.forEach((server) => server.stop());
const match = matchIntendedChanges(pages, parseIntendedChanges(process.env.PULL_REQUEST_DESCRIPTION ?? ""));
await publishReport(formatVisualChangeReport({ mainSite, ...match }));
if (hasUnintendedVisualChange(match)) {
  process.exitCode = 1;
}
