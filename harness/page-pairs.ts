export type PagePair = { page: string; kind: "on both sites" | "new page" | "removed page" };

function kindOf(page: string, mainPages: Set<string>, changePages: Set<string>): PagePair["kind"] {
  if (!mainPages.has(page)) {
    return "new page";
  }
  return changePages.has(page) ? "on both sites" : "removed page";
}

export function pairPages(mainPages: string[], changePages: string[]): PagePair[] {
  const main = new Set(mainPages);
  const change = new Set(changePages);
  return [...new Set([...mainPages, ...changePages])]
    .sort()
    .map((page) => ({ page, kind: kindOf(page, main, change) }));
}
