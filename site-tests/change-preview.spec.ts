import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, changePreviewSite, siteTag } from "./sites.ts";

const changePreviewOrigin = new URL(changePreviewSite.url).origin;

async function ownLinksOn(page: Page): Promise<string[]> {
  const links = await page
    .locator("a[href]")
    .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
  return links.filter((link) => new URL(link).origin === changePreviewOrigin);
}

async function unshownImagesOn(page: Page, request: APIRequestContext): Promise<string[]> {
  const images = await page
    .locator("img")
    .evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src));
  const shown = await Promise.all(images.map(async (image) => (await request.get(image)).ok()));
  return images.filter((_, index) => !shown[index]);
}

for (const path of builtPagePaths(changePreviewSite)) {
  test(
    `Change preview's ${path} links to its own pages only inside the Change preview`,
    { tag: siteTag(changePreviewSite) },
    async ({ page }) => {
      await page.goto(pageUrl(path, changePreviewSite.url));

      const ownLinks = await ownLinksOn(page);

      expect(ownLinks.filter((link) => !link.startsWith(changePreviewSite.url))).toEqual([]);
    },
  );

  test(`Change preview's ${path} shows every image`, { tag: siteTag(changePreviewSite) }, async ({ page, request }) => {
    await page.goto(pageUrl(path, changePreviewSite.url));

    expect(await unshownImagesOn(page, request)).toEqual([]);
  });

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
