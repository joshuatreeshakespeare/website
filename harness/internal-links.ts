export type BuiltSite = Record<string, string>;

export type UnresolvedReference = { page: string; reference: string };

function referencesOn(html: string): string[] {
  const references: string[] = [];
  const collect = (attribute: string) => ({
    element: (element: HTMLRewriterTypes.Element) => void references.push(element.getAttribute(attribute) ?? ""),
  });
  new HTMLRewriter().on("a[href]", collect("href")).on("img[src]", collect("src")).transform(html);
  return references;
}

function pagePath(filePath: string): string {
  return `/${filePath.replace(/index\.html$/, "")}`;
}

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
  return Object.entries(site).flatMap(([filePath, html]) => {
    const pageUrl = new URL(pagePath(filePath).slice(1), base);
    return referencesOn(html)
      .filter((reference) => !resolves(new URL(reference, pageUrl), site, base))
      .map((reference) => ({ page: pagePath(filePath), reference }));
  });
}

export function describeUnresolvedReference({ page, reference }: UnresolvedReference): string {
  return `${page}: ${reference} doesn't resolve`;
}
