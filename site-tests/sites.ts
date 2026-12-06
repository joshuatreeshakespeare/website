import { readdirSync } from "node:fs";

export type TestSite = { name: string; port: number; configFiles: string[] };

export const fixtureContentFolder = "site-tests/fixture";

export const unsearchableSite: TestSite = { name: "unsearchable", port: 4801, configFiles: ["hugo.toml"] };

export const searchableSite: TestSite = {
  name: "searchable",
  port: 4802,
  configFiles: ["hugo.toml", "site-tests/searchable.toml"],
};

export const testSites = [unsearchableSite, searchableSite];

export function siteUrl(site: TestSite): string {
  return `http://localhost:${site.port}/`;
}

export function builtFolder(site: TestSite): string {
  return `site-tests/built/${site.name}`;
}

export function builtPagePaths(site: TestSite): string[] {
  return readdirSync(builtFolder(site), { recursive: true, encoding: "utf8" })
    .filter((filePath) => filePath.endsWith(".html"))
    .map((filePath) => `/${filePath.replace(/index\.html$/, "")}`);
}
