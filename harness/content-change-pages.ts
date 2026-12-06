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

function pageHolding(changedPath: string, listedPages: ListedPage[]): ListedPage | undefined {
  return listedPages
    .filter(({ source }) => changedPath.startsWith(folderOf(source)))
    .sort((first, second) => folderOf(second.source).length - folderOf(first.source).length)[0];
}

export function contentChangePages(changedPaths: string[], listedPages: ListedPage[]): string[] {
  const pages = changedPaths.flatMap((path) => pageHolding(path, listedPages)?.page ?? []);
  return [...new Set(pages)];
}
