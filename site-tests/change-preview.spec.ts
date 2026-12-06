import { expect, test } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, changePreviewSite, siteTag } from "./sites.ts";

for (const path of builtPagePaths(changePreviewSite)) {
  test(
    `Change preview's ${path} says noindex though its settings say searchable`,
    { tag: siteTag(changePreviewSite) },
    async ({ page }) => {
      await page.goto(pageUrl(path, changePreviewSite.url));

      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    },
  );
}

test(
  "Change preview's robots.txt disallows every crawler though its settings say searchable",
  { tag: siteTag(changePreviewSite) },
  async ({ request }) => {
    const response = await request.get(new URL("robots.txt", changePreviewSite.url).href);

    expect(await response.text()).toMatch(/^User-agent: \*\nDisallow: \/$/m);
  },
);
