import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { builtPagePaths, siteUrl, unsearchableSite } from "./sites.ts";

test("every page passes axe", async ({ page }) => {
  for (const path of builtPagePaths(unsearchableSite)) {
    await page.goto(new URL(path.slice(1), siteUrl(unsearchableSite)).href);

    const { violations } = await new AxeBuilder({ page }).analyze();

    expect
      .soft(
        violations.map(({ id, help, nodes }) => `${id}: ${help} at ${nodes.map(({ target }) => target).join(", ")}`),
        path,
      )
      .toEqual([]);
  }
});
