import { readFileSync } from "node:fs";
import { pagePathsIn } from "../harness/built-folder.ts";
import { isSearchable } from "../harness/searchable-setting.ts";

export type TestSite = { name: string; port: number; configFiles: string[]; contentFolder: string };

const fixtureContentFolder = "site-tests/fixture";

export const unsearchableSite: TestSite = {
  name: "unsearchable",
  port: 4801,
  configFiles: ["hugo.toml", "site-tests/settings.toml"],
  contentFolder: fixtureContentFolder,
};

export const searchableSite: TestSite = {
  name: "searchable",
  port: 4802,
  configFiles: ["hugo.toml", "site-tests/settings.toml", "site-tests/searchable.toml"],
  contentFolder: fixtureContentFolder,
};

export const contentSite: TestSite = {
  name: "content",
  port: 4803,
  configFiles: ["hugo.toml"],
  contentFolder: "content",
};

export const testSites = [unsearchableSite, searchableSite, contentSite];

export const pageJudgedTestSites = [unsearchableSite, contentSite];

export function siteUrl(site: TestSite): string {
  return `http://localhost:${site.port}/website/`;
}

export function siteTag(site: TestSite): string {
  return `@${site.name}-site`;
}

export function builtFolder(site: TestSite): string {
  return `site-tests/built/${site.name}`;
}

export function builtPagePaths(site: TestSite): string[] {
  return pagePathsIn(builtFolder(site));
}

export function isSearchableSite(site: TestSite): boolean {
  return isSearchable(site.configFiles.map((configFile) => readFileSync(configFile, "utf8")));
}
