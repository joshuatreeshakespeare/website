import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, siteTag, unsearchableSite } from "./sites.ts";

function snapshotName(path: string): string {
  return `${path.slice(1).replace(/\/$/, "") || "home"}.aria.yml`;
}

for (const path of builtPagePaths(unsearchableSite)) {
  test(
    `${unsearchableSite.name} site's ${path} matches its saved accessibility tree`,
    { tag: siteTag(unsearchableSite) },
    async ({ page }) => {
      await page.goto(pageUrl(path, unsearchableSite.url));

      await expect(page.locator("body")).toMatchAriaSnapshot({ name: snapshotName(path) });
    },
  );
}
