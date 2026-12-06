import { chromium, type Browser } from "@playwright/test";
import { appendFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildSite } from "../harness/build-site.ts";
import { pagePathsIn, serveFolder } from "../harness/built-folder.ts";
import { compareScreenshots } from "../harness/compare-screenshots.ts";
import { git } from "../harness/git.ts";
import { imageFolder } from "../harness/image-folder.ts";
import { pairPages, type PagePair } from "../harness/page-pairs.ts";
import { pinnedHugo } from "../harness/pinned-hugo.ts";
import { screenshotPage } from "../harness/screenshot-page.ts";
import {
  formatVisualChangeReport,
  type PageComparison,
  type ScreenWidth,
  type VisualComparison,
} from "../harness/visual-change-report.ts";
import { screens } from "../site-tests/sites.ts";

const [base = "origin/main"] = process.argv.slice(2);
const reportFolder = "visual-changes";
const mainUrl = "http://localhost:4811/";
const changeUrl = "http://localhost:4812/";

async function buildMain(scratch: string): Promise<VisualComparison["mainSite"]> {
  const source = join(scratch, "main-source");
  await git(["worktree", "add", "--detach", source, base]);
  try {
    const versionFile = Bun.file(join(source, ".hugo-version"));
    if (!(await versionFile.exists())) {
      return "nothing to build";
    }
    const hugo = await pinnedHugo(await versionFile.text());
    await buildSite(hugo, ["--source", source, "--destination", join(scratch, "main"), "--baseURL", mainUrl]);
    return "built";
  } finally {
    await git(["worktree", "remove", "--force", source]);
  }
}

async function buildChange(scratch: string): Promise<void> {
  const hugo = await pinnedHugo(await Bun.file(".hugo-version").text());
  await buildSite(hugo, ["--destination", join(scratch, "change"), "--baseURL", changeUrl]);
}

async function saveImages(folder: string, images: Record<string, Buffer>): Promise<void> {
  for (const [name, image] of Object.entries(images)) {
    await Bun.write(join(reportFolder, folder, `${name}.png`), image);
  }
}

async function comparePage(browser: Browser, { page, kind }: PagePair, width: ScreenWidth): Promise<PageComparison> {
  const shoot = (site: string) => screenshotPage(browser, screens[width], new URL(page.slice(1), site).href);
  const folder = imageFolder(page, width);
  if (kind === "new page") {
    await saveImages(folder, { after: await shoot(changeUrl) });
    return { page, width, kind };
  }
  if (kind === "removed page") {
    await saveImages(folder, { before: await shoot(mainUrl) });
    return { page, width, kind };
  }
  const [before, after] = [await shoot(mainUrl), await shoot(changeUrl)];
  const { changedPixels, totalPixels, difference } = compareScreenshots(before, after);
  if (changedPixels > 0) {
    await saveImages(folder, { before, after, difference });
  }
  return { page, width, kind: "compared", changedPixels, totalPixels };
}

async function comparePages(pairs: PagePair[]): Promise<PageComparison[]> {
  const browser = await chromium.launch();
  const comparisons: PageComparison[] = [];
  for (const pair of pairs) {
    for (const width of ["desktop", "mobile"] as const) {
      comparisons.push(await comparePage(browser, pair, width));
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
const servers = [serveFolder(join(scratch, "main"), 4811), serveFolder(join(scratch, "change"), 4812)];
const pages = await comparePages(pairPages(mainPages, pagePathsIn(join(scratch, "change"))));
servers.forEach((server) => server.stop());
await publishReport(formatVisualChangeReport({ mainSite, pages }));
