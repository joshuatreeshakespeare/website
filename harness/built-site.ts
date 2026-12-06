export type BuiltSite = Record<string, string>;

export type PageReference = { page: string; reference: string };

function unescapeAmpersands(attributeValue: string): string {
  return attributeValue.replaceAll("&amp;", "&");
}

function referencesOn(html: string): string[] {
  const references: string[] = [];
  const collect = (attribute: string) => ({
    element: (element: HTMLRewriterTypes.Element) =>
      void references.push(unescapeAmpersands(element.getAttribute(attribute) ?? "")),
  });
  new HTMLRewriter().on("a[href]", collect("href")).on("img[src]", collect("src")).transform(html);
  return references;
}

function pagePath(filePath: string): string {
  return `/${filePath.replace(/index\.html$/, "")}`;
}

export function pageReferences(site: BuiltSite): PageReference[] {
  return Object.entries(site).flatMap(([filePath, html]) =>
    referencesOn(html).map((reference) => ({ page: pagePath(filePath), reference })),
  );
}

export function referenceUrl({ page, reference }: PageReference, base: URL): URL {
  return new URL(reference, new URL(page.slice(1), base));
}
