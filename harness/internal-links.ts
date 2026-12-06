import { type BuiltSite, type PageReference, pageReferences, referenceUrl } from "./built-site.ts";

export type UnresolvedReference = PageReference;

function builtFilesServedFor(url: URL, base: URL): string[] {
  const path = decodeURIComponent(url.pathname.slice(base.pathname.length));
  const folder = path === "" || path.endsWith("/") ? path : `${path}/`;
  return [path, `${folder}index.html`];
}

function resolves(url: URL, site: BuiltSite, base: URL): boolean {
  if (url.origin !== base.origin) return true;
  return url.pathname.startsWith(base.pathname) && builtFilesServedFor(url, base).some((file) => file in site);
}

export function findUnresolvedReferences(site: BuiltSite, baseUrl: string): UnresolvedReference[] {
  const base = new URL(baseUrl);
  return pageReferences(site).filter((pageReference) => !resolves(referenceUrl(pageReference, base), site, base));
}

export function describeUnresolvedReference({ page, reference }: UnresolvedReference): string {
  return `${page}: ${reference} doesn't resolve`;
}
