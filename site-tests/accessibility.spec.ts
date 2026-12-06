import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, realSite, siteUrl, unsearchableSite } from "./sites.ts";

for (const site of [unsearchableSite, realSite]) {
  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path} passes axe`, async ({ page }) => {
      await page.goto(pageUrl(path, siteUrl(site)));

      const { violations } = await new AxeBuilder({ page }).analyze();

      expect(
        violations.map(({ id, help, nodes }) => `${id}: ${help} at ${nodes.map(({ target }) => target).join(", ")}`),
      ).toEqual([]);
    });
  }
}
