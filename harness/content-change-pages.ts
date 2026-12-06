export type ListedPage = { source: string; page: string };

function folderOf(path: string): string {
  return path.slice(0, path.lastIndexOf("/") + 1);
}

function pagesHolding(changedPath: string, listedPages: ListedPage[]): string[] {
  const holding = listedPages.filter(({ source }) => changedPath.startsWith(folderOf(source)));
  const deepestFolder = Math.max(...holding.map(({ source }) => folderOf(source).length));
  return holding.filter(({ source }) => folderOf(source).length === deepestFolder).map(({ page }) => page);
}

export function contentChangePages(changedPaths: string[], listedPages: ListedPage[]): string[] {
  const pages = changedPaths.flatMap((path) => pagesHolding(path, listedPages));
  return [...new Set(pages)];
}
