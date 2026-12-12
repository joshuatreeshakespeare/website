import { readFileSync } from "node:fs";
import { pagePathsIn } from "../harness/built-folder.ts";
import { changePreviewSettingsFile, changePreviewUrl } from "../harness/change-preview.ts";
import { isSearchable } from "../harness/searchable-setting.ts";

export type TestSite = { name: string; url: string; configFiles: string[]; contentFolder: string };

const fixtureContentFolder = "site-tests/fixture";

export const unsearchableSite: TestSite = {
  name: "unsearchable",
  url: "http://localhost:4801/website/",
  configFiles: ["hugo.toml", "site-tests/settings.toml"],
  contentFolder: fixtureContentFolder,
};

export const workshopPage = new URL("workshop/", unsearchableSite.url).href;

export const searchableSite: TestSite = {
  name: "searchable",
  url: "http://localhost:4802/website/",
  configFiles: ["hugo.toml", "site-tests/settings.toml", "site-tests/searchable.toml"],
  contentFolder: fixtureContentFolder,
};

export const contentSite: TestSite = {
  name: "content",
  url: "http://localhost:4803/website/",
  configFiles: ["hugo.toml"],
  contentFolder: "content",
};

export const changePreviewSite: TestSite = {
  name: "change-preview",
  url: changePreviewUrl(51, "http://localhost:4804/website-previews/"),
  configFiles: ["hugo.toml", "site-tests/settings.toml", "site-tests/searchable.toml", changePreviewSettingsFile],
  contentFolder: fixtureContentFolder,
};

export const searchSettingTestSites = [unsearchableSite, searchableSite, contentSite];

export const testSites = [...searchSettingTestSites, changePreviewSite];

export const pageJudgedTestSites = [unsearchableSite, contentSite];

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
