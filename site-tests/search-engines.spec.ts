import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, searchableSite, siteUrl, unsearchableSite } from "./sites.ts";

test("every page says noindex while the site isn't searchable", async ({ page }) => {
  for (const path of builtPagePaths(unsearchableSite)) {
    await page.goto(pageUrl(path, siteUrl(unsearchableSite)));

    await expect.soft(page.locator('meta[name="robots"]'), path).toHaveAttribute("content", "noindex");
  }
});

test("robots.txt disallows every crawler while the site isn't searchable", async ({ request }) => {
  const response = await request.get(new URL("robots.txt", siteUrl(unsearchableSite)).href);

  expect(await response.text()).toMatch(/^User-agent: \*\nDisallow: \/$/m);
});

test("no page says noindex once the site is searchable", async ({ page }) => {
  for (const path of builtPagePaths(searchableSite)) {
    await page.goto(pageUrl(path, siteUrl(searchableSite)));

    await expect.soft(page.locator('meta[name="robots"]'), path).toHaveCount(0);
  }
});

test("robots.txt disallows nothing once the site is searchable", async ({ request }) => {
  const response = await request.get(new URL("robots.txt", siteUrl(searchableSite)).href);

  expect((await response.text()).trim()).toBe("User-agent: *");
});
