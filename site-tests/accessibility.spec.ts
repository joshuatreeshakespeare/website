import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, siteUrl, unsearchableSite } from "./sites.ts";

for (const path of builtPagePaths(unsearchableSite)) {
  test(`${path} passes axe`, async ({ page }) => {
    await page.goto(pageUrl(path, siteUrl(unsearchableSite)));

    const { violations } = await new AxeBuilder({ page }).analyze();

    expect(
      violations.map(({ id, help, nodes }) => `${id}: ${help} at ${nodes.map(({ target }) => target).join(", ")}`),
    ).toEqual([]);
  });
}
