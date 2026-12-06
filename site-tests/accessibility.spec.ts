import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, siteUrl, unsearchableSite } from "./sites.ts";

test("every page passes axe", async ({ page }) => {
  for (const path of builtPagePaths(unsearchableSite)) {
    await page.goto(pageUrl(path, siteUrl(unsearchableSite)));

    const { violations } = await new AxeBuilder({ page }).analyze();

    expect
      .soft(
        violations.map(({ id, help, nodes }) => `${id}: ${help} at ${nodes.map(({ target }) => target).join(", ")}`),
        path,
      )
      .toEqual([]);
  }
});
