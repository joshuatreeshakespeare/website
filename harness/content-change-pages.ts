export type ListedPage = { source: string; page: string };

const field = /("(?:[^"]|"")*"|[^,]*)(?:,|$)/g;

function fieldsOf(line: string): string[] {
  return [...line.matchAll(field)].map(([, value = ""]) =>
    value.startsWith('"') ? value.slice(1, -1).replaceAll('""', '"') : value,
  );
}

export function parsePageList(pageList: string): ListedPage[] {
  const rows = pageList
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map(fieldsOf);
  const homePermalink = rows.find((row) => row[8] === "home")?.[7] ?? "";
  return rows.map((row) => ({ source: row[0] ?? "", page: `/${(row[7] ?? "").slice(homePermalink.length)}` }));
}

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
