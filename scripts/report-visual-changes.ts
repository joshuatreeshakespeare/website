import { chromium, type Browser } from "@playwright/test";
import { appendFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { accessibilityTreeOfPage } from "../harness/accessibility-tree-of-page.ts";
import {
  formatAccessibilityTreeReport,
  hasUnintendedAccessibilityTreeChange,
  matchAccessibilityTreeChanges,
  type PageTrees,
} from "../harness/accessibility-tree-changes.ts";
import { buildSite } from "../harness/build-site.ts";
import { pagePathsIn, serveFolder } from "../harness/built-folder.ts";
import { comparePage, type Shoot } from "../harness/compare-page.ts";
import { compareScreenshots } from "../harness/compare-screenshots.ts";
import { readChangedPaths } from "../harness/changed-paths.ts";
import type { ListedPage } from "../harness/content-change-pages.ts";
import { git } from "../harness/git.ts";
import {
  declareIntendedChanges,
  hasUnintendedVisualChange,
  matchIntendedChanges,
} from "../harness/intended-changes.ts";
import { listPages } from "../harness/list-pages.ts";
import { pageUrl } from "../harness/page-paths.ts";
import { pairPages, type PagePair } from "../harness/page-pairs.ts";
import { hugo as hugoRelease } from "../harness/hugo-release.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";
import { screenshotPage } from "../harness/screenshot-page.ts";
import { visualChangeScreens } from "../harness/visual-change-screens.ts";
import { formatVisualChangeReport, type MainSite, type PageComparison } from "../harness/visual-change-report.ts";

const [base = "origin/main"] = process.argv.slice(2);
const reportFolder = "visual-changes";
const mainPort = 4811;
const changePort = 4812;
const mainUrl = `http://localhost:${mainPort}/`;
const changeUrl = `http://localhost:${changePort}/`;

type BuiltMain = { mainSite: MainSite; listedPages: ListedPage[] };

async function buildMain(scratch: string): Promise<BuiltMain> {
  const source = join(scratch, "main-source");
  await git(["worktree", "add", "--detach", source, base]);
  try {
    const versionFile = pinnedVersionFile(hugoRelease, source);
    if (!(await versionFile.exists())) {
      return { mainSite: "nothing to build", listedPages: [] };
    }
    const hugo = await pinnedBinary(hugoRelease, await versionFile.text());
    await buildSite(hugo, ["--source", source, "--destination", join(scratch, "main"), "--baseURL", mainUrl]);
    return { mainSite: "built", listedPages: await listPages(hugo, ["--source", source]) };
  } finally {
    await git(["worktree", "remove", "--force", source]);
  }
}

async function buildChange(scratch: string): Promise<ListedPage[]> {
  const hugo = await pinnedBinary(hugoRelease, await pinnedVersionFile(hugoRelease).text());
  await buildSite(hugo, ["--destination", join(scratch, "change"), "--baseURL", changeUrl]);
  return listPages(hugo);
}

async function saveImages(images: Record<string, Buffer>): Promise<void> {
  for (const [path, image] of Object.entries(images)) {
    await Bun.write(join(reportFolder, path), image);
  }
}

type VisualChangeScreen = (typeof visualChangeScreens.screens)[number];

async function shootAndCompare(browser: Browser, pair: PagePair, screen: VisualChangeScreen): Promise<PageComparison> {
  const siteUrls = { before: mainUrl, after: changeUrl };
  const shoot: Shoot = (side) => screenshotPage(browser, screen.settings, pageUrl(pair.page, siteUrls[side]));
  const { comparison, images } = await comparePage(pair, screen.name, { shoot, compareScreenshots });
  await saveImages(images);
  return comparison;
}

async function readTrees(browser: Browser, { page }: PagePair, screen: VisualChangeScreen): Promise<PageTrees> {
  const read = (siteUrl: string) => accessibilityTreeOfPage(browser, screen.settings, pageUrl(page, siteUrl));
  return { page, screen: screen.name, before: await read(mainUrl), after: await read(changeUrl) };
}

type PagesCompared = { pages: PageComparison[]; trees: PageTrees[] };

async function comparePages(pairs: PagePair[]): Promise<PagesCompared> {
  const browser = await chromium.launch();
  const compared: PagesCompared = { pages: [], trees: [] };
  for (const pair of pairs) {
    for (const screen of visualChangeScreens.screens) {
      compared.pages.push(await shootAndCompare(browser, pair, screen));
      if (pair.kind === "on both sites") {
        compared.trees.push(await readTrees(browser, pair, screen));
      }
    }
  }
  await browser.close();
  return compared;
}

async function serveAndComparePages(scratch: string, mainSite: MainSite): Promise<PagesCompared> {
  const mainPages = mainSite === "built" ? pagePathsIn(join(scratch, "main")) : [];
  const servers = [serveFolder(join(scratch, "main"), mainPort), serveFolder(join(scratch, "change"), changePort)];
  try {
    return await comparePages(pairPages(mainPages, pagePathsIn(join(scratch, "change"))));
  } finally {
    servers.forEach((server) => server.stop());
  }
}

async function buildAndComparePages() {
  const scratch = await mkdtemp(join(tmpdir(), "visual-changes-"));
  try {
    const { mainSite, listedPages: mainListedPages } = await buildMain(scratch);
    const changeListedPages = await buildChange(scratch);
    const { pages, trees } = await serveAndComparePages(scratch, mainSite);
    return { mainSite, mainListedPages, changeListedPages, pages, trees };
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

async function publishReport(report: string): Promise<void> {
  console.log(report);
  await Bun.write(join(reportFolder, "report.md"), `${report}\n`);
  if (process.env.GITHUB_STEP_SUMMARY !== undefined) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
  }
}

await rm(reportFolder, { recursive: true, force: true });
const { mainSite, mainListedPages, changeListedPages, pages, trees } = await buildAndComparePages();
const intendedPages = declareIntendedChanges({
  changedPaths: await readChangedPaths(base, git),
  description: process.env.PULL_REQUEST_DESCRIPTION ?? "",
  listedPages: [...mainListedPages, ...changeListedPages],
});
const match = matchIntendedChanges(pages, intendedPages);
const screensShot = {
  engine: visualChangeScreens.engine,
  screens: visualChangeScreens.screens.map(({ name }) => name),
};
const treeChanges = matchAccessibilityTreeChanges(trees, intendedPages);
await publishReport(
  [formatVisualChangeReport({ mainSite, ...match, screensShot }), formatAccessibilityTreeReport(treeChanges)].join(
    "\n\n",
  ),
);
if (hasUnintendedVisualChange(match) || hasUnintendedAccessibilityTreeChange(treeChanges)) {
  process.exitCode = 1;
}
