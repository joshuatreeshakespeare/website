import { type BuiltSite, pageReferences, referenceUrl } from "./built-site.ts";

export type OutsideLink = { url: string; pages: string[] };

function isOutside(url: URL, base: URL): boolean {
  return ["http:", "https:"].includes(url.protocol) && url.origin !== base.origin;
}

export function findOutsideLinks(site: BuiltSite, baseUrl: string): OutsideLink[] {
  const base = new URL(baseUrl);
  const pagesByUrl = new Map<string, Set<string>>();
  for (const pageReference of pageReferences(site)) {
    const url = referenceUrl(pageReference, base);
    if (!isOutside(url, base)) continue;
    pagesByUrl.set(url.href, (pagesByUrl.get(url.href) ?? new Set()).add(pageReference.page));
  }
  return [...pagesByUrl].map(([url, pages]) => ({ url, pages: [...pages] }));
}
