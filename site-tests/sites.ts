import { devices } from "@playwright/test";
import { pagePathsIn } from "../harness/built-folder.ts";

export type TestSite = { name: string; port: number; configFiles: string[] };

export const screens = { desktop: devices["Desktop Chrome"], mobile: devices["Pixel 7"] };

export const fixtureContentFolder = "site-tests/fixture";

export const unsearchableSite: TestSite = {
  name: "unsearchable",
  port: 4801,
  configFiles: ["hugo.toml", "site-tests/settings.toml"],
};

export const searchableSite: TestSite = {
  name: "searchable",
  port: 4802,
  configFiles: ["hugo.toml", "site-tests/settings.toml", "site-tests/searchable.toml"],
};

export const testSites = [unsearchableSite, searchableSite];

export function siteUrl(site: TestSite): string {
  return `http://localhost:${site.port}/website/`;
}

export function builtFolder(site: TestSite): string {
  return `site-tests/built/${site.name}`;
}

export function builtPagePaths(site: TestSite): string[] {
  return pagePathsIn(builtFolder(site));
}
